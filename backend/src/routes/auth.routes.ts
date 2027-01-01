import { Router } from 'express';
import { register, login, getProfile, addAddress } from '../controllers/auth.controller';
import { authenticateJwt } from '../middleware/auth.middleware';

const router = Router();

router.post('/register', register);
router.post('/login', login);
router.get('/profile', authenticateJwt, getProfile);
router.post('/addresses', authenticateJwt, addAddress);

export default router;
