import { pengaturanModel } from '../models/pengaturanModel.js';

export const pengaturanController = {
  async get(req, res, next) {
    try {
      const data = await pengaturanModel.get();
      return res.status(200).json({ success: true, data });
    } catch (err) {
      next(err);
    }
  },

  async update(req, res, next) {
    try {
      const updated = await pengaturanModel.update(req.body);
      return res.status(200).json({
        success: true,
        message: 'Pengaturan sekolah dan jadwal PPDB berhasil disimpan.',
        data: updated
      });
    } catch (err) {
      next(err);
    }
  }
};
