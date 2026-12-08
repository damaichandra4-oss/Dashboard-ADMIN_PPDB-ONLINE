import { pengumumanModel } from '../models/pengumumanModel.js';

export const pengumumanController = {
  async getAll(req, res, next) {
    try {
      const { status, search } = req.query;
      const data = await pengumumanModel.getAll({ status, search });
      return res.status(200).json({ success: true, data });
    } catch (err) {
      next(err);
    }
  },

  async create(req, res, next) {
    try {
      const { judul, konten } = req.body;
      if (!judul || !konten) {
        return res.status(400).json({ success: false, message: 'Judul dan konten pengumuman wajib diisi.' });
      }
      const newItem = await pengumumanModel.create(req.body);
      return res.status(201).json({
        success: true,
        message: 'Pengumuman berhasil dipublikasikan.',
        data: newItem
      });
    } catch (err) {
      next(err);
    }
  },

  async update(req, res, next) {
    try {
      const { id } = req.params;
      const updated = await pengumumanModel.update(id, req.body);
      if (!updated) {
        return res.status(404).json({ success: false, message: 'Pengumuman tidak ditemukan.' });
      }
      return res.status(200).json({
        success: true,
        message: 'Pengumuman berhasil diperbarui.',
        data: updated
      });
    } catch (err) {
      next(err);
    }
  },

  async delete(req, res, next) {
    try {
      const { id } = req.params;
      const success = await pengumumanModel.delete(id);
      if (!success) {
        return res.status(404).json({ success: false, message: 'Pengumuman tidak ditemukan.' });
      }
      return res.status(200).json({
        success: true,
        message: 'Pengumuman berhasil dihapus.'
      });
    } catch (err) {
      next(err);
    }
  }
};
