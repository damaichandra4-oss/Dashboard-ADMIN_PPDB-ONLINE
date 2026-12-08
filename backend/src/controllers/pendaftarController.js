import { pendaftarModel } from '../models/pendaftarModel.js';
import { buildPendaftarExcel } from '../utils/excelExporter.js';

export const pendaftarController = {
  async exportExcel(req, res, next) {
    try {
      const { search, jalur, status, kelulusan, mode = 'pendaftar' } = req.query;
      let list = await pendaftarModel.getAll({ search, jalur, status, kelulusan });

      if (mode === 'seleksi') {
        list = [...list].sort((a, b) => Number(b.skor_akhir || 0) - Number(a.skor_akhir || 0));
      }

      const workbook = await buildPendaftarExcel(list, mode);
      const dateStr = new Date().toISOString().slice(0, 10);
      const filename =
        mode === 'seleksi'
          ? `Hasil_Seleksi_PPDB_${dateStr}.xlsx`
          : `Rekap_Pendaftar_PPDB_${dateStr}.xlsx`;

      res.setHeader(
        'Content-Type',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      );
      res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);

      await workbook.xlsx.write(res);
      return res.end();
    } catch (err) {
      next(err);
    }
  },

  async getAll(req, res, next) {
    try {
      const { search, jalur, status, kelulusan, page, limit } = req.query;
      const list = await pendaftarModel.getAll({ search, jalur, status, kelulusan, page, limit });
      return res.status(200).json({
        success: true,
        data: list,
        total: list.length
      });
    } catch (err) {
      next(err);
    }
  },

  async getById(req, res, next) {
    try {
      const { id } = req.params;
      const item = await pendaftarModel.getById(id);
      if (!item) {
        return res.status(404).json({ success: false, message: 'Data pendaftar tidak ditemukan.' });
      }
      return res.status(200).json({ success: true, data: item });
    } catch (err) {
      next(err);
    }
  },

  async create(req, res, next) {
    try {
      const { nama_lengkap, asal_sekolah, jalur_id } = req.body;
      if (!nama_lengkap || !asal_sekolah) {
        return res.status(400).json({ success: false, message: 'Nama lengkap dan asal sekolah wajib diisi.' });
      }
      const newItem = await pendaftarModel.create(req.body);
      return res.status(201).json({
        success: true,
        message: 'Pendaftar berhasil ditambahkan.',
        data: newItem
      });
    } catch (err) {
      next(err);
    }
  },

  async update(req, res, next) {
    try {
      const { id } = req.params;
      const updated = await pendaftarModel.update(id, req.body);
      if (!updated) {
        return res.status(404).json({ success: false, message: 'Data tidak ditemukan.' });
      }
      return res.status(200).json({
        success: true,
        message: 'Data pendaftar berhasil diperbarui.',
        data: updated
      });
    } catch (err) {
      next(err);
    }
  },

  async updateStatus(req, res, next) {
    try {
      const { id } = req.params;
      const { status_verifikasi, catatan_verifikasi, status_kelulusan, berkas } = req.body;
      const updated = await pendaftarModel.updateStatus(id, {
        status_verifikasi,
        catatan_verifikasi,
        status_kelulusan,
        berkas
      });
      if (!updated) {
        return res.status(404).json({ success: false, message: 'Data tidak ditemukan.' });
      }
      return res.status(200).json({
        success: true,
        message: 'Status verifikasi berhasil diperbarui.',
        data: updated
      });
    } catch (err) {
      next(err);
    }
  },

  async updateBerkas(req, res, next) {
    try {
      const { id, berkasId } = req.params;
      const { status, status_dokumen, catatan, file_path, file_url } = req.body;
      const updated = await pendaftarModel.updateBerkas(id, berkasId, { status, status_dokumen, catatan, file_path, file_url });
      if (!updated) {
        return res.status(404).json({ success: false, message: 'Berkas dokumen tidak ditemukan.' });
      }
      return res.status(200).json({
        success: true,
        message: 'Status berkas dokumen berhasil diperbarui.',
        data: updated
      });
    } catch (err) {
      next(err);
    }
  },

  async publishSeleksi(req, res, next) {
    try {
      const result = await pendaftarModel.publishSeleksi(req.body);
      return res.status(200).json({
        success: true,
        message: 'Hasil seleksi kelulusan berhasil dipublikasikan serentak ke portal publik PPDB!',
        data: result
      });
    } catch (err) {
      next(err);
    }
  },

  async delete(req, res, next) {
    try {
      const { id } = req.params;
      const success = await pendaftarModel.delete(id);
      if (!success) {
        return res.status(404).json({ success: false, message: 'Data tidak ditemukan.' });
      }
      return res.status(200).json({
        success: true,
        message: 'Data pendaftar berhasil dihapus.'
      });
    } catch (err) {
      next(err);
    }
  }
};
