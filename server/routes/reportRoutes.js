import { Router } from 'express';
import {
  getDashboardHandler,
  getReportsHandler,
  getActivityLogsHandler,
} from '../controllers/reportController.js';
import { authenticate, authorize } from '../middleware/authMiddleware.js';

const router = Router();

router.use(authenticate);

router.get('/dashboard', authorize('admin', 'staff', 'customer'), getDashboardHandler);
router.get('/reports', authorize('admin', 'staff'), getReportsHandler);
router.get('/activities', authorize('admin', 'staff'), getActivityLogsHandler);

export default router;
