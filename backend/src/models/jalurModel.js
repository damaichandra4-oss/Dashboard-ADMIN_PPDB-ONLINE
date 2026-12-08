import { getPool, getIsMySQLConnected, fallbackStore } from '../config/database.js';

export const jalurModel = {
  async getAll() {
    if (getIsMySQLConnected()) {
      try {
        const pool = getPool();
        const [rows] = await pool.query('SELECT * FROM jalur_pendaftaran ORDER BY id ASC');
        if (rows.length > 0) return rows;
      } catch (err) {
        console.warn('[jalurModel.getAll] MySQL error, fallback:', err.message);
      }
    }
    return fallbackStore.jalur;
  },

  async getById(id) {
    if (getIsMySQLConnected()) {
      try {
        const pool = getPool();
        const [rows] = await pool.query('SELECT * FROM jalur_pendaftaran WHERE id = ?', [id]);
        if (rows.length > 0) return rows[0];
      } catch (err) {
        console.warn('[jalurModel.getById] MySQL error, fallback:', err.message);
      }
    }
    return fallbackStore.jalur.find(j => j.id === Number(id)) || null;
  },

  async update(id, data) {
    if (getIsMySQLConnected()) {
      try {
        const pool = getPool();
        const allowed = ['nama_jalur', 'kuota', 'persentase', 'terisi', 'tanggal_buka', 'tanggal_tutup', 'deskripsi', 'syarat_khusus', 'status'];
        const fields = [];
        const params = [];
        for (const k of allowed) {
          if (data[k] !== undefined) {
            fields.push(`${k} = ?`);
            params.push(data[k]);
          }
        }
        if (fields.length > 0) {
          params.push(id);
          await pool.query(`UPDATE jalur_pendaftaran SET ${fields.join(', ')} WHERE id = ?`, params);
        }
      } catch (err) {
        console.warn('[jalurModel.update] MySQL error, fallback:', err.message);
      }
    }

    const idx = fallbackStore.jalur.findIndex(j => j.id === Number(id));
    if (idx === -1) return null;
    fallbackStore.jalur[idx] = {
      ...fallbackStore.jalur[idx],
      ...data
    };
    return fallbackStore.jalur[idx];
  }
};
