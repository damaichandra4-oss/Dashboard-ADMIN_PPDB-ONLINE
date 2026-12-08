import { Router } from 'express';
import { upload } from '../middleware/uploadMiddleware.js';
import { authMiddleware, authorizeRoles } from '../middleware/authMiddleware.js';

const router = Router();

router.post('/', authMiddleware, authorizeRoles('super_admin', 'verifikator'), (req, res, next) => {
  upload.single('file')(req, res, (err) => {
    if (err) {
      return res.status(400).json({ success: false, message: err.message });
    }
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Harap pilih file yang akan diunggah.' });
    }

    const fileUrl = `/uploads/${req.file.filename}`;
    return res.status(200).json({
      success: true,
      message: 'Berkas berhasil diunggah ke server.',
      data: {
        filename: req.file.filename,
        originalName: req.file.originalname,
        size: req.file.size,
        mimetype: req.file.mimetype,
        fileUrl
      }
    });
  });
});

export default router;
