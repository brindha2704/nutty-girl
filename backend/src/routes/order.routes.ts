import { Router } from 'express';
import { createOrder, getUserOrders, getOrderById } from '../controllers/order.controller';
import { optionalAuthenticateJwt, authenticateJwt } from '../middleware/auth.middleware';

const router = Router();

router.post('/', optionalAuthenticateJwt, createOrder);
router.get('/my-orders', authenticateJwt, getUserOrders);
router.get('/:orderNumber', optionalAuthenticateJwt, getOrderById);

export default router;
