import { Router } from 'express';
import { pengaturanController } from '../controllers/pengaturanController.js';
import { authMiddleware, authorizeRoles } from '../middleware/authMiddleware.js';

const router = Router();

router.use(authMiddleware, authorizeRoles('super_admin'));

router.get('/', pengaturanController.get);
router.put('/', pengaturanController.update);

export default router;
