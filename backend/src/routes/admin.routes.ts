import { Router } from 'express';
import {
  adminLogin,
  getStats,
  getAdminProducts,
  createProduct,
  deleteProduct,
  updateVariantPrice,
  updateVariantStock,
  updateVariant,
  getOrders,
  updateOrderStatus,
  getCustomers,
  getDbHealth,
  getShipments,
  createShipment,
  updateShipmentStatus,
} from '../controllers/admin.controller';
import { authenticateJwt, requireAdmin } from '../middleware/auth.middleware';

const router = Router();

// Public admin login
router.post('/login', adminLogin);

// Database connection & trigger health
router.get('/health', getDbHealth);

// Protected Admin Endpoints
router.use(authenticateJwt, requireAdmin);

router.get('/stats', getStats);
router.get('/products', getAdminProducts);
router.post('/products', createProduct);
router.delete('/products/:id', deleteProduct);
router.patch('/variants/:id', updateVariant);
router.put('/variants/:id', updateVariant);
router.put('/variants/:id/price', updateVariantPrice);
router.put('/variants/:id/stock', updateVariantStock);
router.get('/orders', getOrders);
router.patch('/orders/:id/status', updateOrderStatus);
router.put('/orders/:id/status', updateOrderStatus);
router.get('/shipments', getShipments);
router.post('/shipments', createShipment);
router.patch('/shipments/:id/status', updateShipmentStatus);
router.put('/shipments/:id/status', updateShipmentStatus);
router.get('/customers', getCustomers);

export default router;
