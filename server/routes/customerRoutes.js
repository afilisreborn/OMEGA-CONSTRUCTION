import { Router } from 'express';
import {
  getCustomers,
  getCustomerById,
  createCustomer,
  updateCustomer,
  deleteCustomer,
} from '../controllers/customerController.js';
import { authenticate, authorize } from '../middleware/authMiddleware.js';
import { customerValidator } from '../validators/schemas.js';
import { validateRequest } from '../middleware/validateMiddleware.js';

const router = Router();

router.use(authenticate);

router.get('/', authorize('admin', 'staff'), getCustomers);
router.get('/:id', authorize('admin', 'staff', 'customer'), getCustomerById);
router.post('/', authorize('admin', 'staff'), customerValidator, validateRequest, createCustomer);
router.put('/:id', authorize('admin', 'staff'), customerValidator, validateRequest, updateCustomer);
router.delete('/:id', authorize('admin', 'staff'), deleteCustomer);

export default router;
