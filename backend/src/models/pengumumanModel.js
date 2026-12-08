import { getPool, getIsMySQLConnected, fallbackStore } from '../config/database.js';

export const pengumumanModel = {
  async getAll({ status = '', search = '' }) {
    if (getIsMySQLConnected()) {
      try {
        const pool = getPool();
        let query = 'SELECT * FROM pengumuman WHERE 1=1';
        const params = [];
        if (status && status !== 'Semua') {
          query += ' AND status = ?';
          params.push(status);
        }
        if (search) {
          query += ' AND (judul LIKE ? OR konten LIKE ?)';
          const s = `%${search}%`;
          params.push(s, s);
        }
        query += ' ORDER BY is_pinned DESC, id DESC';
        const [rows] = await pool.query(query, params);
        if (rows.length > 0) return rows;
      } catch (err) {
        console.warn('[pengumumanModel.getAll] MySQL error, fallback:', err.message);
      }
    }

    let list = [...fallbackStore.pengumuman];
    if (status && status !== 'Semua') {
      list = list.filter(p => p.status === status);
    }
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(p => p.judul.toLowerCase().includes(q) || p.konten.toLowerCase().includes(q));
    }
    return list;
  },

  async create(data) {
    const newId = fallbackStore.pengumuman.length > 0 ? Math.max(...fallbackStore.pengumuman.map(p => p.id)) + 1 : 1;
    const newItem = {
      id: newId,
      judul: data.judul,
      kategori: data.kategori || 'Informasi Umum',
      target_audience: data.target_audience || 'Semua',
      konten: data.konten || '',
      lampiran_nama: data.lampiran_nama || null,
      lampiran_file: data.lampiran_file || null,
      status: data.status || 'publish',
      is_pinned: Boolean(data.is_pinned),
      view_count: 0,
      author_name: data.author_name || 'Admin PPDB',
      created_at: new Date().toISOString()
    };

    if (getIsMySQLConnected()) {
      try {
        const pool = getPool();
        const [res] = await pool.query(`
          INSERT INTO pengumuman (judul, kategori, target_audience, konten, lampiran_nama, lampiran_file, status, is_pinned, view_count, author_name)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `, [
          newItem.judul, newItem.kategori, newItem.target_audience, newItem.konten,
          newItem.lampiran_nama, newItem.lampiran_file, newItem.status,
          newItem.is_pinned ? 1 : 0, 0, newItem.author_name
        ]);
        newItem.id = res.insertId;
      } catch (err) {
        console.warn('[pengumumanModel.create] MySQL insert error, fallback:', err.message);
      }
    }

    fallbackStore.pengumuman.unshift(newItem);
    return newItem;
  },

  async update(id, data) {
    if (getIsMySQLConnected()) {
      try {
        const pool = getPool();
        const allowed = ['judul', 'kategori', 'target_audience', 'konten', 'lampiran_nama', 'lampiran_file', 'status', 'is_pinned'];
        const fields = [];
        const params = [];
        for (const k of allowed) {
          if (data[k] !== undefined) {
            fields.push(`${k} = ?`);
            params.push(k === 'is_pinned' ? (data[k] ? 1 : 0) : data[k]);
          }
        }
        if (fields.length > 0) {
          params.push(id);
          await pool.query(`UPDATE pengumuman SET ${fields.join(', ')} WHERE id = ?`, params);
        }
      } catch (err) {
        console.warn('[pengumumanModel.update] MySQL error, fallback:', err.message);
      }
    }

    const idx = fallbackStore.pengumuman.findIndex(p => p.id === Number(id));
    if (idx === -1) return null;
    fallbackStore.pengumuman[idx] = {
      ...fallbackStore.pengumuman[idx],
      ...data
    };
    return fallbackStore.pengumuman[idx];
  },

  async delete(id) {
    if (getIsMySQLConnected()) {
      try {
        const pool = getPool();
        await pool.query('DELETE FROM pengumuman WHERE id = ?', [id]);
      } catch (err) {
        console.warn('[pengumumanModel.delete] MySQL error, fallback:', err.message);
      }
    }

    const idx = fallbackStore.pengumuman.findIndex(p => p.id === Number(id));
    if (idx === -1) return false;
    fallbackStore.pengumuman.splice(idx, 1);
    return true;
  }
};
