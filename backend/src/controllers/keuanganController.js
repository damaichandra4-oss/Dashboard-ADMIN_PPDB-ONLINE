import { keuanganModel } from '../models/keuanganModel.js';

export const keuanganController = {
  async getAll(req, res, next) {
    try {
      const { status, metode, search } = req.query;
      const data = await keuanganModel.getAll({ status, metode, search });
      return res.status(200).json({ success: true, data });
    } catch (err) {
      next(err);
    }
  },

  async getStats(req, res, next) {
    try {
      const stats = await keuanganModel.getStats();
      return res.status(200).json({ success: true, data: stats });
    } catch (err) {
      next(err);
    }
  },

  async create(req, res, next) {
    try {
      const { no_pendaftaran, nominal } = req.body;
      if (!no_pendaftaran) {
        return res.status(400).json({ success: false, message: 'Nomor pendaftaran siswa wajib diisi.' });
      }
      const newItem = await keuanganModel.create(req.body);
      return res.status(201).json({
        success: true,
        message: 'Pembayaran tunai berhasil dicatat dan masuk ke pembukuan.',
        data: newItem
      });
    } catch (err) {
      next(err);
    }
  },

  async updateStatus(req, res, next) {
    try {
      const { id } = req.params;
      const { status_bayar, catatan } = req.body;
      if (status_bayar === 'ditolak' && (!catatan || !String(catatan).trim())) {
        return res.status(400).json({ success: false, message: 'Alasan penolakan wajib diisi.' });
      }
      const updated = await keuanganModel.updateStatus(id, {
        status_bayar,
        catatan,
        verified_by: req.user?.name || req.user?.email || 'Admin'
      });
      if (!updated) {
        return res.status(404).json({ success: false, message: 'Transaksi tidak ditemukan.' });
      }
      return res.status(200).json({
        success: true,
        message: 'Status pembayaran berhasil diperbarui.',
        data: updated
      });
    } catch (err) {
      next(err);
    }
  }
};
