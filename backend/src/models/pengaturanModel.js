import { getPool, getIsMySQLConnected, fallbackStore } from '../config/database.js';

export const pengaturanModel = {
  async get() {
    if (getIsMySQLConnected()) {
      try {
        const pool = getPool();
        const [rows] = await pool.query('SELECT * FROM pengaturan_sekolah LIMIT 1');
        if (rows.length > 0) {
          const item = { ...rows[0] };
          if (item.tanggal_buka_ppdb instanceof Date) item.tanggal_buka_ppdb = item.tanggal_buka_ppdb.toISOString().slice(0, 10);
          if (item.tanggal_tutup_ppdb instanceof Date) item.tanggal_tutup_ppdb = item.tanggal_tutup_ppdb.toISOString().slice(0, 10);
          if (item.tanggal_pengumuman instanceof Date) item.tanggal_pengumuman = item.tanggal_pengumuman.toISOString().slice(0, 10);
          return item;
        }
      } catch (err) {
        console.warn('[pengaturanModel.get] MySQL error, fallback:', err.message);
      }
    }
    return fallbackStore.pengaturan;
  },

  async update(data) {
    if (getIsMySQLConnected()) {
      try {
        const pool = getPool();
        const allowed = [
          'nama_sekolah', 'npsn', 'tahun_ajaran', 'status_gelombang',
          'kuota_total', 'tanggal_buka_ppdb', 'tanggal_tutup_ppdb',
          'tanggal_pengumuman', 'email_resmi', 'telepon_resmi', 'alamat_lengkap'
        ];
        const fields = [];
        const params = [];
        for (const k of allowed) {
          if (data[k] !== undefined) {
            fields.push(`${k} = ?`);
            params.push(data[k]);
          }
        }
        if (fields.length > 0) {
          await pool.query(`UPDATE pengaturan_sekolah SET ${fields.join(', ')} WHERE id = 1`, params);
        }
      } catch (err) {
        console.warn('[pengaturanModel.update] MySQL error, fallback:', err.message);
      }
    }

    fallbackStore.pengaturan = {
      ...fallbackStore.pengaturan,
      ...data
    };
    return fallbackStore.pengaturan;
  }
};
