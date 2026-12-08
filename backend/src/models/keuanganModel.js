import { getPool, getIsMySQLConnected, fallbackStore } from '../config/database.js';

export const keuanganModel = {
  async getAll({ status = '', metode = '', search = '' }) {
    if (getIsMySQLConnected()) {
      try {
        const pool = getPool();
        let query = `
          SELECT pb.*, p.nama_lengkap as nama_siswa, p.no_pendaftaran, j.nama_jalur as jalur
          FROM pembayaran pb
          LEFT JOIN pendaftar p ON pb.pendaftar_id = p.id
          LEFT JOIN jalur_pendaftaran j ON p.jalur_id = j.id
          WHERE 1=1
        `;
        const params = [];
        if (status && status !== 'Semua') {
          query += ' AND pb.status_bayar = ?';
          params.push(status);
        }
        if (metode && metode !== 'Semua') {
          query += ' AND pb.metode_pembayaran = ?';
          params.push(metode);
        }
        if (search) {
          query += ' AND (p.nama_lengkap LIKE ? OR pb.invoice_no LIKE ? OR p.no_pendaftaran LIKE ?)';
          const s = `%${search}%`;
          params.push(s, s, s);
        }
        query += ' ORDER BY pb.id DESC';
        const [rows] = await pool.query(query, params);
        if (rows.length > 0) return rows;
      } catch (err) {
        console.warn('[keuanganModel.getAll] MySQL error, fallback:', err.message);
      }
    }

    let list = [...fallbackStore.pembayaran];
    if (status && status !== 'Semua') {
      list = list.filter(p => p.status_bayar === status);
    }
    if (metode && metode !== 'Semua') {
      list = list.filter(p => p.metode_pembayaran === metode);
    }
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(p =>
        p.nama_siswa.toLowerCase().includes(q) ||
        p.invoice_no.toLowerCase().includes(q) ||
        p.no_pendaftaran.toLowerCase().includes(q)
      );
    }
    return list;
  },

  async updateStatus(id, { status_bayar, catatan, verified_by }) {
    const nowIso = new Date().toISOString();
    const logSuffix = verified_by ? ` [${verified_by} • ${new Date().toLocaleString('id-ID')}]` : '';
    const finalNote = catatan ? `${catatan}${logSuffix}` : (logSuffix ? logSuffix.trim() : null);

    if (getIsMySQLConnected()) {
      try {
        const pool = getPool();
        // Pastikan enum mendukung 'ditolak' pada tabel existing
        await pool.query(
          "ALTER TABLE pembayaran MODIFY COLUMN status_bayar ENUM('lunas', 'menunggu_verifikasi', 'belum_bayar', 'ditolak', 'dibatalkan') DEFAULT 'belum_bayar'"
        ).catch(() => {});

        await pool.query(
          `UPDATE pembayaran
           SET status_bayar = ?,
               catatan = COALESCE(?, catatan),
               tanggal_verifikasi = NOW(),
               tanggal_bayar = IF(? = 'lunas' AND tanggal_bayar IS NULL, NOW(), tanggal_bayar)
           WHERE id = ?`,
          [status_bayar, finalNote, status_bayar, id]
        );

        const [rows] = await pool.query(
          `SELECT pb.*, p.nama_lengkap as nama_siswa, p.no_pendaftaran, j.nama_jalur as jalur
           FROM pembayaran pb
           LEFT JOIN pendaftar p ON pb.pendaftar_id = p.id
           LEFT JOIN jalur_pendaftaran j ON p.jalur_id = j.id
           WHERE pb.id = ?`,
          [id]
        );
        if (rows.length > 0) return rows[0];
      } catch (err) {
        console.warn('[keuanganModel.updateStatus] MySQL error, fallback:', err.message);
      }
    }

    const item = fallbackStore.pembayaran.find(p => p.id === Number(id));
    if (!item) return null;
    if (status_bayar) item.status_bayar = status_bayar;
    if (finalNote !== null) item.catatan = finalNote;
    item.tanggal_verifikasi = nowIso;
    if (status_bayar === 'lunas' && !item.tanggal_bayar) {
      item.tanggal_bayar = nowIso;
    }
    return item;
  },

  async getStats() {
    if (getIsMySQLConnected()) {
      try {
        const pool = getPool();
        const [rows] = await pool.query(`
          SELECT
            COALESCE(SUM(CASE WHEN status_bayar = 'lunas' THEN nominal ELSE 0 END), 0) as totalPenerimaan,
            SUM(CASE WHEN status_bayar = 'lunas' THEN 1 ELSE 0 END) as lunasCount,
            SUM(CASE WHEN status_bayar = 'menunggu_verifikasi' THEN 1 ELSE 0 END) as pendingCount,
            SUM(CASE WHEN status_bayar = 'belum_bayar' THEN 1 ELSE 0 END) as belumBayarCount
          FROM pembayaran
        `);
        if (rows[0]) {
          return {
            totalPenerimaan: Number(rows[0].totalPenerimaan || 0),
            lunasCount: Number(rows[0].lunasCount || 0),
            pendingCount: Number(rows[0].pendingCount || 0),
            belumBayarCount: Number(rows[0].belumBayarCount || 0),
          };
        }
      } catch (err) {
        console.warn('[keuanganModel.getStats] MySQL error, fallback:', err.message);
      }
    }

    const list = fallbackStore.pembayaran;
    const totalPenerimaan = list
      .filter(p => p.status_bayar === 'lunas')
      .reduce((sum, p) => sum + Number(p.nominal), 0);
    const lunasCount = list.filter(p => p.status_bayar === 'lunas').length;
    const pendingCount = list.filter(p => p.status_bayar === 'menunggu_verifikasi').length;
    const belumBayarCount = list.filter(p => p.status_bayar === 'belum_bayar').length;

    return {
      totalPenerimaan,
      lunasCount,
      pendingCount,
      belumBayarCount
    };
  },

  async create(data) {
    const list = fallbackStore.pembayaran;
    const newId = list.length > 0 ? Math.max(...list.map(p => p.id)) + 1 : 1;
    const invoice_no = `INV-PPDB-2025-${String(newId).padStart(4, '0')}`;
    const pendaftar = fallbackStore.pendaftar.find(p =>
      p.no_pendaftaran?.toUpperCase() === (data.no_pendaftaran || '').trim().toUpperCase() ||
      p.nama_lengkap.toLowerCase() === (data.nama_siswa || '').trim().toLowerCase()
    );

    const newItem = {
      id: newId,
      invoice_no,
      pendaftar_id: pendaftar ? pendaftar.id : (data.pendaftar_id || newId),
      no_pendaftaran: data.no_pendaftaran || (pendaftar ? pendaftar.no_pendaftaran : `PPDB-2025-${String(newId).padStart(4, '0')}`),
      nama_siswa: data.nama_siswa || (pendaftar ? pendaftar.nama_lengkap : 'Calon Siswa Loket'),
      jalur: pendaftar ? pendaftar.jalur_nama : (data.jalur || 'Jalur Zonasi'),
      jenis_biaya: data.jenis_biaya || 'Formulir Pendaftaran',
      nominal: Number(data.nominal) || 150000,
      metode_pembayaran: data.metode_pembayaran || 'Tunai',
      bank_tujuan: data.bank_tujuan || 'Loket Pendaftaran (Tunai)',
      status_bayar: data.status_bayar || 'lunas',
      tanggal_bayar: new Date().toISOString(),
      tanggal_verifikasi: new Date().toISOString(),
      catatan: data.catatan || 'Pembayaran tunai di loket kasir sekolah.',
      bukti_transfer: null
    };

    if (getIsMySQLConnected()) {
      try {
        const pool = getPool();
        const [insertRes] = await pool.query(`
          INSERT INTO pembayaran (
            invoice_no, pendaftar_id, jenis_biaya, nominal, metode_pembayaran,
            bank_tujuan, status_bayar, tanggal_bayar, tanggal_verifikasi, catatan
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `, [
          newItem.invoice_no, newItem.pendaftar_id, newItem.jenis_biaya, newItem.nominal,
          newItem.metode_pembayaran, newItem.bank_tujuan, newItem.status_bayar,
          newItem.tanggal_bayar, newItem.tanggal_verifikasi, newItem.catatan
        ]);
        newItem.id = insertRes.insertId;
      } catch (err) {
        console.warn('[keuanganModel.create] MySQL insert error, fallback:', err.message);
      }
    }

    fallbackStore.pembayaran.unshift(newItem);
    return newItem;
  }
};
