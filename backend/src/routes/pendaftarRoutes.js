import { Router } from 'express';
import { pendaftarController } from '../controllers/pendaftarController.js';
import { authMiddleware, authorizeRoles } from '../middleware/authMiddleware.js';

const router = Router();

router.use(authMiddleware, authorizeRoles('super_admin', 'verifikator'));

router.get('/', pendaftarController.getAll);
router.get('/export/excel', pendaftarController.exportExcel);
router.post('/seleksi/publish', pendaftarController.publishSeleksi);
router.get('/:id', pendaftarController.getById);
router.post('/', pendaftarController.create);
router.put('/:id', pendaftarController.update);
router.patch('/:id/status', pendaftarController.updateStatus);
router.patch('/:id/berkas/:berkasId', pendaftarController.updateBerkas);
router.delete('/:id', pendaftarController.delete);

export default router;
