import { Router } from 'express';
import {
  getCart,
  addItemToCart,
  updateCartItem,
  removeCartItem,
  mergeGuestCart,
} from '../controllers/cart.controller';
import { optionalAuthenticateJwt, authenticateJwt } from '../middleware/auth.middleware';

const router = Router();

router.get('/', optionalAuthenticateJwt, getCart);
router.post('/items', optionalAuthenticateJwt, addItemToCart);
router.put('/items/:variantId', optionalAuthenticateJwt, updateCartItem);
router.delete('/items/:variantId', optionalAuthenticateJwt, removeCartItem);
router.post('/merge', authenticateJwt, mergeGuestCart);

export default router;
