import { Router } from 'express';
import { jalurController } from '../controllers/jalurController.js';
import { authMiddleware, authorizeRoles } from '../middleware/authMiddleware.js';

const router = Router();

router.use(authMiddleware);

router.get('/', authorizeRoles('super_admin', 'verifikator'), jalurController.getAll);
router.put('/:id', authorizeRoles('super_admin'), jalurController.update);

export default router;
