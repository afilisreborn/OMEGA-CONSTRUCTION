import { Router } from 'express';
import {
  submitContactMessage,
  getContactMessages,
  updateContactMessageStatus,
} from '../controllers/contactController.js';
import { authenticate, authorize } from '../middleware/authMiddleware.js';
import { contactMessageValidator } from '../validators/schemas.js';
import { validateRequest } from '../middleware/validateMiddleware.js';

const router = Router();

router.post('/', contactMessageValidator, validateRequest, submitContactMessage);
router.get('/', authenticate, authorize('admin', 'staff'), getContactMessages);
router.patch('/:id/status', authenticate, authorize('admin', 'staff'), updateContactMessageStatus);

export default router;
