import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import prisma from '../config/prisma';

export interface AuthenticatedRequest extends Request {
  user?: {
    id: bigint;
    email: string;
    role?: string;
  };
}

export const authenticateJwt = (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): void => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Access token missing or invalid' });
    return;
  }

  const token = authHeader.split(' ')[1];
  const secret = process.env.JWT_SECRET || 'fallback-secret-nutty-girl';

  try {
    const decoded = jwt.verify(token, secret) as { id: string; email: string; role?: string };
    req.user = {
      id: BigInt(decoded.id),
      email: decoded.email,
      role: decoded.role || 'CUSTOMER',
    };
    next();
  } catch (err) {
    res.status(403).json({ error: 'Invalid or expired token' });
  }
};

export const requireAdmin = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  if (!req.user) {
    res.status(401).json({ error: 'Authentication required' });
    return;
  }

  if (req.user.role === 'ADMIN') {
    next();
    return;
  }

  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: { role: true },
    });

    if (user && user.role === 'ADMIN') {
      req.user.role = 'ADMIN';
      next();
      return;
    }

    res.status(403).json({ error: 'Access denied: Administrator privileges required' });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to verify admin privileges', details: err.message });
  }
};

export const optionalAuthenticateJwt = (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): void => {
  const authHeader = req.headers.authorization;

  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.split(' ')[1];
    const secret = process.env.JWT_SECRET || 'fallback-secret-nutty-girl';

    try {
      const decoded = jwt.verify(token, secret) as { id: string; email: string; role?: string };
      req.user = {
        id: BigInt(decoded.id),
        email: decoded.email,
        role: decoded.role || 'CUSTOMER',
      };
    } catch {
      // Ignore token failure for optional auth
    }
  }

  next();
};
