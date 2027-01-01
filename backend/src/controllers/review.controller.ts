import { Response } from 'express';
import { z } from 'zod';
import prisma from '../config/prisma';
import { AuthenticatedRequest } from '../middleware/auth.middleware';

const createReviewSchema = z.object({
  productId: z.string(),
  orderItemId: z.string().optional(),
  rating: z.number().int().min(1).max(5),
  title: z.string().optional(),
  reviewText: z.string().min(3),
});

export const getProductReviews = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { productId } = req.params;

    const reviews = await prisma.productReview.findMany({
      where: {
        productId: BigInt(String(productId)),
        status: 'PUBLISHED',
      },
      include: {
        user: { select: { fullName: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json({
      success: true,
      data: reviews,
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to fetch reviews' });
  }
};

export const submitReview = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'You must be logged in to leave a review' });
      return;
    }

    const validated = createReviewSchema.parse(req.body);
    const productIdBigInt = BigInt(validated.productId);
    const orderItemIdBigInt = validated.orderItemId ? BigInt(validated.orderItemId) : null;

    // If orderItemId is provided, verify ownership & delivery
    if (orderItemIdBigInt) {
      const orderItem = await prisma.orderItem.findUnique({
        where: { id: orderItemIdBigInt },
        include: { order: true },
      });

      if (!orderItem || orderItem.order.userId !== req.user.id) {
        res.status(403).json({ error: 'Order item does not belong to your account' });
        return;
      }

      if (orderItem.order.status !== 'DELIVERED' && orderItem.order.status !== 'CONFIRMED') {
        res.status(400).json({ error: 'You can only review items that have been purchased' });
        return;
      }

      // Check if already reviewed
      const existing = await prisma.productReview.findUnique({
        where: { orderItemId: orderItemIdBigInt },
      });

      if (existing) {
        res.status(400).json({ error: 'You have already reviewed this purchase' });
        return;
      }
    }

    const review = await prisma.productReview.create({
      data: {
        userId: req.user.id,
        productId: productIdBigInt,
        orderItemId: orderItemIdBigInt,
        rating: validated.rating,
        title: validated.title,
        reviewText: validated.reviewText,
        status: 'PUBLISHED',
      },
    });

    res.status(201).json({
      success: true,
      message: 'Review submitted successfully',
      data: review,
    });
  } catch (error: any) {
    res.status(400).json({ error: error.message || 'Failed to submit review' });
  }
};
