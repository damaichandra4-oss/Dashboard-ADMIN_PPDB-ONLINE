import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Users,
  CheckCircle2,
  Clock,
  PieChart,
  ArrowRight,
  UserPlus,
  FileSpreadsheet,
  Calendar,
  Sparkles,
  TrendingUp,
  Award,
  ChevronRight,
  Eye
} from 'lucide-react';
import StatCard from '../components/common/StatCard';
import StatusBadge from '../components/common/StatusBadge';
import Button from '../components/common/Button';
import { dashboardService } from '../services/dashboardService';
import { useAuth } from '../context/AuthContext';

export default function Dashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const isVerifikator = user?.role === 'verifikator';
  const isKeuangan = user?.role === 'keuangan';
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const res = await dashboardService.getOverview();
      if (res.success && res.data) {
        setData(res.data);
      }
    } catch (err) {
      console.error('Error fetching dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  const cards = data?.cards || {
    totalPendaftar: 0,
    terverifikasi: 0,
    menunggu: 0,
    ditolak: 0,
    totalKuota: 360,
    totalTerisi: 0,
    persentaseTerisi: 0
  };

  const chartData = data?.chartData || [];
  const maxChartCount = Math.max(...chartData.map(d => d.count), 50);

  return (
    <div className="space-y-6">
      {/* Welcome Banner (Figma Neumorphism Style) */}
      <div className="nm-card rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="max-w-xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full nm-inset text-[11px] font-bold text-[#005EA1] mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            <span>TAHUN AJARAN 2025/2026</span>
            <span className="text-[#717782] font-medium">• Gelombang 1 Aktif</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-[#171C21] tracking-tight">
            Selamat Datang kembali, {user?.name || 'Administrator'}! 👋
          </h2>
          <p className="text-[#414751] text-xs sm:text-sm mt-1.5 leading-relaxed">
            {isVerifikator
              ? `Pantau antrean pemberkasan, status verifikasi dokumen calon siswa, dan proses kelulusan. Saat ini terdapat ${cards.menunggu} berkas menunggu peninjauan.`
              : isKeuangan
              ? 'Pantau status transaksi pendaftaran dan verifikasi pembayaran calon peserta didik secara real-time.'
              : `Aktivitas pendaftaran hari ini berjalan lancar. Sebanyak ${cards.menunggu} berkas saat ini berada dalam antrean peninjauan petugas verifikasi.`}
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0 flex-wrap">
          {!isKeuangan && (
            <>
              <Button
                variant="secondary"
                size="md"
                icon={FileSpreadsheet}
                onClick={() => navigate('/pendaftar')}
              >
                Data Siswa
              </Button>
              <Button
                variant="secondary"
                size="md"
                icon={UserPlus}
                onClick={() => navigate(isVerifikator ? '/verifikasi' : '/jalur-kuota')}
                className="text-[#005EA1]"
              >
                {isVerifikator ? 'Mulai Pemberkasan' : 'Pengaturan Kuota'}
              </Button>
            </>
          )}
          {isKeuangan && (
            <Button
              variant="primary"
              size="md"
              icon={FileSpreadsheet}
              onClick={() => navigate('/keuangan')}
            >
              Buka Keuangan
            </Button>
          )}
        </div>
      </div>

      {/* 4 Stat Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Pendaftar"
          value={`${cards.totalPendaftar} Siswa`}
          subtitle="Pendaftar masuk gelombang 1"
          trend="+14.2%"
          trendType="up"
          icon={Users}
          colorScheme="blue"
          onClick={() => navigate('/pendaftar')}
        />
        <StatCard
          title="Berkas Terverifikasi"
          value={`${cards.terverifikasi} Siswa`}
          subtitle="Telah divalidasi tim"
          trend="+8.5%"
          trendType="up"
          icon={CheckCircle2}
          colorScheme="emerald"
          onClick={() => navigate('/verifikasi')}
        />
        <StatCard
          title="Menunggu Verifikasi"
          value={`${cards.menunggu} Berkas`}
          subtitle="Perlu pengecekan dokumen"
          trend="Antrean Aktif"
          trendType="down"
          icon={Clock}
          colorScheme="amber"
          onClick={() => navigate('/verifikasi')}
        />
        <StatCard
          title="Keterisian Kuota"
          value={`${cards.persentaseTerisi}%`}
          subtitle={`${cards.totalTerisi} dari ${cards.totalKuota} kuota`}
          trend="Kapasitas 360"
          trendType="up"
          icon={PieChart}
          colorScheme="indigo"
          onClick={() => navigate(isVerifikator ? '/seleksi' : '/jalur-kuota')}
        />
      </div>

      {/* Charts & Track Breakdown Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left (2 Cols): Daily Registration Bar Chart */}
        <div className="lg:col-span-2 nm-card rounded-3xl p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#717782]">Aktivitas Pendaftaran</p>
              <h3 className="text-base font-bold text-[#171C21]">Tren Masuk 7 Hari Terakhir</h3>
            </div>
            <div className="flex items-center gap-3 text-xs font-medium nm-inset px-3 py-1.5 rounded-full">
              <span className="flex items-center gap-1.5 text-[#171C21]">
                <span className="w-2.5 h-2.5 rounded-full bg-[#005EA1]"></span>
                Total Masuk
              </span>
            </div>
          </div>

          {/* Bar Chart Container with inset pill tracks */}
          <div className="h-60 flex items-end justify-between gap-3 pt-6 pb-2">
            {chartData.map((d, i) => {
              const heightPercent = Math.max(Math.round((d.count / maxChartCount) * 100), 12);
              return (
                <div key={i} className="flex-1 flex flex-col items-center gap-2 group h-full justify-end">
                  <div className="w-full max-w-[44px] h-full nm-inset rounded-full p-1.5 flex items-end justify-center relative">
                    <motion.div
                      initial={{ height: 0 }}
                      animate={{ height: `${heightPercent}%` }}
                      transition={{ duration: 0.5, delay: i * 0.05 }}
                      className="w-full bg-[#005EA1] rounded-full hover:bg-[#004D85] transition-colors relative"
                    >
                      <div className="opacity-0 group-hover:opacity-100 absolute -top-8 left-1/2 -translate-x-1/2 bg-[#171C21] text-white text-[10px] font-semibold py-0.5 px-2 rounded-full pointer-events-none transition-opacity whitespace-nowrap z-10">
                        {d.count} Siswa
                      </div>
                    </motion.div>
                  </div>
                  <div className="text-center">
                    <p className="text-xs font-semibold text-[#171C21]">{d.day}</p>
                    <p className="text-[10px] text-[#717782]">{d.date}</p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-4 pt-3 border-t border-[#CBD5E1]/60 flex items-center justify-between text-xs text-[#414751]">
            <span className="flex items-center gap-1.5 text-[#005EA1] font-semibold">
              <TrendingUp className="w-4 h-4" /> Grafik Tren Pendaftaran Mingguan
            </span>
            <span className="text-[#717782]">Update real-time</span>
          </div>
        </div>

        {/* Right (1 Col): Kuota per Jalur */}
        <div className="nm-card rounded-3xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-5">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-[#717782]">Komposisi Kuota</p>
                <h3 className="text-base font-bold text-[#171C21]">Jalur Pendaftaran</h3>
              </div>
              {user?.role === 'super_admin' && (
                <button
                  onClick={() => navigate('/jalur-kuota')}
                  className="text-xs text-[#005EA1] font-semibold flex items-center gap-0.5 px-2.5 py-1 rounded-full nm-btn-raised"
                >
                  Detail <ChevronRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="space-y-4 my-2">
              {data?.jalurStats?.map((j) => (
                <div key={j.id} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#171C21]">{j.nama}</span>
                    <span className="text-[#414751] font-mono font-semibold">
                      {j.terisi}/{j.kuota} ({j.persentase}%)
                    </span>
                  </div>
                  <div className="w-full nm-inset rounded-full h-2.5 p-0.5 overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${Math.min(j.persentase, 100)}%` }}
                      transition={{ duration: 0.6 }}
                      className={`h-full rounded-full ${
                        j.persentase > 80 ? 'bg-[#005EA1]' : j.persentase > 60 ? 'bg-[#006D40]' : 'bg-[#BF5503]'
                      }`}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="p-3.5 rounded-2xl nm-inset text-xs text-[#171C21] mt-4">
            <div className="flex items-center justify-between">
              <span className="text-[#414751] font-medium">Kapasitas Tersisa</span>
              <span className="font-bold text-[#005EA1]">{Math.max(cards.totalKuota - cards.totalTerisi, 0)} Kuota</span>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Applicants Table */}
      <div className="nm-card rounded-3xl overflow-hidden">
        <div className="p-6 border-b border-[#CBD5E1]/60 flex items-center justify-between gap-3 flex-wrap">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#006D40]">● Pemantauan Berkas Realtime</p>
            <h3 className="text-base font-bold text-[#171C21]">Pendaftar Terbaru Masuk</h3>
          </div>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => navigate('/pendaftar')}
            icon={ArrowRight}
            iconPosition="right"
            className="text-[#005EA1]"
          >
            Lihat Semua Pendaftar
          </Button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="text-[#717782] font-semibold border-b border-[#CBD5E1]/60">
              <tr>
                <th className="py-3 px-6">No. Pendaftaran</th>
                <th className="py-3 px-6">Calon Siswa</th>
                <th className="py-3 px-6">Jalur</th>
                <th className="py-3 px-6">Asal Sekolah</th>
                <th className="py-3 px-6">Nilai Rata-rata</th>
                <th className="py-3 px-6">Status Berkas</th>
                <th className="py-3 px-6 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#CBD5E1]/40">
              {data?.recentPendaftar?.map((p) => (
                <tr key={p.id} className="hover:bg-white/25 transition-colors">
                  <td className="py-3.5 px-6 font-mono font-semibold text-[#414751]">
                    {p.no_pendaftaran}
                  </td>
                  <td className="py-3.5 px-6">
                    <div className="flex items-center gap-3">
                      <img
                        src={p.foto_profil}
                        alt={p.nama_lengkap}
                        className="w-8 h-8 rounded-full object-cover ring-2 ring-white/80"
                      />
                      <div>
                        <p className="font-semibold text-[#171C21] text-xs">{p.nama_lengkap}</p>
                        <p className="text-[11px] text-[#717782] font-mono">NISN: {p.nisn}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3.5 px-6">
                    <span className="px-3 py-1 rounded-full text-[11px] font-semibold nm-inset text-[#005EA1]">
                      {p.jalur_nama}
                    </span>
                  </td>
                  <td className="py-3.5 px-6 text-[#414751]">{p.asal_sekolah}</td>
                  <td className="py-3.5 px-6 font-bold text-[#171C21]">{p.nilai_rata_rata}</td>
                  <td className="py-3.5 px-6">
                    <StatusBadge status={p.status_verifikasi} />
                  </td>
                  <td className="py-3.5 px-6 text-right">
                    <button
                      onClick={() => navigate(`/pendaftar/${p.id}`)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full nm-btn-raised text-[#005EA1] font-semibold text-xs"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Periksa</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
