import { Router } from 'express';
import {
  getOrders,
  getOrderById,
  createOrderHandler,
  updateOrderHandler,
  updateOrderStatusHandler,
} from '../controllers/orderController.js';
import { authenticate, authorize } from '../middleware/authMiddleware.js';
import { createOrderValidator, orderStatusValidator } from '../validators/schemas.js';
import { validateRequest } from '../middleware/validateMiddleware.js';

const router = Router();

router.use(authenticate);

router.get('/', authorize('admin', 'staff', 'customer'), getOrders);
router.get('/:id', authorize('admin', 'staff', 'customer'), getOrderById);
router.post(
  '/',
  authorize('admin', 'staff', 'customer'),
  createOrderValidator,
  validateRequest,
  createOrderHandler
);
router.put('/:id', authorize('admin', 'staff'), updateOrderHandler);
router.patch(
  '/:id/status',
  authorize('admin', 'staff', 'customer'),
  orderStatusValidator,
  validateRequest,
  updateOrderStatusHandler
);

export default router;
