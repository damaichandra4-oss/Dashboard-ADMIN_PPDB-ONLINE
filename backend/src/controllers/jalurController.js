import { jalurModel } from '../models/jalurModel.js';

export const jalurController = {
  async getAll(req, res, next) {
    try {
      const data = await jalurModel.getAll();
      return res.status(200).json({ success: true, data });
    } catch (err) {
      next(err);
    }
  },

  async update(req, res, next) {
    try {
      const { id } = req.params;
      const updated = await jalurModel.update(id, req.body);
      if (!updated) {
        return res.status(404).json({ success: false, message: 'Jalur tidak ditemukan.' });
      }
      return res.status(200).json({
        success: true,
        message: 'Pengaturan jalur berhasil disimpan.',
        data: updated
      });
    } catch (err) {
      next(err);
    }
  }
};
