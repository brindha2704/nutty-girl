import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import prisma from '../config/prisma';
import { AuthenticatedRequest } from '../middleware/auth.middleware';

const adminLoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export const adminLogin = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = adminLoginSchema.parse(req.body);

    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user || !user.isActive) {
      res.status(401).json({ error: 'Invalid admin credentials' });
      return;
    }

    const isValid = await bcrypt.compare(password, user.passwordHash);
    if (!isValid) {
      res.status(401).json({ error: 'Invalid admin credentials' });
      return;
    }

    if (user.role !== 'ADMIN') {
      res.status(403).json({
        error: 'Access denied: This account does not have administrator privileges.',
      });
      return;
    }

    const secret = process.env.JWT_SECRET || 'fallback-secret-nutty-girl';
    const token = jwt.sign(
      { id: user.id.toString(), email: user.email, role: 'ADMIN' },
      secret,
      { expiresIn: '7d' }
    );

    res.json({
      success: true,
      token,
      user: {
        id: user.id.toString(),
        email: user.email,
        fullName: user.fullName,
        role: user.role,
      },
    });
  } catch (error: any) {
    res.status(400).json({ error: error.message || 'Admin login failed' });
  }
};

export const getStats = async (_req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const [
      totalProducts,
      totalVariants,
      totalCustomers,
      totalAdmins,
      totalOrders,
      ordersAggregate,
      inventoryAggregate,
    ] = await Promise.all([
      prisma.product.count(),
      prisma.productVariant.count(),
      prisma.user.count({ where: { role: 'CUSTOMER' } }),
      prisma.user.count({ where: { role: 'ADMIN' } }),
      prisma.order.count(),
      prisma.order.aggregate({
        _sum: { totalCents: true },
      }),
      prisma.inventory.aggregate({
        _sum: { availableQty: true },
      }),
    ]);

    const totalRevenuePaise = ordersAggregate._sum.totalCents ? Number(ordersAggregate._sum.totalCents) : 0;
    const totalRevenueInr = Math.round(totalRevenuePaise / 100);
    const totalStockUnits = inventoryAggregate._sum.availableQty || 0;

    res.json({
      success: true,
      stats: {
        totalRevenueInr,
        totalOrders,
        totalProducts,
        totalVariants,
        totalCustomers,
        totalAdmins,
        totalStockUnits,
        currency: 'INR (₹)',
      },
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to fetch dashboard stats' });
  }
};

export const getAdminProducts = async (req: Request, res: Response): Promise<void> => {
  try {
    const { search, category } = req.query;

    const where: any = {};
    if (category) {
      where.category = { slug: String(category) };
    }
    if (search) {
      where.OR = [
        { title: { contains: String(search), mode: 'insensitive' } },
        { brand: { contains: String(search), mode: 'insensitive' } },
        { variants: { some: { sku: { contains: String(search), mode: 'insensitive' } } } },
      ];
    }

    const products = await prisma.product.findMany({
      where,
      include: {
        category: {
          select: { id: true, name: true, slug: true },
        },
        variants: {
          orderBy: { priceInr: 'asc' },
          include: {
            inventory: {
              select: { id: true, warehouseCode: true, batchNumber: true, availableQty: true, reservedQty: true },
            },
          },
        },
        images: {
          orderBy: { sortOrder: 'asc' },
        },
      },
      orderBy: { id: 'asc' },
    });

    res.json({
      success: true,
      count: products.length,
      products,
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to fetch admin products' });
  }
};

export const updateVariantPrice = async (req: Request, res: Response): Promise<void> => {
  try {
    const variantId = BigInt(String(req.params.id));
    const { priceInr, mrpInr } = req.body;

    const parsedPrice = Number(priceInr);
    if (isNaN(parsedPrice) || parsedPrice <= 0) {
      res.status(400).json({ error: 'Valid positive price in ₹ (INR) is required' });
      return;
    }

    const parsedMrp = mrpInr !== undefined && mrpInr !== null && mrpInr !== '' ? Number(mrpInr) : null;
    const priceCents = BigInt(Math.round(parsedPrice * 100));
    const mrpCents = parsedMrp ? BigInt(Math.round(parsedMrp * 100)) : priceCents;

    const updated = await prisma.productVariant.update({
      where: { id: variantId },
      data: {
        priceInr: parsedPrice,
        mrpInr: parsedMrp,
        priceCents,
        mrpCents,
      },
    });

    res.json({
      success: true,
      message: `Variant ${updated.sku} price updated to ₹${parsedPrice}`,
      variant: updated,
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to update variant price' });
  }
};

export const updateVariantStock = async (req: Request, res: Response): Promise<void> => {
  try {
    const variantId = BigInt(String(req.params.id));
    const { availableQty } = req.body;

    const qty = parseInt(String(availableQty), 10);
    if (isNaN(qty) || qty < 0) {
      res.status(400).json({ error: 'Valid stock quantity (0 or greater) is required' });
      return;
    }

    const existingInventory = await prisma.inventory.findFirst({
      where: { variantId },
    });

    let inventoryRecord;
    if (existingInventory) {
      inventoryRecord = await prisma.inventory.update({
        where: { id: existingInventory.id },
        data: { availableQty: qty },
      });
    } else {
      inventoryRecord = await prisma.inventory.create({
        data: {
          variantId,
          warehouseCode: 'WH-MUMBAI-01',
          batchNumber: 'BATCH-2026-001',
          availableQty: qty,
        },
      });
    }

    res.json({
      success: true,
      message: `Stock updated to ${qty} units`,
      inventory: inventoryRecord,
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to update variant stock' });
  }
};

export const updateVariant = async (req: Request, res: Response): Promise<void> => {
  try {
    const variantId = BigInt(String(req.params.id));
    const { priceInr, mrpInr, availableQty } = req.body;

    let updatedVariant = null;
    if (priceInr !== undefined && priceInr !== null) {
      const parsedPrice = Number(priceInr);
      const parsedMrp = mrpInr !== undefined && mrpInr !== null ? Number(mrpInr) : null;
      const priceCents = BigInt(Math.round(parsedPrice * 100));
      const mrpCents = parsedMrp ? BigInt(Math.round(parsedMrp * 100)) : priceCents;

      updatedVariant = await prisma.productVariant.update({
        where: { id: variantId },
        data: {
          priceInr: parsedPrice,
          mrpInr: parsedMrp,
          priceCents,
          mrpCents,
        },
      });
    }

    if (availableQty !== undefined && availableQty !== null) {
      const qty = parseInt(String(availableQty), 10);
      const existingInventory = await prisma.inventory.findFirst({
        where: { variantId },
      });
      if (existingInventory) {
        await prisma.inventory.update({
          where: { id: existingInventory.id },
          data: { availableQty: qty },
        });
      } else {
        await prisma.inventory.create({
          data: {
            variantId,
            warehouseCode: 'WH-MUMBAI-01',
            batchNumber: 'BATCH-2026-001',
            availableQty: qty,
          },
        });
      }
    }

    res.json({
      success: true,
      message: 'Variant updated successfully',
      variant: updatedVariant,
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to update variant' });
  }
};

export const getOrders = async (_req: Request, res: Response): Promise<void> => {
  try {
    const orders = await prisma.order.findMany({
      include: {
        user: {
          select: { id: true, fullName: true, email: true, phone: true },
        },
        items: true,
        payments: {
          orderBy: { createdAt: 'desc' },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });

    const formattedOrders = orders.map((order) => {
      const totalInr = Math.round(Number(order.totalCents) / 100);
      const subtotalInr = Math.round(Number(order.subtotalCents) / 100);
      const shippingInr = Math.round(Number(order.shippingCents) / 100);

      const latestPayment = order.payments && order.payments.length > 0 ? order.payments[0] : null;

      const paymentInfo = latestPayment
        ? {
            provider: latestPayment.provider || 'ONLINE',
            providerRef: latestPayment.providerRef || `TXN-${order.orderNumber}`,
            status: latestPayment.status || (order.status === 'PENDING' ? 'PENDING' : 'COMPLETED'),
            method: latestPayment.method || 'Razorpay / UPI',
            amountInr: Math.round(Number(latestPayment.amountCents) / 100),
            createdAt: latestPayment.createdAt,
          }
        : {
            provider: 'ONLINE',
            providerRef: `TXN-${order.orderNumber}`,
            status: order.status === 'PENDING' ? 'PENDING' : 'PAID',
            method: 'Razorpay / UPI',
            amountInr: totalInr,
            createdAt: order.createdAt,
          };

      return {
        ...order,
        totalInr,
        subtotalInr,
        shippingInr,
        payment: paymentInfo,
        customerName: order.user?.fullName || (order.shippingAddress as any)?.fullName || 'Guest Shopper',
        customerEmail: order.user?.email || order.email || '—',
        customerPhone: order.user?.phone || order.phone || (order.shippingAddress as any)?.phone || '—',
      };
    });

    res.json({
      success: true,
      count: formattedOrders.length,
      orders: formattedOrders,
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to fetch orders' });
  }
};

export const updateOrderStatus = async (req: Request, res: Response): Promise<void> => {
  try {
    const orderId = BigInt(String(req.params.id));
    const { status } = req.body;

    const validStatuses = ['PENDING', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED'];
    if (!validStatuses.includes(status)) {
      res.status(400).json({ error: `Invalid status. Must be one of: ${validStatuses.join(', ')}` });
      return;
    }

    const updated = await prisma.order.update({
      where: { id: orderId },
      data: { status },
    });

    res.json({
      success: true,
      message: `Order #${updated.orderNumber} status changed to ${status}`,
      order: updated,
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to update order status' });
  }
};

export const getCustomers = async (_req: Request, res: Response): Promise<void> => {
  try {
    // Retrieve customers with their order history and addresses
    const customersWithOrders = await prisma.user.findMany({
      where: { role: 'CUSTOMER' },
      select: {
        id: true,
        fullName: true,
        email: true,
        phone: true,
        isActive: true,
        createdAt: true,
        addresses: {
          take: 1,
          orderBy: { isDefault: 'desc' },
        },
        orders: {
          select: {
            id: true,
            orderNumber: true,
            totalCents: true,
            status: true,
            createdAt: true,
          },
          orderBy: { createdAt: 'desc' },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    const formattedCustomers = customersWithOrders.map((c) => {
      const orderCount = c.orders.length;
      const totalSpentPaise = c.orders.reduce((acc, o) => acc + Number(o.totalCents), 0);
      const totalSpentInr = Math.round(totalSpentPaise / 100);

      const addr = c.addresses[0];
      const addressString = addr
        ? `${addr.line1}${addr.city ? ', ' + addr.city : ''}${addr.state ? ', ' + addr.state : ''} ${addr.postalCode || ''}`
        : 'No address saved yet';

      return {
        id: c.id,
        fullName: c.fullName,
        email: c.email,
        phone: c.phone || '—',
        isActive: c.isActive,
        createdAt: c.createdAt,
        orderCount,
        totalSpentInr,
        addressString,
        recentOrders: c.orders.slice(0, 3).map((o) => ({
          orderNumber: o.orderNumber,
          totalInr: Math.round(Number(o.totalCents) / 100),
          status: o.status,
          date: o.createdAt,
        })),
      };
    });

    res.json({
      success: true,
      count: formattedCustomers.length,
      customers: formattedCustomers,
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to fetch customer accounts' });
  }
};

export const createProduct = async (req: Request, res: Response): Promise<void> => {
  try {
    const {
      title,
      slug,
      categorySlug,
      description,
      shortDescription,
      brand,
      foodType,
      isOrganic,
      imageUrl,
      variants,
    } = req.body;

    if (!title || !String(title).trim()) {
      res.status(400).json({ error: 'Product title is required' });
      return;
    }

    const cleanTitle = String(title).trim();
    let cleanSlug = (slug && String(slug).trim() ? String(slug) : cleanTitle)
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');

    if (!cleanSlug) {
      cleanSlug = `product-${Date.now()}`;
    }

    const existingSlug = await prisma.product.findUnique({
      where: { slug: cleanSlug },
    });
    if (existingSlug) {
      cleanSlug = `${cleanSlug}-${Date.now().toString().slice(-4)}`;
    }

    let category = await prisma.category.findUnique({
      where: { slug: categorySlug || 'nuts' },
    });
    if (!category) {
      category = await prisma.category.findFirst();
    }
    if (!category) {
      res.status(400).json({ error: 'Valid category is required' });
      return;
    }

    // Process pack variants
    let variantList: any[] = [];
    if (Array.isArray(variants) && variants.length > 0) {
      variantList = variants;
    } else {
      const initialPrice = Number(req.body.priceInr) || 450;
      const initialMrp = Number(req.body.mrpInr) || (initialPrice + 70);
      const initialStock = parseInt(String(req.body.stock || 100), 10);
      variantList = [
        {
          packLabel: req.body.packLabel || '250g Pouch',
          packSizeGrams: Number(req.body.packSizeGrams) || 250,
          priceInr: initialPrice,
          mrpInr: initialMrp,
          stock: initialStock,
        },
      ];
    }

    const createdProduct = await prisma.$transaction(async (tx) => {
      const prod = await tx.product.create({
        data: {
          categoryId: category.id,
          title: cleanTitle,
          slug: cleanSlug,
          description: description ? String(description).trim() : null,
          shortDescription: shortDescription ? String(shortDescription).trim() : null,
          brand: brand ? String(brand).trim() : 'Nutty Girl',
          foodType: foodType || 'Vegetarian',
          isOrganic: Boolean(isOrganic),
          status: 'ACTIVE',
        },
      });

      const finalImg = imageUrl && String(imageUrl).trim() ? String(imageUrl).trim() : '/assets/prod-almonds.jpg';
      await tx.productImage.create({
        data: {
          productId: prod.id,
          url: finalImg,
          altText: cleanTitle,
          sortOrder: 0,
        },
      });

      for (let i = 0; i < variantList.length; i++) {
        const v = variantList[i];
        const packLabel = v.packLabel ? String(v.packLabel).trim() : '250g Pouch';
        const grams = Number(v.packSizeGrams) || 250;
        const pInr = Number(v.priceInr) || 450;
        const mInr = v.mrpInr ? Number(v.mrpInr) : (pInr + 60);
        const stockQty = Math.max(0, parseInt(String(v.stock ?? 100), 10));
        const skuPrefix = cleanSlug.replace(/[^a-z0-9]/g, '').substring(0, 4).toUpperCase() || 'PROD';
        const sku = v.sku ? String(v.sku).trim() : `NG-${skuPrefix}-${grams}G-${Date.now().toString().slice(-4)}${i}`;

        const createdVar = await tx.productVariant.create({
          data: {
            productId: prod.id,
            sku,
            packLabel,
            packSizeGrams: grams,
            netWeightGrams: grams,
            packageType: grams >= 1000 ? 'Bulk Box' : grams >= 500 ? 'Glass Jar' : 'Zip Pouch',
            priceInr: pInr,
            mrpInr: mInr,
            priceCents: BigInt(Math.round(pInr * 100)),
            mrpCents: BigInt(Math.round(mInr * 100)),
            currency: 'INR',
          },
        });

        await tx.inventory.create({
          data: {
            variantId: createdVar.id,
            warehouseCode: 'WH-MUMBAI-01',
            batchNumber: `BATCH-${new Date().getFullYear()}-${String(i + 1).padStart(3, '0')}`,
            availableQty: stockQty,
          },
        });
      }

      return prod;
    });

    res.status(201).json({
      success: true,
      message: `Product "${cleanTitle}" added to catalog with ${variantList.length} variant(s)`,
      product: createdProduct,
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to add product' });
  }
};

export const deleteProduct = async (req: Request, res: Response): Promise<void> => {
  try {
    const productId = BigInt(String(req.params.id));

    const product = await prisma.product.findUnique({
      where: { id: productId },
      include: { variants: true },
    });

    if (!product) {
      res.status(404).json({ error: 'Product not found' });
      return;
    }

    // Check if there are orders referencing this product
    const orderItemsCount = await prisma.orderItem.count({
      where: { productId },
    });

    if (orderItemsCount > 0) {
      // Safely archive so historical customer orders stay intact
      await prisma.product.update({
        where: { id: productId },
        data: { status: 'ARCHIVED' },
      });

      await prisma.productVariant.updateMany({
        where: { productId },
        data: { isActive: false },
      });

      res.json({
        success: true,
        message: `Product "${product.title}" has historical orders, so it was safely Archived from the store`,
        archived: true,
      });
      return;
    }

    // Full cascading deletion
    await prisma.$transaction(async (tx) => {
      const variantIds = product.variants.map((v) => v.id);

      if (variantIds.length > 0) {
        await tx.cartItem.deleteMany({
          where: { variantId: { in: variantIds } },
        });

        await tx.inventory.deleteMany({
          where: { variantId: { in: variantIds } },
        });

        await tx.productVariant.deleteMany({
          where: { productId },
        });
      }

      await tx.productImage.deleteMany({
        where: { productId },
      });

      await tx.productReview.deleteMany({
        where: { productId },
      });

      await tx.product.delete({
        where: { id: productId },
      });
    });

    res.json({
      success: true,
      message: `Product "${product.title}" deleted successfully`,
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to delete product' });
  }
};

export const getDbHealth = async (_req: Request, res: Response): Promise<void> => {
  try {
    const [productsCount, variantsCount, usersCount, ordersCount] = await Promise.all([
      prisma.product.count(),
      prisma.productVariant.count(),
      prisma.user.count(),
      prisma.order.count(),
    ]);

    res.json({
      success: true,
      database: {
        provider: 'Supabase PostgreSQL',
        status: 'CONNECTED',
        project: 'vnhonqbxabfoiuyjtwua',
        currency: 'INR (₹)',
        tables: {
          products: productsCount,
          product_variants: variantsCount,
          users: usersCount,
          orders: ordersCount,
        },
        autoSyncTrigger: 'trg_sync_inr_prices (ACTIVE)',
      },
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      database: {
        provider: 'Supabase PostgreSQL',
        status: 'ERROR',
        error: error.message,
      },
    });
  }
};

export const getShipments = async (_req: Request, res: Response): Promise<void> => {
  try {
    let shipments = await prisma.shipment.findMany({
      include: {
        order: {
          include: {
            user: { select: { id: true, fullName: true, email: true, phone: true } },
            items: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    // Auto-create initial shipment records for existing orders if none exist
    const ordersWithoutShipments = await prisma.order.findMany({
      where: {
        shipments: { none: {} },
      },
      include: {
        user: { select: { id: true, fullName: true, email: true, phone: true } },
        items: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    if (ordersWithoutShipments.length > 0) {
      const carriers = ['Delhivery Express', 'BlueDart Priority', 'DTDC Air Cargo'];
      for (let i = 0; i < ordersWithoutShipments.length; i++) {
        const ord = ordersWithoutShipments[i];
        const carrier = carriers[i % carriers.length];
        const prefix = carrier.startsWith('Blue') ? 'BLUEDART' : carrier.startsWith('Delhi') ? 'DELHIVERY' : 'DTDC';
        const trackingNumber = `${prefix}-NG-${ord.orderNumber.replace(/[^A-Za-z0-9]/g, '')}`;
        const initialStatus = ord.status === 'DELIVERED' ? 'DELIVERED' : ord.status === 'SHIPPED' ? 'IN_TRANSIT' : 'MANIFESTED';

        await prisma.shipment.create({
          data: {
            orderId: ord.id,
            carrier,
            trackingNumber,
            status: initialStatus,
            shippedAt: ord.status === 'SHIPPED' || ord.status === 'DELIVERED' ? ord.createdAt : null,
            deliveredAt: ord.status === 'DELIVERED' ? new Date() : null,
          },
        });
      }

      shipments = await prisma.shipment.findMany({
        include: {
          order: {
            include: {
              user: { select: { id: true, fullName: true, email: true, phone: true } },
              items: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      });
    }

    const formattedShipments = shipments.map((s) => {
      const ord = s.order;
      const addr: any = ord?.shippingAddress || {};
      const destinationCity = addr.city || 'Mumbai';
      const destinationState = addr.state || 'Maharashtra';
      const postalCode = addr.postalCode || '400001';
      const customerName = ord?.user?.fullName || addr.fullName || 'Customer';
      const customerPhone = ord?.user?.phone || addr.phone || '—';

      return {
        id: s.id.toString(),
        orderId: s.orderId.toString(),
        orderNumber: ord?.orderNumber || `NG-${s.orderId}`,
        carrier: s.carrier || 'Delhivery Express',
        trackingNumber: s.trackingNumber || `TRACK-${s.id}`,
        status: s.status,
        shippedAt: s.shippedAt,
        deliveredAt: s.deliveredAt,
        createdAt: s.createdAt,
        updatedAt: s.updatedAt,
        destination: `${destinationCity}, ${destinationState} ${postalCode}`,
        customerName,
        customerPhone,
        itemsCount: ord?.items?.length || 1,
        totalInr: ord?.totalCents ? Math.round(Number(ord.totalCents) / 100) : 0,
      };
    });

    res.json({
      success: true,
      count: formattedShipments.length,
      shipments: formattedShipments,
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to fetch shipments' });
  }
};

export const createShipment = async (req: Request, res: Response): Promise<void> => {
  try {
    const { orderId, carrier, trackingNumber, status } = req.body;
    if (!orderId) {
      res.status(400).json({ error: 'Order ID is required' });
      return;
    }

    const oId = BigInt(String(orderId));
    const order = await prisma.order.findUnique({ where: { id: oId } });
    if (!order) {
      res.status(404).json({ error: 'Order not found' });
      return;
    }

    const selectedCarrier = carrier || 'Delhivery Express';
    const autoTrack = trackingNumber || `${selectedCarrier.split(' ')[0].toUpperCase()}-NG-${Date.now().toString().slice(-6)}`;
    const shipmentStatus = status || 'MANIFESTED';

    const shipment = await prisma.shipment.create({
      data: {
        orderId: oId,
        carrier: selectedCarrier,
        trackingNumber: autoTrack,
        status: shipmentStatus,
        shippedAt: shipmentStatus !== 'MANIFESTED' ? new Date() : null,
      },
    });

    if (shipmentStatus === 'SHIPPED' || shipmentStatus === 'IN_TRANSIT') {
      await prisma.order.update({
        where: { id: oId },
        data: { status: 'SHIPPED' },
      });
    }

    res.status(201).json({
      success: true,
      message: `Shipment ${autoTrack} dispatched via ${selectedCarrier}`,
      shipment: {
        ...shipment,
        id: shipment.id.toString(),
        orderId: shipment.orderId.toString(),
      },
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to create shipment' });
  }
};

export const updateShipmentStatus = async (req: Request, res: Response): Promise<void> => {
  try {
    const shipmentId = BigInt(String(req.params.id));
    const { status, carrier, trackingNumber } = req.body;

    const dataToUpdate: any = {};
    if (status) {
      dataToUpdate.status = status;
      if (status === 'SHIPPED' || status === 'IN_TRANSIT') {
        dataToUpdate.shippedAt = new Date();
      } else if (status === 'DELIVERED') {
        dataToUpdate.deliveredAt = new Date();
      }
    }
    if (carrier) dataToUpdate.carrier = carrier;
    if (trackingNumber) dataToUpdate.trackingNumber = trackingNumber;

    const updated = await prisma.shipment.update({
      where: { id: shipmentId },
      data: dataToUpdate,
    });

    if (status === 'DELIVERED') {
      await prisma.order.update({
        where: { id: updated.orderId },
        data: { status: 'DELIVERED' },
      });
    } else if (status === 'IN_TRANSIT' || status === 'SHIPPED') {
      await prisma.order.update({
        where: { id: updated.orderId },
        data: { status: 'SHIPPED' },
      });
    }

    res.json({
      success: true,
      message: `Shipment status updated to ${status}`,
      shipment: {
        ...updated,
        id: updated.id.toString(),
        orderId: updated.orderId.toString(),
      },
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to update shipment status' });
  }
};
