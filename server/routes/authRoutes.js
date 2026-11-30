import { Router } from 'express';
import { login, getMe, logout, listUsers } from '../controllers/authController.js';
import { authenticate, authorize } from '../middleware/authMiddleware.js';
import { loginValidator } from '../validators/schemas.js';
import { validateRequest } from '../middleware/validateMiddleware.js';
import { loginRateLimiter } from '../middleware/rateLimitMiddleware.js';

const router = Router();

router.post('/login', loginRateLimiter, loginValidator, validateRequest, login);
router.get('/me', authenticate, getMe);
router.post('/logout', authenticate, logout);
router.get('/users', authenticate, authorize('admin'), listUsers);

export default router;
