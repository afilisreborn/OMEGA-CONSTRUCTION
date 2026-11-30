import { Router } from 'express';
import {
  getSuppliers,
  getSupplierById,
  createSupplier,
  updateSupplier,
  deleteSupplier,
} from '../controllers/supplierController.js';
import { authenticate, authorize } from '../middleware/authMiddleware.js';
import { supplierValidator } from '../validators/schemas.js';
import { validateRequest } from '../middleware/validateMiddleware.js';

const router = Router();

router.use(authenticate, authorize('admin', 'staff'));

router.get('/', getSuppliers);
router.get('/:id', getSupplierById);
router.post('/', supplierValidator, validateRequest, createSupplier);
router.put('/:id', supplierValidator, validateRequest, updateSupplier);
router.delete('/:id', deleteSupplier);

export default router;
