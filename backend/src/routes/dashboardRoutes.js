import { Router } from 'express';
import { dashboardController } from '../controllers/dashboardController.js';
import { authMiddleware, authorizeRoles } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/overview', authMiddleware, authorizeRoles('super_admin', 'verifikator', 'keuangan'), dashboardController.getOverview);

export default router;
