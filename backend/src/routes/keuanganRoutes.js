import { Router } from 'express';
import { keuanganController } from '../controllers/keuanganController.js';
import { authMiddleware, authorizeRoles } from '../middleware/authMiddleware.js';

const router = Router();

router.use(authMiddleware, authorizeRoles('super_admin', 'keuangan'));

router.get('/transaksi', keuanganController.getAll);
router.post('/transaksi', keuanganController.create);
router.get('/stats', keuanganController.getStats);
router.patch('/transaksi/:id/status', keuanganController.updateStatus);

export default router;
