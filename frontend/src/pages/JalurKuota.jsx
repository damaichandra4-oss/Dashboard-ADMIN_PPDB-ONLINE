import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  GitFork,
  CheckCircle2,
  Calendar,
  Users,
  Settings2,
  PieChart,
  Plus,
  ArrowUpRight,
  ShieldCheck,
  Award
} from 'lucide-react';
import StatusBadge from '../components/common/StatusBadge';
import Button from '../components/common/Button';
import Modal from '../components/common/Modal';
import { jalurService } from '../services/jalurService';

export default function JalurKuota() {
  const navigate = useNavigate();
  const [jalurList, setJalurList] = useState([]);
  const [loading, setLoading] = useState(true);

  // Edit Modal State
  const [editingJalur, setEditingJalur] = useState(null);
  const [editFormData, setEditFormData] = useState({
    kuota: 0,
    persentase: 0,
    tanggal_buka: '',
    tanggal_tutup: '',
    syarat_khusus: '',
    status: 'aktif'
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchJalur();
  }, []);

  const fetchJalur = async () => {
    setLoading(true);
    try {
      const res = await jalurService.getAll();
      if (res.success && res.data) {
        setJalurList(res.data);
      }
    } catch (err) {
      console.error('Error fetching jalur:', err);
    } finally {
      setLoading(false);
    }
  };

  const openEditModal = (jalur) => {
    setEditingJalur(jalur);
    setEditFormData({
      kuota: jalur.kuota,
      persentase: jalur.persentase,
      tanggal_buka: jalur.tanggal_buka,
      tanggal_tutup: jalur.tanggal_tutup,
      syarat_khusus: jalur.syarat_khusus,
      status: jalur.status
    });
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editingJalur) return;
    setSaving(true);
    try {
      await jalurService.update(editingJalur.id, editFormData);
      setEditingJalur(null);
      fetchJalur();
    } catch (err) {
      alert('Gagal menyimpan: ' + err.message);
    } finally {
      setSaving(false);
    }
  };

  // Metrics
  const totalKuota = jalurList.reduce((sum, j) => sum + Number(j.kuota), 0);
  const totalTerisi = jalurList.reduce((sum, j) => sum + Number(j.terisi), 0);
  const sisaTotal = totalKuota - totalTerisi;
  const persentaseTotal = totalKuota > 0 ? Math.round((totalTerisi / totalKuota) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Jalur Pendaftaran & Kuota PPDB
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Konfigurasi kuota daya tampung, jadwal seleksi, dan kriteria persyaratan tiap jalur penerimaan.
          </p>
        </div>

        <Button
          variant="primary"
          size="md"
          icon={Plus}
          onClick={() => alert('Fitur penambahan jalur baru dapat disesuaikan pada regulasi Permendikbud PPDB.')}
        >
          Tambah Jalur Baru
        </Button>
      </div>

      {/* Top Summary Banner Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="nm-card rounded-2xl p-5">
          <p className="text-[11px] font-bold text-[#717782] uppercase tracking-wider">Total Daya Tampung</p>
          <h3 className="text-2xl font-bold text-[#171C21] mt-1 font-mono">{totalKuota} Siswa</h3>
          <p className="text-xs text-[#414751] mt-1">Kapasitas rombel sekolah</p>
        </div>

        <div className="nm-card rounded-2xl p-5">
          <p className="text-[11px] font-bold text-[#717782] uppercase tracking-wider">Total Kuota Terisi</p>
          <h3 className="text-2xl font-bold text-[#005EA1] mt-1 font-mono">{totalTerisi} Siswa</h3>
          <p className="text-xs text-[#006D40] font-semibold mt-1">Keterisian {persentaseTotal}%</p>
        </div>

        <div className="nm-card rounded-2xl p-5">
          <p className="text-[11px] font-bold text-[#717782] uppercase tracking-wider">Sisa Kursi Tersedia</p>
          <h3 className="text-2xl font-bold text-[#006D40] mt-1 font-mono">{sisaTotal} Kursi</h3>
          <p className="text-xs text-[#414751] mt-1">Dapat diisi peserta baru</p>
        </div>

        <div className="nm-card rounded-2xl p-5">
          <p className="text-[11px] font-bold text-[#717782] uppercase tracking-wider">Jalur Resmi Aktif</p>
          <h3 className="text-2xl font-bold text-[#171C21] mt-1 font-mono">{jalurList.length} Jalur</h3>
          <p className="text-xs text-[#005EA1] font-semibold mt-1">Permendikbud Terkini</p>
        </div>
      </div>

      {/* 4 Track Cards (2x2 Grid) - Figma Screen 5 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {jalurList.map((jalur) => {
          const percent = jalur.kuota > 0 ? Math.round((jalur.terisi / jalur.kuota) * 100) : 0;
          const sisa = jalur.kuota - jalur.terisi;

          return (
            <motion.div
              key={jalur.id}
              whileHover={{ y: -2, transition: { duration: 0.15 } }}
              className="nm-card rounded-3xl p-6 flex flex-col justify-between space-y-6"
            >
              <div>
                {/* Track Header */}
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-lg font-bold text-[#171C21]">{jalur.nama_jalur}</h3>
                      <StatusBadge status={jalur.status} />
                    </div>
                    <p className="text-xs text-[#717782] mt-0.5 font-mono">Kode: {jalur.kode}</p>
                  </div>

                  <span className="px-3 py-1 nm-inset text-[#005EA1] font-bold rounded-full text-xs">
                    Alokasi {jalur.persentase}%
                  </span>
                </div>

                <p className="text-xs text-[#414751] mt-3 leading-relaxed">
                  {jalur.deskripsi}
                </p>

                {/* Progress Ring and Numbers */}
                <div className="mt-6 p-4 rounded-2xl nm-inset flex items-center justify-between gap-4">
                  {/* Left numbers */}
                  <div className="space-y-1">
                    <div className="text-xs text-[#717782]">Kuota Terisi:</div>
                    <div className="text-xl font-bold text-[#171C21] font-mono">
                      {jalur.terisi} <span className="text-xs font-normal text-[#414751]">/ {jalur.kuota} Siswa</span>
                    </div>
                    <div className="text-[11px] text-[#006D40] font-semibold">
                      Tersisa {sisa} kursi kosong
                    </div>
                  </div>

                  {/* Circular Radial Progress Bar */}
                  <div className="relative w-16 h-16 shrink-0 flex items-center justify-center">
                    <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                      <path
                        className="text-[#CBD5E1]"
                        strokeWidth="3.5"
                        stroke="currentColor"
                        fill="none"
                        d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                      />
                      <path
                        className="text-[#005EA1]"
                        strokeDasharray={`${percent}, 100`}
                        strokeWidth="3.5"
                        strokeLinecap="round"
                        stroke="currentColor"
                        fill="none"
                        d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                      />
                    </svg>
                    <span className="absolute text-xs font-bold text-[#171C21] font-mono">
                      {percent}%
                    </span>
                  </div>
                </div>

                {/* Details list */}
                <div className="mt-4 space-y-2 text-xs">
                  <div className="flex items-center gap-2 text-[#414751]">
                    <Calendar className="w-4 h-4 text-[#717782] shrink-0" />
                    <span>Jadwal: <strong className="text-[#171C21]">{jalur.tanggal_buka} s.d. {jalur.tanggal_tutup}</strong></span>
                  </div>
                  <div className="flex items-start gap-2 text-[#414751]">
                    <ShieldCheck className="w-4 h-4 text-[#005EA1] shrink-0 mt-0.5" />
                    <span>Syarat: {jalur.syarat_khusus}</span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-4 border-t border-[#CBD5E1]/60 flex items-center justify-between gap-3">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => navigate(`/pendaftar?jalur=${encodeURIComponent(jalur.nama_jalur)}`)}
                  icon={Users}
                >
                  Lihat Pendaftar
                </Button>

                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => openEditModal(jalur)}
                  icon={Settings2}
                >
                  Kelola Kuota
                </Button>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Edit Quota Modal */}
      {editingJalur && (
        <Modal
          isOpen={!!editingJalur}
          onClose={() => setEditingJalur(null)}
          title={`Pengaturan Kuota: ${editingJalur.nama_jalur}`}
          subtitle="Sesuaikan jumlah daya tampung dan jadwal pendaftaran"
          footer={
            <div className="flex items-center gap-2">
              <Button variant="secondary" onClick={() => setEditingJalur(null)}>
                Batal
              </Button>
              <Button variant="primary" loading={saving} onClick={handleSaveEdit}>
                Simpan Perubahan
              </Button>
            </div>
          }
        >
          <form className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Jumlah Kuota (Kursi) *
                </label>
                <input
                  type="number"
                  min="1"
                  required
                  value={editFormData.kuota}
                  onChange={(e) => setEditFormData({ ...editFormData, kuota: Number(e.target.value) })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm font-mono focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Persentase Alokasi (%) *
                </label>
                <input
                  type="number"
                  min="1"
                  max="100"
                  required
                  value={editFormData.persentase}
                  onChange={(e) => setEditFormData({ ...editFormData, persentase: Number(e.target.value) })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm font-mono focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Tanggal Buka
                </label>
                <input
                  type="date"
                  value={editFormData.tanggal_buka}
                  onChange={(e) => setEditFormData({ ...editFormData, tanggal_buka: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Tanggal Tutup
                </label>
                <input
                  type="date"
                  value={editFormData.tanggal_tutup}
                  onChange={(e) => setEditFormData({ ...editFormData, tanggal_tutup: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Kriteria & Syarat Khusus Jalur
              </label>
              <textarea
                rows={3}
                value={editFormData.syarat_khusus}
                onChange={(e) => setEditFormData({ ...editFormData, syarat_khusus: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
