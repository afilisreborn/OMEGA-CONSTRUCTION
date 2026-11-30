import { Router } from 'express';
import {
  getMaterials,
  getMaterialById,
  createMaterial,
  updateMaterial,
  deleteMaterial,
  adjustStock,
  getStockHistory,
  getCategories,
  createCategory,
  deleteCategory,
} from '../controllers/materialController.js';
import { authenticate, authorize } from '../middleware/authMiddleware.js';
import {
  materialValidator,
  stockAdjustValidator,
  categoryValidator,
} from '../validators/schemas.js';
import { validateRequest } from '../middleware/validateMiddleware.js';

const router = Router();

// Categories
router.get('/categories', getCategories);
router.post(
  '/categories',
  authenticate,
  authorize('admin', 'staff'),
  categoryValidator,
  validateRequest,
  createCategory
);
router.delete('/categories/:id', authenticate, authorize('admin', 'staff'), deleteCategory);

// Stock history
router.get('/stock-history/:id', authenticate, authorize('admin', 'staff'), getStockHistory);

// Materials
router.get('/', getMaterials);
router.get('/:id', getMaterialById);
router.post(
  '/',
  authenticate,
  authorize('admin', 'staff'),
  materialValidator,
  validateRequest,
  createMaterial
);
router.put(
  '/:id',
  authenticate,
  authorize('admin', 'staff'),
  materialValidator,
  validateRequest,
  updateMaterial
);
router.delete('/:id', authenticate, authorize('admin', 'staff'), deleteMaterial);
router.post(
  '/:id/stock',
  authenticate,
  authorize('admin', 'staff'),
  stockAdjustValidator,
  validateRequest,
  adjustStock
);

export default router;
