import { Response } from 'express';
import { z } from 'zod';
import prisma from '../config/prisma';
import { AuthenticatedRequest } from '../middleware/auth.middleware';

const directItemSchema = z.object({
  productId: z.union([z.number(), z.string()]).optional(),
  variantId: z.union([z.number(), z.string()]).optional(),
  sku: z.string().optional(),
  title: z.string().optional(),
  packLabel: z.string().optional(),
  quantity: z.number().int().min(1).default(1),
  price: z.number().optional(), // In INR
  priceCents: z.union([z.number(), z.bigint(), z.string()]).optional(),
});

const checkoutSchema = z.object({
  email: z.string().email(),
  phone: z.string().min(8),
  shippingAddress: z.object({
    fullName: z.string().min(1),
    phone: z.string().optional(),
    line1: z.string().min(1),
    line2: z.string().optional(),
    city: z.string().min(1),
    state: z.string().min(1),
    postalCode: z.string().min(3),
    countryCode: z.string().default('IN'),
  }),
  billingAddress: z.any().optional(),
  paymentMethod: z.string().default('Razorpay / UPI'),
  items: z.array(directItemSchema).optional(),
  guestToken: z.string().optional(),
  idempotencyKey: z.string().optional(),
});

export const createOrder = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const validated = checkoutSchema.parse(req.body);
    let userId = req.user?.id;
    const guestToken = validated.guestToken || (req.headers['x-guest-token'] as string | undefined);

    // If not authenticated via token, check if user exists by email or auto-create customer account
    if (!userId) {
      const existingUser = await prisma.user.findUnique({
        where: { email: validated.email.toLowerCase().trim() },
      });
      if (existingUser) {
        userId = existingUser.id;
      } else {
        // Auto-create customer shopper account
        const newUser = await prisma.user.create({
          data: {
            email: validated.email.toLowerCase().trim(),
            fullName: validated.shippingAddress.fullName.trim(),
            phone: validated.phone.trim(),
            passwordHash: 'GUEST_CHECKOUT_PLACEHOLDER',
            role: 'CUSTOMER',
            isActive: true,
          },
        });
        userId = newUser.id;
      }
    }

    // Save shipping address in Address table for customer
    if (userId) {
      try {
        await prisma.address.create({
          data: {
            userId,
            fullName: validated.shippingAddress.fullName,
            phone: validated.shippingAddress.phone || validated.phone,
            line1: validated.shippingAddress.line1,
            line2: validated.shippingAddress.line2 || '',
            city: validated.shippingAddress.city,
            state: validated.shippingAddress.state,
            postalCode: validated.shippingAddress.postalCode,
            countryCode: validated.shippingAddress.countryCode || 'IN',
            isDefault: true,
          },
        });
      } catch {
        // Ignore duplicate address constraint
      }
    }

    // PATH A: DIRECT ITEMS FROM CHECKOUT PAYLOAD
    if (validated.items && validated.items.length > 0) {
      const orderNumber = `NG-${Date.now().toString(36).toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`;

      const order = await prisma.$transaction(async (tx: any) => {
        let subtotalPaise = 0n;
        const lineItemsToCreate: any[] = [];

        for (const item of validated.items!) {
          let variant: any = null;

          // 1. Try finding variant by ID
          if (item.variantId) {
            try {
              variant = await tx.productVariant.findUnique({
                where: { id: BigInt(String(item.variantId)) },
                include: { product: true, inventory: true },
              });
            } catch {}
          }

          // 2. Try finding variant by SKU or product title
          if (!variant && item.sku) {
            variant = await tx.productVariant.findUnique({
              where: { sku: item.sku },
              include: { product: true, inventory: true },
            });
          }

          if (!variant && item.productId) {
            try {
              const isNumeric = /^\d+$/.test(String(item.productId));
              if (isNumeric) {
                variant = await tx.productVariant.findFirst({
                  where: {
                    productId: BigInt(String(item.productId)),
                    ...(item.packLabel ? { packLabel: item.packLabel } : {}),
                  },
                  include: { product: true, inventory: true },
                });
              } else {
                variant = await tx.productVariant.findFirst({
                  where: {
                    product: { slug: String(item.productId) },
                    ...(item.packLabel ? { packLabel: item.packLabel } : {}),
                  },
                  include: { product: true, inventory: true },
                });
              }
            } catch {}
          }

          // Determine prices in paise
          let itemUnitPaise = 0n;
          if (variant) {
            itemUnitPaise = variant.priceCents;
          } else if (item.price) {
            itemUnitPaise = BigInt(Math.round(item.price * 100));
          } else if (item.priceCents) {
            itemUnitPaise = BigInt(String(item.priceCents));
          } else {
            itemUnitPaise = 45000n; // Default ₹450
          }

          const itemTotalPaise = itemUnitPaise * BigInt(item.quantity);
          subtotalPaise += itemTotalPaise;

          const pTitle = variant?.product?.title || item.title || 'Nutty Girl Pantry Item';
          const pPack = variant?.packLabel || item.packLabel || 'Standard Pack';
          const pSku = variant?.sku || item.sku || `SKU-${Date.now().toString(36)}`;
          
          let pId: bigint = 1n;
          if (variant?.productId) {
            pId = variant.productId;
          } else if (item.productId) {
            try {
              if (/^\d+$/.test(String(item.productId))) {
                pId = BigInt(String(item.productId));
              } else {
                const foundP = await tx.product.findUnique({ where: { slug: String(item.productId) } });
                if (foundP) pId = foundP.id;
              }
            } catch {}
          }

          let vId: bigint = 1n;
          if (variant?.id) {
            vId = variant.id;
          } else if (item.variantId) {
            try {
              if (/^\d+$/.test(String(item.variantId))) {
                vId = BigInt(String(item.variantId));
              }
            } catch {}
          }
          if (vId === 1n && !variant) {
            try {
              const fallbackVar = await tx.productVariant.findFirst({ where: { productId: pId } });
              if (fallbackVar) {
                vId = fallbackVar.id;
              } else {
                const anyVar = await tx.productVariant.findFirst();
                if (anyVar) vId = anyVar.id;
              }
            } catch {}
          }

          lineItemsToCreate.push({
            productId: pId,
            variantId: vId,
            productTitle: pTitle,
            packLabel: pPack,
            sku: pSku,
            quantity: item.quantity,
            unitPriceCents: itemUnitPaise,
            totalPriceCents: itemTotalPaise,
            inventory: variant?.inventory || [],
          });
        }

        // Standard delivery fee of ₹70 (7000 paise) for all orders (no free shipping)
        const shippingPaise = 7000n;
        const totalPaise = subtotalPaise + shippingPaise;

        // Create Order
        const newOrder = await tx.order.create({
          data: {
            orderNumber,
            userId: userId || null,
            email: validated.email.toLowerCase().trim(),
            phone: validated.phone.trim(),
            status: 'CONFIRMED',
            currency: 'INR',
            subtotalCents: subtotalPaise,
            taxCents: 0n,
            shippingCents: shippingPaise,
            discountCents: 0n,
            totalCents: totalPaise,
            shippingAddress: validated.shippingAddress,
            billingAddress: validated.billingAddress || validated.shippingAddress,
            idempotencyKey: validated.idempotencyKey || `NG_IDEMP_${Date.now()}`,
            placedAt: new Date(),
          },
        });

        // Create Order Items and deduct inventory
        for (const line of lineItemsToCreate) {
          await tx.orderItem.create({
            data: {
              order: { connect: { id: newOrder.id } },
              product: { connect: { id: line.productId } },
              variant: { connect: { id: line.variantId } },
              productTitle: line.productTitle,
              packLabel: line.packLabel,
              sku: line.sku,
              quantity: line.quantity,
              unitPriceCents: line.unitPriceCents,
              totalPriceCents: line.totalPriceCents,
            },
          });

          // Deduct from inventory
          if (line.inventory && line.inventory.length > 0) {
            let needed = line.quantity;
            for (const inv of line.inventory) {
              if (needed <= 0) break;
              const deduct = Math.min(inv.availableQty, needed);
              if (deduct > 0) {
                await tx.inventory.update({
                  where: { id: inv.id },
                  data: {
                    availableQty: inv.availableQty - deduct,
                  },
                });
                needed -= deduct;
              }
            }
          }
        }

        // Create Payment Record (PAID / COMPLETED)
        const paymentRef = `TXN-${orderNumber}`;
        await tx.payment.create({
          data: {
            orderId: newOrder.id,
            provider: 'ONLINE',
            providerRef: paymentRef,
            kind: 'CHARGE',
            status: 'COMPLETED',
            method: validated.paymentMethod || 'Razorpay / UPI',
            amountCents: totalPaise,
            currency: 'INR',
            idempotencyKey: `PAY_${paymentRef}`,
            metadata: {
              customerEmail: validated.email,
              customerPhone: validated.phone,
              paymentMethod: validated.paymentMethod || 'Razorpay / UPI',
              paidAt: new Date().toISOString(),
            },
          },
        });

        return newOrder;
      });

      res.status(201).json({
        success: true,
        message: `Order #${order.orderNumber} successfully confirmed!`,
        order: {
          id: order.id.toString(),
          orderNumber: order.orderNumber,
          totalInr: Math.round(Number(order.totalCents) / 100),
          subtotalInr: Math.round(Number(order.subtotalCents) / 100),
          shippingInr: Math.round(Number(order.shippingCents) / 100),
          status: order.status,
          currency: 'INR',
          email: order.email,
          phone: order.phone,
          shippingAddress: order.shippingAddress,
          placedAt: order.placedAt,
        },
      });
      return;
    }

    // PATH B: DATABASE CART FALLBACK
    const cart = await prisma.cart.findFirst({
      where: userId ? { userId } : { guestToken },
      include: {
        items: {
          include: {
            variant: {
              include: {
                product: true,
                inventory: true,
              },
            },
          },
        },
      },
    });

    if (!cart || cart.items.length === 0) {
      res.status(400).json({ error: 'Harvest bag is empty. Please add items to checkout.' });
      return;
    }

    const orderNumber = `NG-${Date.now().toString(36).toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`;

    const order = await prisma.$transaction(async (tx: any) => {
      let subtotalCents = 0n;

      for (const item of cart.items) {
        subtotalCents += item.variant.priceCents * BigInt(item.quantity);
      }

      const shippingCents = subtotalCents >= 99900n ? 0n : 7000n;
      const totalCents = subtotalCents + shippingCents;

      const newOrder = await tx.order.create({
        data: {
          orderNumber,
          userId: userId || null,
          email: validated.email.toLowerCase().trim(),
          phone: validated.phone.trim(),
          status: 'CONFIRMED',
          currency: 'INR',
          subtotalCents,
          taxCents: 0n,
          shippingCents,
          discountCents: 0n,
          totalCents,
          shippingAddress: validated.shippingAddress,
          billingAddress: validated.billingAddress || validated.shippingAddress,
          idempotencyKey: validated.idempotencyKey || `NG_IDEMP_${Date.now()}`,
          placedAt: new Date(),
        },
      });

      for (const item of cart.items) {
        await tx.orderItem.create({
          data: {
            orderId: newOrder.id,
            productId: item.variant.productId,
            variantId: item.variantId,
            productTitle: item.variant.product.title,
            packLabel: item.variant.packLabel,
            sku: item.variant.sku,
            quantity: item.quantity,
            unitPriceCents: item.variant.priceCents,
            totalPriceCents: item.variant.priceCents * BigInt(item.quantity),
          },
        });

        // Deduct inventory
        let needed = item.quantity;
        for (const inv of item.variant.inventory) {
          if (needed <= 0) break;
          const deduct = Math.min(inv.availableQty, needed);
          if (deduct > 0) {
            await tx.inventory.update({
              where: { id: inv.id },
              data: {
                availableQty: inv.availableQty - deduct,
              },
            });
            needed -= deduct;
          }
        }
      }

      // Record payment
      const paymentRef = `TXN-${orderNumber}`;
      await tx.payment.create({
        data: {
          orderId: newOrder.id,
          provider: 'ONLINE',
          providerRef: paymentRef,
          kind: 'CHARGE',
          status: 'COMPLETED',
          method: validated.paymentMethod || 'Razorpay / UPI',
          amountCents: totalCents,
          currency: 'INR',
          idempotencyKey: `PAY_${paymentRef}`,
        },
      });

      // Clear the cart
      await tx.cartItem.deleteMany({
        where: { cartId: cart.id },
      });

      return newOrder;
    });

    res.status(201).json({
      success: true,
      message: `Order #${order.orderNumber} successfully confirmed!`,
      order: {
        id: order.id.toString(),
        orderNumber: order.orderNumber,
        totalInr: Math.round(Number(order.totalCents) / 100),
        subtotalInr: Math.round(Number(order.subtotalCents) / 100),
        shippingInr: Math.round(Number(order.shippingCents) / 100),
        status: order.status,
      },
    });
  } catch (error: any) {
    res.status(400).json({ error: error.message || 'Failed to place order' });
  }
};

export const getUserOrders = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const orders = await prisma.order.findMany({
      where: { userId: req.user.id },
      include: {
        items: true,
        payments: {
          orderBy: { createdAt: 'desc' },
          take: 1,
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    const formattedOrders = orders.map(order => ({
      id: order.id.toString(),
      orderNumber: order.orderNumber,
      totalInr: Math.round(Number(order.totalCents) / 100),
      subtotalInr: Math.round(Number(order.subtotalCents) / 100),
      shippingInr: Math.round(Number(order.shippingCents) / 100),
      status: order.status,
      currency: 'INR',
      placedAt: order.placedAt || order.createdAt,
      items: order.items.map(it => ({
        id: it.id.toString(),
        productTitle: it.productTitle,
        packLabel: it.packLabel,
        quantity: it.quantity,
        unitPriceInr: Math.round(Number(it.unitPriceCents) / 100),
        totalInr: Math.round(Number(it.totalPriceCents) / 100),
      })),
      payment: order.payments[0] ? {
        status: order.payments[0].status,
        method: order.payments[0].method,
        providerRef: order.payments[0].providerRef,
      } : null,
    }));

    res.json({
      success: true,
      data: formattedOrders,
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to fetch user orders' });
  }
};

export const getOrderById = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const orderNumber = req.params.orderNumber as string;

    const order = await prisma.order.findUnique({
      where: { orderNumber },
      include: {
        items: true,
        payments: true,
      },
    });

    if (!order) {
      res.status(404).json({ error: 'Order not found' });
      return;
    }

    res.json({
      success: true,
      data: {
        id: order.id.toString(),
        orderNumber: order.orderNumber,
        totalInr: Math.round(Number(order.totalCents) / 100),
        subtotalInr: Math.round(Number(order.subtotalCents) / 100),
        shippingInr: Math.round(Number(order.shippingCents) / 100),
        status: order.status,
        currency: 'INR',
        email: order.email,
        phone: order.phone,
        shippingAddress: order.shippingAddress,
        items: order.items.map(it => ({
          productTitle: it.productTitle,
          packLabel: it.packLabel,
          quantity: it.quantity,
          unitPriceInr: Math.round(Number(it.unitPriceCents) / 100),
          totalInr: Math.round(Number(it.totalPriceCents) / 100),
        })),
        payment: order.payments[0] || null,
      },
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to fetch order' });
  }
};
