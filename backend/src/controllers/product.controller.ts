import { Request, Response } from 'express';
import prisma from '../config/prisma';

export const getProducts = async (req: Request, res: Response): Promise<void> => {
  try {
    const { category, search, organic, sort } = req.query;

    const where: any = { status: 'ACTIVE' };

    if (category) {
      where.category = { slug: String(category) };
    }

    if (organic === 'true') {
      where.isOrganic = true;
    }

    if (search) {
      where.OR = [
        { title: { contains: String(search), mode: 'insensitive' } },
        { shortDescription: { contains: String(search), mode: 'insensitive' } },
        { brand: { contains: String(search), mode: 'insensitive' } },
      ];
    }

    let orderBy: any = { createdAt: 'desc' };
    if (sort === 'title_asc') orderBy = { title: 'asc' };
    if (sort === 'title_desc') orderBy = { title: 'desc' };

    const products = await prisma.product.findMany({
      where,
      include: {
        category: {
          select: { id: true, name: true, slug: true },
        },
        variants: {
          where: { isActive: true },
          orderBy: { priceCents: 'asc' },
          include: {
            inventory: {
              select: { availableQty: true, reservedQty: true },
            },
          },
        },
        images: {
          orderBy: { sortOrder: 'asc' },
        },
      },
      orderBy,
    });

    res.json({
      success: true,
      count: products.length,
      data: products,
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to fetch products' });
  }
};

export const getProductBySlug = async (req: Request, res: Response): Promise<void> => {
  try {
    const slug = req.params.slug as string;

    const product = await prisma.product.findUnique({
      where: { slug },
      include: {
        category: true,
        variants: {
          where: { isActive: true },
          orderBy: { packSizeGrams: 'asc' },
          include: {
            inventory: {
              select: {
                availableQty: true,
                reservedQty: true,
                batchNumber: true,
                expiryDate: true,
              },
            },
          },
        },
        images: {
          orderBy: { sortOrder: 'asc' },
        },
        reviews: {
          where: { status: 'PUBLISHED' },
          include: {
            user: { select: { fullName: true } },
          },
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!product || product.status !== 'ACTIVE') {
      res.status(404).json({ error: 'Product not found' });
      return;
    }

    res.json({
      success: true,
      data: product,
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to fetch product' });
  }
};
