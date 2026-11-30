import { Router } from 'express';
import {
  getProjects,
  getProjectById,
  createProject,
  updateProject,
  deleteProject,
} from '../controllers/projectController.js';
import { authenticate, authorize } from '../middleware/authMiddleware.js';
import { projectValidator } from '../validators/schemas.js';
import { validateRequest } from '../middleware/validateMiddleware.js';

const router = Router();

router.get('/', getProjects);
router.get('/:id', getProjectById);
router.post(
  '/',
  authenticate,
  authorize('admin', 'staff'),
  projectValidator,
  validateRequest,
  createProject
);
router.put(
  '/:id',
  authenticate,
  authorize('admin', 'staff'),
  projectValidator,
  validateRequest,
  updateProject
);
router.delete('/:id', authenticate, authorize('admin', 'staff'), deleteProject);

export default router;
