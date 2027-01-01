import { Router } from 'express';
import { createRazorpayOrder, handleRazorpayWebhook } from '../controllers/payment.controller';
import { optionalAuthenticateJwt } from '../middleware/auth.middleware';

const router = Router();

router.post('/razorpay/create-order', optionalAuthenticateJwt, createRazorpayOrder);
router.post('/razorpay/webhook', handleRazorpayWebhook);

export default router;
