import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  GraduationCap,
  CheckCircle2,
  Clock,
  XCircle,
  Award,
  Download,
  Share2,
  Eye,
  Filter,
  Search,
  Check,
  TrendingUp,
  Sparkles
} from 'lucide-react';
import StatCard from '../components/common/StatCard';
import StatusBadge from '../components/common/StatusBadge';
import Button from '../components/common/Button';
import { pendaftarService } from '../services/pendaftarService';

export default function SeleksiKelulusan() {
  const navigate = useNavigate();
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedJalur, setSelectedJalur] = useState('Semua');
  const [selectedKelulusan, setSelectedKelulusan] = useState('Semua');
  const [search, setSearch] = useState('');
  const [isPublishing, setIsPublishing] = useState(false);

  useEffect(() => {
    fetchSeleksi();
  }, [selectedJalur, selectedKelulusan, search]);

  const fetchSeleksi = async () => {
    setLoading(true);
    try {
      const res = await pendaftarService.getAll({
        jalur: selectedJalur,
        kelulusan: selectedKelulusan,
        search
      });
      if (res.success && res.data) {
        // Sort by skor_akhir descending
        const sorted = [...res.data].sort((a, b) => Number(b.skor_akhir) - Number(a.skor_akhir));
        // Assign ranks
        const ranked = sorted.map((item, idx) => ({
          ...item,
          peringkat: idx + 1
        }));
        setList(ranked);
      }
    } catch (err) {
      console.error('Error fetching seleksi:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateKelulusan = async (id, status_kelulusan) => {
    try {
      await pendaftarService.updateStatus(id, { status_kelulusan });
      fetchSeleksi();
    } catch (err) {
      alert('Gagal update status kelulusan: ' + err.message);
    }
  };

  const handlePublishResults = async () => {
    if (!window.confirm('Yakin ingin mempublikasikan hasil kelulusan seleksi PPDB? Status kelulusan seluruh peserta akan diperingkat dan ditetapkan sesuai kuota jalur.')) return;
    setIsPublishing(true);
    try {
      const res = await pendaftarService.publishSeleksi();
      alert(res.message || 'Hasil seleksi kelulusan berhasil dipublikasikan serentak!');
      fetchSeleksi();
    } catch (err) {
      alert('Gagal mempublikasikan: ' + err.message);
    } finally {
      setIsPublishing(false);
    }
  };

  const handleExportCSV = async () => {
    try {
      await pendaftarService.exportExcel({
        search,
        jalur: selectedJalur,
        kelulusan: selectedKelulusan,
        mode: 'seleksi',
      });
    } catch (err) {
      alert('Gagal export Excel: ' + err.message);
    }
  };

  // Metrics
  const totalPeserta = list.length;
  const lolosCount = list.filter(p => p.status_kelulusan === 'lolos').length;
  const cadanganCount = list.filter(p => p.status_kelulusan === 'cadangan').length;
  const tidakLolosCount = list.filter(p => p.status_kelulusan === 'tidak_lolos').length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Hasil Seleksi & Kelulusan PPDB
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Sistem perankingan otomatis berbasis skor kumulatif nilai rapor, zonasi, dan prestasi akademik.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Button
            variant="secondary"
            size="md"
            icon={Download}
            onClick={handleExportCSV}
          >
            Export Rekap
          </Button>

          <Button
            variant="success"
            size="md"
            icon={Share2}
            loading={isPublishing}
            onClick={handlePublishResults}
          >
            Publikasikan Kelulusan
          </Button>
        </div>
      </div>

      {/* 4 Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Peserta Seleksi"
          value={totalPeserta}
          subtitle="Calon siswa dirangking"
          icon={GraduationCap}
          colorScheme="blue"
        />
        <StatCard
          title="Lolos Seleksi Utama"
          value={lolosCount}
          subtitle="Memenuhi daya tampung"
          icon={CheckCircle2}
          colorScheme="emerald"
        />
        <StatCard
          title="Daftar Cadangan"
          value={cadanganCount}
          subtitle="Menunggu kuota kosong"
          icon={Clock}
          colorScheme="amber"
        />
        <StatCard
          title="Tidak Lolos"
          value={tidakLolosCount}
          subtitle="Di luar batas kuota / gugur"
          icon={XCircle}
          colorScheme="rose"
        />
      </div>

      {/* Filter Toolbar */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-sm grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
        <div className="md:col-span-6 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            placeholder="Cari berdasarkan nama calon siswa atau NISN..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 focus:bg-white"
          />
        </div>

        <div className="md:col-span-3">
          <select
            value={selectedJalur}
            onChange={(e) => setSelectedJalur(e.target.value)}
            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
          >
            <option value="Semua">Semua Jalur</option>
            <option value="Jalur Zonasi">Jalur Zonasi</option>
            <option value="Jalur Prestasi">Jalur Prestasi</option>
            <option value="Jalur Afirmasi">Jalur Afirmasi</option>
            <option value="Jalur Perpindahan Tugas Orang Tua">Jalur Mutasi</option>
          </select>
        </div>

        <div className="md:col-span-3">
          <select
            value={selectedKelulusan}
            onChange={(e) => setSelectedKelulusan(e.target.value)}
            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
          >
            <option value="Semua">Status Kelulusan</option>
            <option value="lolos">Lolos Seleksi</option>
            <option value="cadangan">Cadangan</option>
            <option value="tidak_lolos">Tidak Lolos</option>
            <option value="proses">Dalam Proses</option>
          </select>
        </div>
      </div>

      {/* Ranking & Results Table (Figma Screen 8) */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50/80 text-slate-500 font-semibold border-b border-slate-100">
              <tr>
                <th className="py-3 px-4 w-16 text-center">Rank</th>
                <th className="py-3 px-4">No. Pendaftaran</th>
                <th className="py-3 px-4">Calon Peserta Didik</th>
                <th className="py-3 px-4">Jalur</th>
                <th className="py-3 px-4 text-center">Nilai Rapor</th>
                <th className="py-3 px-4 text-center">Jarak Domisili</th>
                <th className="py-3 px-4 text-center">Skor Akhir</th>
                <th className="py-3 px-4">Status Hasil</th>
                <th className="py-3 px-4 text-right">Ubah Penetapan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-slate-400">
                    Mengkalkulasi perankingan kelulusan...
                  </td>
                </tr>
              ) : list.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-slate-400">
                    Tidak ada pendaftar dalam filter seleksi ini.
                  </td>
                </tr>
              ) : (
                list.map((p) => {
                  const isTopThree = p.peringkat <= 3;
                  return (
                    <tr key={p.id} className="hover:bg-slate-50/70 transition-colors">
                      {/* Rank badge */}
                      <td className="py-3.5 px-4 text-center">
                        <span
                          className={`inline-flex items-center justify-center w-7 h-7 rounded-full font-bold text-xs font-mono ${
                            p.peringkat === 1
                              ? 'bg-amber-100 text-amber-800 ring-2 ring-amber-300'
                              : p.peringkat === 2
                              ? 'bg-slate-200 text-slate-800 ring-2 ring-slate-300'
                              : p.peringkat === 3
                              ? 'bg-orange-100 text-orange-800 ring-2 ring-orange-300'
                              : 'bg-slate-50 text-slate-600'
                          }`}
                        >
                          #{p.peringkat}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 font-mono font-medium text-slate-700">
                        {p.no_pendaftaran}
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={p.foto_profil}
                            alt={p.nama_lengkap}
                            className="w-8 h-8 rounded-full object-cover ring-1 ring-slate-200 shrink-0"
                          />
                          <div className="min-w-0">
                            <p className="font-semibold text-slate-900 text-xs truncate max-w-[170px]">
                              {p.nama_lengkap}
                            </p>
                            <p className="text-[11px] text-slate-400 font-mono">NISN: {p.nisn}</p>
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-blue-50 text-blue-700 border border-blue-100 whitespace-nowrap">
                          {p.jalur_nama}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 text-center font-semibold font-mono text-slate-700">
                        {p.nilai_rata_rata}
                      </td>

                      <td className="py-3.5 px-4 text-center text-slate-600 font-mono">
                        {p.jarak_sekolah_m} m
                      </td>

                      <td className="py-3.5 px-4 text-center">
                        <span className="font-bold text-blue-600 font-mono text-sm">
                          {p.skor_akhir}
                        </span>
                      </td>

                      <td className="py-3.5 px-4">
                        <StatusBadge status={p.status_kelulusan} />
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <select
                            value={p.status_kelulusan}
                            onChange={(e) => handleUpdateKelulusan(p.id, e.target.value)}
                            className="px-2 py-1 bg-slate-50 border border-slate-200 rounded-lg text-[11px] font-medium text-slate-700 focus:outline-none focus:ring-1 focus:ring-blue-500"
                          >
                            <option value="lolos">Lolos</option>
                            <option value="cadangan">Cadangan</option>
                            <option value="tidak_lolos">Tidak Lolos</option>
                            <option value="proses">Proses</option>
                          </select>

                          <button
                            onClick={() => navigate(`/pendaftar/${p.id}`)}
                            title="Detail Pendaftar"
                            className="p-1 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-500"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
