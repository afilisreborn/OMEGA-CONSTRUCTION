import { Router } from 'express';
import authRoutes from './authRoutes.js';
import materialRoutes from './materialRoutes.js';
import supplierRoutes from './supplierRoutes.js';
import customerRoutes from './customerRoutes.js';
import orderRoutes from './orderRoutes.js';
import projectRoutes from './projectRoutes.js';
import reportRoutes from './reportRoutes.js';
import contactRoutes from './contactRoutes.js';

const router = Router();

router.get('/health', (_req, res) => {
  res.json({
    success: true,
    message: 'Omega Construction API is operational',
    timestamp: new Date().toISOString(),
  });
});

router.use('/auth', authRoutes);
router.use('/materials', materialRoutes);
router.use('/suppliers', supplierRoutes);
router.use('/customers', customerRoutes);
router.use('/orders', orderRoutes);
router.use('/projects', projectRoutes);
router.use('/analytics', reportRoutes);
router.use('/contact', contactRoutes);

export default router;
