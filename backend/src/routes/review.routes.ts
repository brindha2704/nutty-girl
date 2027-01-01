import { Router } from 'express';
import { getProductReviews, submitReview } from '../controllers/review.controller';
import { authenticateJwt } from '../middleware/auth.middleware';

const router = Router();

router.get('/product/:productId', getProductReviews);
router.post('/', authenticateJwt, submitReview);

export default router;
