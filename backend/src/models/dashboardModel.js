import { getPool, getIsMySQLConnected, fallbackStore } from '../config/database.js';

export const dashboardModel = {
  async getStats() {
    if (getIsMySQLConnected()) {
      try {
        const pool = getPool();
        const [cntRows] = await pool.query(`
          SELECT 
            COUNT(*) as totalPendaftar,
            SUM(CASE WHEN status_verifikasi = 'terverifikasi' THEN 1 ELSE 0 END) as terverifikasi,
            SUM(CASE WHEN status_verifikasi = 'menunggu' THEN 1 ELSE 0 END) as menunggu,
            SUM(CASE WHEN status_verifikasi = 'revisi' THEN 1 ELSE 0 END) as revisi,
            SUM(CASE WHEN status_verifikasi = 'ditolak' THEN 1 ELSE 0 END) as ditolak
          FROM pendaftar
        `);

        const [jalurRows] = await pool.query('SELECT * FROM jalur_pendaftaran');
        const totalKuota = jalurRows.reduce((sum, j) => sum + Number(j.kuota || 0), 0);
        const totalTerisi = jalurRows.reduce((sum, j) => sum + Number(j.terisi || 0), 0);
        const persentaseTerisi = totalKuota > 0 ? Math.round((totalTerisi / totalKuota) * 100) : 0;

        const jalurStats = jalurRows.map(j => ({
          id: j.id,
          nama: j.nama_jalur,
          kode: j.kode,
          kuota: Number(j.kuota),
          terisi: Number(j.terisi),
          persentase: j.kuota > 0 ? Math.round((j.terisi / j.kuota) * 100) : 0,
          sisa: Number(j.kuota) - Number(j.terisi)
        }));

        const [recentPendaftar] = await pool.query(`
          SELECT p.*, j.nama_jalur as jalur_nama
          FROM pendaftar p
          LEFT JOIN jalur_pendaftaran j ON p.jalur_id = j.id
          ORDER BY p.id DESC LIMIT 5
        `);

        const [pengaturanRows] = await pool.query('SELECT * FROM pengaturan_sekolah LIMIT 1');

        const chartData = [
          { day: 'Sen', date: '01 Jun', count: 18, terverifikasi: 14 },
          { day: 'Sel', date: '02 Jun', count: 28, terverifikasi: 22 },
          { day: 'Rab', date: '03 Jun', count: 42, terverifikasi: 35 },
          { day: 'Kam', date: '04 Jun', count: 65, terverifikasi: 50 },
          { day: 'Jum', date: '05 Jun', count: 34, terverifikasi: 28 },
          { day: 'Sab', date: '06 Jun', count: 19, terverifikasi: 15 },
          { day: 'Min', date: '07 Jun', count: 24, terverifikasi: 20 }
        ];

        return {
          cards: {
            totalPendaftar: Number(cntRows[0]?.totalPendaftar || 0),
            terverifikasi: Number(cntRows[0]?.terverifikasi || 0),
            menunggu: Number(cntRows[0]?.menunggu || 0),
            ditolak: Number(cntRows[0]?.ditolak || 0),
            revisi: Number(cntRows[0]?.revisi || 0),
            totalKuota,
            totalTerisi,
            persentaseTerisi
          },
          chartData,
          jalurStats,
          recentPendaftar,
          pengaturan: pengaturanRows[0] || fallbackStore.pengaturan
        };
      } catch (err) {
        console.warn('[dashboardModel.getStats] MySQL error, fallback:', err.message);
      }
    }

    const pendaftar = fallbackStore.pendaftar;
    const jalur = fallbackStore.jalur;

    const totalPendaftar = pendaftar.length;
    const terverifikasi = pendaftar.filter(p => p.status_verifikasi === 'terverifikasi').length;
    const menunggu = pendaftar.filter(p => p.status_verifikasi === 'menunggu').length;
    const revisi = pendaftar.filter(p => p.status_verifikasi === 'revisi').length;
    const ditolak = pendaftar.filter(p => p.status_verifikasi === 'ditolak').length;

    const totalKuota = jalur.reduce((sum, j) => sum + j.kuota, 0);
    const totalTerisi = jalur.reduce((sum, j) => sum + j.terisi, 0);
    const persentaseTerisi = totalKuota > 0 ? Math.round((totalTerisi / totalKuota) * 100) : 0;

    // Daily registrations chart data for the past 7 days
    const chartData = [
      { day: 'Sen', date: '01 Jun', count: 18, terverifikasi: 14 },
      { day: 'Sel', date: '02 Jun', count: 28, terverifikasi: 22 },
      { day: 'Rab', date: '03 Jun', count: 42, terverifikasi: 35 },
      { day: 'Kam', date: '04 Jun', count: 65, terverifikasi: 50 },
      { day: 'Jum', date: '05 Jun', count: 34, terverifikasi: 28 },
      { day: 'Sab', date: '06 Jun', count: 19, terverifikasi: 15 },
      { day: 'Min', date: '07 Jun', count: 24, terverifikasi: 20 }
    ];

    // Kuota distribution per jalur
    const jalurStats = jalur.map(j => ({
      id: j.id,
      nama: j.nama_jalur,
      kode: j.kode,
      kuota: j.kuota,
      terisi: j.terisi,
      persentase: Math.round((j.terisi / j.kuota) * 100),
      sisa: j.kuota - j.terisi
    }));

    // Recent 5 pendaftar
    const recentPendaftar = pendaftar.slice(0, 5);

    return {
      cards: {
        totalPendaftar,
        terverifikasi,
        menunggu,
        ditolak,
        revisi,
        totalKuota,
        totalTerisi,
        persentaseTerisi
      },
      chartData,
      jalurStats,
      recentPendaftar,
      pengaturan: fallbackStore.pengaturan
    };
  }
};
