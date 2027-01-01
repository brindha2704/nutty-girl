import { Response } from 'express';
import { z } from 'zod';
import prisma from '../config/prisma';
import { AuthenticatedRequest } from '../middleware/auth.middleware';

const addToCartSchema = z.object({
  variantId: z.string(),
  quantity: z.number().int().positive().default(1),
  guestToken: z.string().uuid().optional(),
});

const updateCartItemSchema = z.object({
  quantity: z.number().int().nonnegative(),
});

// Helper to get or create cart
async function getOrCreateCart(userId?: bigint, guestToken?: string) {
  if (userId) {
    let cart = await prisma.cart.findFirst({
      where: { userId },
    });
    if (!cart) {
      cart = await prisma.cart.create({
        data: { userId },
      });
    }
    return cart;
  }

  if (guestToken) {
    let cart = await prisma.cart.findUnique({
      where: { guestToken },
    });
    if (!cart) {
      cart = await prisma.cart.create({
        data: { guestToken },
      });
    }
    return cart;
  }

  throw new Error('Either user authentication or guest token is required');
}

export const getCart = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.id;
    const guestToken = req.headers['x-guest-token'] as string | undefined;

    if (!userId && !guestToken) {
      res.status(400).json({ error: 'x-guest-token header or login required' });
      return;
    }

    const cart = await getOrCreateCart(userId, guestToken);

    const fullCart = await prisma.cart.findUnique({
      where: { id: cart.id },
      include: {
        items: {
          include: {
            variant: {
              include: {
                product: {
                  include: {
                    images: { take: 1, orderBy: { sortOrder: 'asc' } },
                  },
                },
              },
            },
          },
          orderBy: { addedAt: 'asc' },
        },
      },
    });

    if (!fullCart) {
      res.status(404).json({ error: 'Cart not found' });
      return;
    }

    // Calculate subtotal in paise
    let subtotalCents = 0n;
    for (const item of fullCart.items) {
      subtotalCents += item.variant.priceCents * BigInt(item.quantity);
    }

    res.json({
      success: true,
      data: {
        cartId: fullCart.id.toString(),
        userId: fullCart.userId?.toString() || null,
        guestToken: fullCart.guestToken,
        items: fullCart.items,
        itemCount: fullCart.items.reduce((acc: number, i: any) => acc + i.quantity, 0),
        subtotalCents: subtotalCents.toString(),
      },
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to fetch cart' });
  }
};

export const addItemToCart = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { variantId, quantity, guestToken } = addToCartSchema.parse({
      ...req.body,
      guestToken: req.body.guestToken || req.headers['x-guest-token'],
    });

    const userId = req.user?.id;
    const cart = await getOrCreateCart(userId, guestToken);
    const variantIdBigInt = BigInt(variantId);

    // Verify variant exists and is active
    const variant = await prisma.productVariant.findUnique({
      where: { id: variantIdBigInt },
    });

    if (!variant || !variant.isActive) {
      res.status(404).json({ error: 'Variant not found or inactive' });
      return;
    }

    // Upsert cart item
    const existingItem = await prisma.cartItem.findUnique({
      where: {
        cartId_variantId: {
          cartId: cart.id,
          variantId: variantIdBigInt,
        },
      },
    });

    if (existingItem) {
      await prisma.cartItem.update({
        where: {
          cartId_variantId: {
            cartId: cart.id,
            variantId: variantIdBigInt,
          },
        },
        data: {
          quantity: existingItem.quantity + quantity,
        },
      });
    } else {
      await prisma.cartItem.create({
        data: {
          cartId: cart.id,
          variantId: variantIdBigInt,
          quantity,
        },
      });
    }

    res.json({ success: true, message: 'Item added to cart' });
  } catch (error: any) {
    res.status(400).json({ error: error.message || 'Failed to add item to cart' });
  }
};

export const updateCartItem = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { variantId } = req.params;
    const { quantity } = updateCartItemSchema.parse(req.body);

    const userId = req.user?.id;
    const guestToken = req.headers['x-guest-token'] as string | undefined;
    const cart = await getOrCreateCart(userId, guestToken);
    const variantIdBigInt = BigInt(String(variantId));

    if (quantity === 0) {
      await prisma.cartItem.deleteMany({
        where: {
          cartId: cart.id,
          variantId: variantIdBigInt,
        },
      });
      res.json({ success: true, message: 'Item removed from cart' });
      return;
    }

    await prisma.cartItem.update({
      where: {
        cartId_variantId: {
          cartId: cart.id,
          variantId: variantIdBigInt,
        },
      },
      data: { quantity },
    });

    res.json({ success: true, message: 'Cart item updated' });
  } catch (error: any) {
    res.status(400).json({ error: error.message || 'Failed to update cart item' });
  }
};

export const removeCartItem = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { variantId } = req.params;
    const userId = req.user?.id;
    const guestToken = req.headers['x-guest-token'] as string | undefined;
    const cart = await getOrCreateCart(userId, guestToken);

    await prisma.cartItem.deleteMany({
      where: {
        cartId: cart.id,
        variantId: BigInt(String(variantId)),
      },
    });

    res.json({ success: true, message: 'Item removed from cart' });
  } catch (error: any) {
    res.status(400).json({ error: error.message || 'Failed to delete cart item' });
  }
};

export const mergeGuestCart = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'Login required to merge cart' });
      return;
    }

    const { guestToken } = req.body;
    if (!guestToken) {
      res.status(400).json({ error: 'guestToken is required' });
      return;
    }

    const guestCart = await prisma.cart.findUnique({
      where: { guestToken },
      include: { items: true },
    });

    if (!guestCart || guestCart.items.length === 0) {
      res.json({ success: true, message: 'No guest items to merge' });
      return;
    }

    const userCart = await getOrCreateCart(req.user.id);

    // Merge items inside a transaction
    await prisma.$transaction(async (tx: any) => {
      for (const item of guestCart.items) {
        const existing = await tx.cartItem.findUnique({
          where: {
            cartId_variantId: {
              cartId: userCart.id,
              variantId: item.variantId,
            },
          },
        });

        if (existing) {
          await tx.cartItem.update({
            where: {
              cartId_variantId: {
                cartId: userCart.id,
                variantId: item.variantId,
              },
            },
            data: { quantity: existing.quantity + item.quantity },
          });
        } else {
          await tx.cartItem.create({
            data: {
              cartId: userCart.id,
              variantId: item.variantId,
              quantity: item.quantity,
            },
          });
        }
      }

      // Delete guest cart
      await tx.cart.delete({ where: { id: guestCart.id } });
    });

    res.json({ success: true, message: 'Guest cart merged successfully' });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Cart merge failed' });
  }
};
