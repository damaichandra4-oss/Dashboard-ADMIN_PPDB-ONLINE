import { Router } from 'express';
import { pengumumanController } from '../controllers/pengumumanController.js';
import { authMiddleware, authorizeRoles } from '../middleware/authMiddleware.js';

const router = Router();

router.use(authMiddleware, authorizeRoles('super_admin'));

router.get('/', pengumumanController.getAll);
router.post('/', pengumumanController.create);
router.put('/:id', pengumumanController.update);
router.delete('/:id', pengumumanController.delete);

export default router;
