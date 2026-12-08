import { getPool, getIsMySQLConnected, fallbackStore } from '../config/database.js';

export function deriveStudentStatus(berkas = [], currentStatus = 'menunggu') {
  if (currentStatus === 'ditolak') return 'ditolak';
  if (!Array.isArray(berkas) || berkas.length === 0) return 'menunggu';
  const statuses = berkas.map((b) => b.status || b.status_dokumen || 'menunggu');
  if (statuses.some((s) => s === 'perlu_revisi' || s === 'tidak_valid')) return 'revisi';
  if (statuses.every((s) => s === 'valid')) return 'terverifikasi';
  return 'menunggu';
}

export const pendaftarModel = {
  async getAll({ search = '', jalur = '', status = '', kelulusan = '', page = 1, limit = 50 }) {
    if (getIsMySQLConnected()) {
      try {
        const pool = getPool();
        let query = `
          SELECT p.*, j.nama_jalur as jalur_nama,
            COALESCE(
              (SELECT pb.status_bayar FROM pembayaran pb WHERE pb.pendaftar_id = p.id ORDER BY pb.id DESC LIMIT 1),
              'belum_bayar'
            ) as status_pembayaran
          FROM pendaftar p
          LEFT JOIN jalur_pendaftaran j ON p.jalur_id = j.id
          WHERE 1=1
        `;
        const params = [];

        if (search) {
          query += ` AND (p.nama_lengkap LIKE ? OR p.nisn LIKE ? OR p.no_pendaftaran LIKE ? OR p.asal_sekolah LIKE ?)`;
          const s = `%${search}%`;
          params.push(s, s, s, s);
        }
        if (jalur && jalur !== 'Semua') {
          query += ` AND (j.nama_jalur = ? OR j.kode = ?)`;
          params.push(jalur, jalur);
        }
        if (status && status !== 'Semua') {
          query += ` AND p.status_verifikasi = ?`;
          params.push(status);
        }
        if (kelulusan && kelulusan !== 'Semua') {
          query += ` AND p.status_kelulusan = ?`;
          params.push(kelulusan);
        }

        query += ` ORDER BY p.id ASC`;
        const [rows] = await pool.query(query, params);
        return rows;
      } catch (err) {
        console.warn('[pendaftarModel.getAll] MySQL error, fallback:', err.message);
      }
    }

    // In-memory filter
    let list = [...fallbackStore.pendaftar];
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(p =>
        p.nama_lengkap.toLowerCase().includes(q) ||
        p.nisn.toLowerCase().includes(q) ||
        p.no_pendaftaran.toLowerCase().includes(q) ||
        p.asal_sekolah.toLowerCase().includes(q)
      );
    }
    if (jalur && jalur !== 'Semua') {
      list = list.filter(p => p.jalur_nama === jalur || String(p.jalur_id) === String(jalur));
    }
    if (status && status !== 'Semua') {
      list = list.filter(p => p.status_verifikasi.toLowerCase() === status.toLowerCase());
    }
    if (kelulusan && kelulusan !== 'Semua') {
      list = list.filter(p => p.status_kelulusan.toLowerCase() === kelulusan.toLowerCase());
    }
    return list.map(p => {
      const latestPay = [...fallbackStore.pembayaran]
        .reverse()
        .find(pb => pb.pendaftar_id === p.id || pb.no_pendaftaran === p.no_pendaftaran);
      return {
        ...p,
        status_pembayaran: latestPay?.status_bayar || p.status_pembayaran || 'belum_bayar'
      };
    });
  },

  async getById(id) {
    if (getIsMySQLConnected()) {
      try {
        const pool = getPool();
        const [rows] = await pool.query(`
          SELECT p.*, j.nama_jalur as jalur_nama,
            COALESCE(
              (SELECT pb.status_bayar FROM pembayaran pb WHERE pb.pendaftar_id = p.id ORDER BY pb.id DESC LIMIT 1),
              'belum_bayar'
            ) as status_pembayaran
          FROM pendaftar p
          LEFT JOIN jalur_pendaftaran j ON p.jalur_id = j.id
          WHERE p.id = ?
        `, [id]);
        if (rows.length > 0) {
          const item = rows[0];
          const [otRows] = await pool.query('SELECT * FROM orang_tua WHERE pendaftar_id = ?', [id]);
          const [berkasRows] = await pool.query(
            `SELECT id, pendaftar_id, jenis_dokumen as jenis, nama_dokumen as nama,
                    file_path as file_url, file_size_kb, status_dokumen as status, catatan, created_at
             FROM berkas_dokumen WHERE pendaftar_id = ?`,
            [id]
          );
          const [payRows] = await pool.query('SELECT * FROM pembayaran WHERE pendaftar_id = ? ORDER BY id DESC', [id]);
          item.orang_tua = otRows[0] || {};
          item.berkas = berkasRows || [];
          item.pembayaran = payRows || [];
          item.status_verifikasi = deriveStudentStatus(item.berkas, item.status_verifikasi);
          return item;
        }
      } catch (err) {
        console.warn('[pendaftarModel.getById] MySQL error, fallback:', err.message);
      }
    }

    const found = fallbackStore.pendaftar.find(p => p.id === Number(id));
    if (!found) return null;
    const payList = fallbackStore.pembayaran.filter(
      pb => pb.pendaftar_id === found.id || pb.no_pendaftaran === found.no_pendaftaran
    );
    return {
      ...found,
      status_pembayaran: payList[0]?.status_bayar || found.status_pembayaran || 'belum_bayar',
      pembayaran: payList
    };
  },

  async create(data) {
    const parseNum = (val, defaultVal = 0) => {
      if (typeof val === 'number') return isNaN(val) ? defaultVal : val;
      if (!val) return defaultVal;
      const parsed = parseFloat(String(val).replace(',', '.').trim());
      return isNaN(parsed) ? defaultVal : parsed;
    };

    const jalurId = parseInt(data.jalur_id, 10) || 1;
    const nilaiRata = parseNum(data.nilai_rata_rata, 85.00);
    const skorAkhir = parseNum(data.skor_akhir, nilaiRata);
    const jarakSekolah = parseNum(data.jarak_sekolah_m, 850);
    const gender = (data.jenis_kelamin === 'P' || String(data.jenis_kelamin).toLowerCase().startsWith('p')) ? 'P' : 'L';

    if (getIsMySQLConnected()) {
      try {
        const pool = getPool();
        const [cntRows] = await pool.query('SELECT COUNT(*) as cnt FROM pendaftar');
        const nextNum = (cntRows[0]?.cnt || 0) + 1;
        const no_pendaftaran = `PPDB-2025-${String(nextNum).padStart(4, '0')}`;
        const nisn = data.nisn || `0087${Math.floor(100000 + Math.random() * 900000)}`;
        const nik = data.nik || `327301${Math.floor(1000000000 + Math.random() * 9000000000)}`;

        const [insertRes] = await pool.query(`
          INSERT INTO pendaftar (
            no_pendaftaran, nisn, nik, nama_lengkap, jenis_kelamin, tempat_lahir, tanggal_lahir, agama,
            alamat, rt_rw, kelurahan, kecamatan, kota_kab, provinsi, jarak_sekolah_m, asal_sekolah,
            jalur_id, nilai_rata_rata, skor_akhir, foto_profil, status_verifikasi, status_kelulusan,
            catatan_verifikasi
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `, [
          no_pendaftaran, nisn, nik, data.nama_lengkap, gender,
          data.tempat_lahir || 'Bandung', data.tanggal_lahir || '2009-01-01', data.agama || 'Islam',
          data.alamat || '-', data.rt_rw || '01/01', data.kelurahan || 'Coblong', data.kecamatan || 'Coblong',
          data.kota_kab || 'Kota Bandung', data.provinsi || 'Jawa Barat', jarakSekolah, data.asal_sekolah,
          jalurId, nilaiRata, skorAkhir,
          data.foto_profil || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
          'menunggu', 'proses', 'Pendaftar baru, menunggu verifikasi berkas.'
        ]);

        const pendaftarId = insertRes.insertId;

        // Insert relasi data orang tua
        await pool.query(`
          INSERT INTO orang_tua (pendaftar_id, nama_ayah, pekerjaan_ayah, penghasilan_ayah, no_hp_ayah, nama_ibu, pekerjaan_ibu, penghasilan_ibu, no_hp_ibu)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        `, [
          pendaftarId,
          data.nama_ayah || 'Orang Tua Murid', data.pekerjaan_ayah || 'Wiraswasta',
          data.penghasilan_ayah || 'Rp 3.000.000 - Rp 5.000.000', data.no_hp_ayah || '081234567890',
          data.nama_ibu || 'Ibu Murid', data.pekerjaan_ibu || 'Ibu Rumah Tangga',
          'Tidak Berpenghasilan', data.no_hp_ibu || '081234567891'
        ]);

        // Insert entri berkas default
        const defaultDocs = [
          ['kartu_keluarga', 'Kartu Keluarga (KK)', 'https://images.unsplash.com/photo-1568667256549-094345857637?w=800&auto=format&fit=crop&q=80'],
          ['akta_kelahiran', 'Akta Kelahiran', 'https://images.unsplash.com/photo-1568667256549-094345857637?w=800&auto=format&fit=crop&q=80'],
          ['rapor', 'Rapor Semester 1-5', 'https://images.unsplash.com/photo-1568667256549-094345857637?w=800&auto=format&fit=crop&q=80']
        ];
        for (const [jenis, nama, url] of defaultDocs) {
          await pool.query(`
            INSERT INTO berkas_dokumen (pendaftar_id, jenis_dokumen, nama_dokumen, file_path, status_dokumen, catatan)
            VALUES (?, ?, ?, ?, 'menunggu', 'Belum diverifikasi')
          `, [pendaftarId, jenis, nama, url]);
        }

        const fullItem = await this.getById(pendaftarId);
        if (fullItem) {
          fallbackStore.pendaftar.unshift(fullItem);
          return fullItem;
        }
      } catch (err) {
        console.warn('[pendaftarModel.create] MySQL insert error, falling back:', err.message);
      }
    }

    // In-memory fallback create
    const newId = fallbackStore.pendaftar.length > 0 ? Math.max(...fallbackStore.pendaftar.map(p => p.id)) + 1 : 1;
    const no_pendaftaran = `PPDB-2025-${String(newId).padStart(4, '0')}`;
    const jalurObj = fallbackStore.jalur.find(j => j.id === jalurId) || { nama_jalur: 'Jalur Zonasi' };

    const newItem = {
      id: newId,
      no_pendaftaran,
      nisn: data.nisn || `0087${Math.floor(100000 + Math.random() * 900000)}`,
      nik: data.nik || `327301${Math.floor(1000000000 + Math.random() * 9000000000)}`,
      nama_lengkap: data.nama_lengkap,
      jenis_kelamin: gender,
      tempat_lahir: data.tempat_lahir || 'Bandung',
      tanggal_lahir: data.tanggal_lahir || '2009-01-01',
      agama: data.agama || 'Islam',
      alamat: data.alamat || '',
      rt_rw: data.rt_rw || '01/01',
      kelurahan: data.kelurahan || 'Coblong',
      kecamatan: data.kecamatan || 'Coblong',
      kota_kab: data.kota_kab || 'Kota Bandung',
      provinsi: data.provinsi || 'Jawa Barat',
      jarak_sekolah_m: jarakSekolah,
      asal_sekolah: data.asal_sekolah,
      jalur_id: jalurId,
      jalur_nama: jalurObj.nama_jalur,
      nilai_rata_rata: nilaiRata,
      skor_akhir: skorAkhir,
      peringkat: fallbackStore.pendaftar.length + 1,
      foto_profil: data.foto_profil || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
      status_verifikasi: 'menunggu',
      status_kelulusan: 'proses',
      catatan_verifikasi: 'Pendaftar baru, menunggu verifikasi berkas.',
      tanggal_daftar: new Date().toISOString(),
      orang_tua: data.orang_tua || {
        nama_ayah: data.nama_ayah || 'Orang Tua Murid',
        pekerjaan_ayah: data.pekerjaan_ayah || 'Wiraswasta',
        penghasilan_ayah: data.penghasilan_ayah || 'Rp 3.000.000 - Rp 5.000.000',
        no_hp_ayah: data.no_hp_ayah || '081234567890',
        nama_ibu: data.nama_ibu || 'Ibu Murid',
        pekerjaan_ibu: data.pekerjaan_ibu || 'Ibu Rumah Tangga',
        penghasilan_ibu: 'Tidak Berpenghasilan',
        no_hp_ibu: data.no_hp_ibu || '081234567891'
      },
      berkas: [
        { id: newId * 100 + 1, jenis: 'kartu_keluarga', nama: 'Kartu Keluarga (KK)', status: 'menunggu', catatan: 'Belum diverifikasi', file_url: 'https://images.unsplash.com/photo-1568667256549-094345857637?w=800&auto=format&fit=crop&q=80' },
        { id: newId * 100 + 2, jenis: 'akta_kelahiran', nama: 'Akta Kelahiran', status: 'menunggu', catatan: 'Belum diverifikasi', file_url: 'https://images.unsplash.com/photo-1568667256549-094345857637?w=800&auto=format&fit=crop&q=80' },
        { id: newId * 100 + 3, jenis: 'rapor', nama: 'Rapor Semester 1-5', status: 'menunggu', catatan: 'Belum diverifikasi', file_url: 'https://images.unsplash.com/photo-1568667256549-094345857637?w=800&auto=format&fit=crop&q=80' }
      ]
    };

    fallbackStore.pendaftar.unshift(newItem);
    return newItem;
  },

  async update(id, data) {
    if (getIsMySQLConnected()) {
      try {
        const pool = getPool();
        const allowed = ['nama_lengkap', 'asal_sekolah', 'jalur_id', 'nilai_rata_rata', 'skor_akhir', 'alamat'];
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
          await pool.query(`UPDATE pendaftar SET ${fields.join(', ')} WHERE id = ?`, params);
        }
      } catch (err) {
        console.warn('[pendaftarModel.update] MySQL error, fallback:', err.message);
      }
    }

    const index = fallbackStore.pendaftar.findIndex(p => p.id === Number(id));
    if (index === -1) return null;
    fallbackStore.pendaftar[index] = {
      ...fallbackStore.pendaftar[index],
      ...data
    };
    return fallbackStore.pendaftar[index];
  },

  async updateStatus(id, { status_verifikasi, catatan_verifikasi, status_kelulusan, berkas }) {
    if (getIsMySQLConnected()) {
      try {
        const pool = getPool();
        const fields = [];
        const params = [];
        if (status_verifikasi) {
          fields.push('status_verifikasi = ?');
          params.push(status_verifikasi);
        }
        if (catatan_verifikasi !== undefined) {
          fields.push('catatan_verifikasi = ?');
          params.push(catatan_verifikasi);
        }
        if (status_kelulusan) {
          fields.push('status_kelulusan = ?');
          params.push(status_kelulusan);
        }
        if (fields.length > 0) {
          params.push(id);
          await pool.query(`UPDATE pendaftar SET ${fields.join(', ')} WHERE id = ?`, params);
        }

        // If berkas array is provided, update documents in MySQL
        if (Array.isArray(berkas)) {
          for (const b of berkas) {
            if (b.id && b.status) {
              const docNote = b.status === 'menunggu' ? '' : (b.catatan || '');
              await pool.query('UPDATE berkas_dokumen SET status_dokumen = ?, catatan = ? WHERE id = ? AND pendaftar_id = ?', [
                b.status, docNote, b.id, id
              ]);
            }
          }
        }
      } catch (err) {
        console.warn('[pendaftarModel.updateStatus] MySQL error, fallback:', err.message);
      }
    }

    const item = fallbackStore.pendaftar.find(p => p.id === Number(id));
    if (!item) return null;

    if (status_verifikasi) item.status_verifikasi = status_verifikasi;
    if (catatan_verifikasi !== undefined) item.catatan_verifikasi = catatan_verifikasi;
    if (status_kelulusan) item.status_kelulusan = status_kelulusan;

    if (Array.isArray(berkas) && Array.isArray(item.berkas)) {
      for (const b of berkas) {
        const doc = item.berkas.find(d => d.id === b.id || d.jenis === b.jenis);
        if (doc) {
          if (b.status) doc.status = b.status;
          if (b.catatan !== undefined) doc.catatan = b.catatan;
        }
      }
    }

    return item;
  },

  async updateBerkas(pendaftarId, berkasId, { status, status_dokumen, catatan, file_path, file_url }) {
    const newStatus = status || status_dokumen;
    const newFile = file_url || file_path;

    if (getIsMySQLConnected()) {
      try {
        const pool = getPool();
        const fields = [];
        const params = [];
        if (newStatus) {
          fields.push('status_dokumen = ?');
          params.push(newStatus);
        }
        if (catatan !== undefined) {
          fields.push('catatan = ?');
          params.push(catatan);
        }
        if (newFile) {
          fields.push('file_path = ?');
          params.push(newFile);
        }
        if (fields.length > 0) {
          params.push(berkasId, berkasId, pendaftarId);
          await pool.query(
            `UPDATE berkas_dokumen SET ${fields.join(', ')} WHERE (id = ? OR jenis_dokumen = ?) AND pendaftar_id = ?`,
            params
          );
        }
      } catch (err) {
        console.warn('[pendaftarModel.updateBerkas] MySQL error, fallback:', err.message);
      }
    }

    const item = fallbackStore.pendaftar.find(p => p.id === Number(pendaftarId));
    if (!item || !Array.isArray(item.berkas)) return null;

    const doc = item.berkas.find(d => d.id === Number(berkasId) || d.jenis === berkasId);
    if (doc) {
      if (newStatus) doc.status = newStatus;
      if (catatan !== undefined) doc.catatan = catatan;
      if (newFile) doc.file_url = newFile;
      return doc;
    }
    return null;
  },

  async publishSeleksi({ autoRank = true } = {}) {
    // 1. Group applicants by jalur
    const jalurMap = {};
    for (const j of fallbackStore.jalur) {
      jalurMap[j.id] = { ...j, applicants: [] };
    }

    for (const p of fallbackStore.pendaftar) {
      const jId = p.jalur_id || 1;
      if (!jalurMap[jId]) {
        jalurMap[jId] = { kuota: 100, applicants: [] };
      }
      jalurMap[jId].applicants.push(p);
    }

    let lolosCount = 0;
    let cadanganCount = 0;
    let tidakLolosCount = 0;

    // 2. Rank each jalur
    for (const jId of Object.keys(jalurMap)) {
      const group = jalurMap[jId];
      const kuota = Number(group.kuota) || 100;
      const cadanganKuota = Math.max(2, Math.round(kuota * 0.1));

      // Sort by skor_akhir descending, then by nilai_rata_rata descending
      group.applicants.sort((a, b) => {
        const skorA = Number(a.skor_akhir) || Number(a.nilai_rata_rata) || 0;
        const skorB = Number(b.skor_akhir) || Number(b.nilai_rata_rata) || 0;
        return skorB - skorA;
      });

      group.applicants.forEach((student, idx) => {
        const rank = idx + 1;
        student.peringkat = rank;

        if (student.status_verifikasi === 'ditolak') {
          student.status_kelulusan = 'tidak_lolos';
          tidakLolosCount++;
        } else if (rank <= kuota) {
          student.status_kelulusan = 'lolos';
          lolosCount++;
        } else if (rank <= kuota + cadanganKuota) {
          student.status_kelulusan = 'cadangan';
          cadanganCount++;
        } else {
          student.status_kelulusan = 'tidak_lolos';
          tidakLolosCount++;
        }

        // Sync to MySQL if connected
        if (getIsMySQLConnected()) {
          try {
            const pool = getPool();
            pool.query('UPDATE pendaftar SET peringkat = ?, status_kelulusan = ? WHERE id = ?', [
              student.peringkat, student.status_kelulusan, student.id
            ]).catch(() => {});
          } catch (e) {
            // ignore
          }
        }
      });
    }

    return {
      published_at: new Date().toISOString(),
      total: fallbackStore.pendaftar.length,
      lolosCount,
      cadanganCount,
      tidakLolosCount
    };
  },

  async delete(id) {
    if (getIsMySQLConnected()) {
      try {
        const pool = getPool();
        await pool.query('DELETE FROM pendaftar WHERE id = ?', [id]);
      } catch (err) {
        console.warn('[pendaftarModel.delete] MySQL error, fallback:', err.message);
      }
    }

    const idx = fallbackStore.pendaftar.findIndex(p => p.id === Number(id));
    if (idx === -1) return false;
    fallbackStore.pendaftar.splice(idx, 1);
    return true;
  }
};
