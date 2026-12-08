import { Router } from 'express';
import { userController } from '../controllers/userController.js';
import { authMiddleware, authorizeRoles } from '../middleware/authMiddleware.js';

const router = Router();

router.use(authMiddleware, authorizeRoles('super_admin'));

router.get('/', userController.getAll);
router.post('/', userController.create);
router.put('/:id', userController.update);
router.delete('/:id', userController.delete);

export default router;
