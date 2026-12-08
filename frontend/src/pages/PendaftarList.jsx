import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Users,
  CheckCircle2,
  Clock,
  AlertCircle,
  Search,
  Filter,
  Plus,
  Download,
  Eye,
  Trash2,
  Edit3,
  MoreVertical,
  ChevronLeft,
  ChevronRight,
  School,
  Sparkles,
  X
} from 'lucide-react';
import StatCard from '../components/common/StatCard';
import StatusBadge from '../components/common/StatusBadge';
import Button from '../components/common/Button';
import Modal from '../components/common/Modal';
import { pendaftarService } from '../services/pendaftarService';

export default function PendaftarList() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [pendaftarList, setPendaftarList] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [selectedJalur, setSelectedJalur] = useState('Semua');
  const [selectedStatus, setSelectedStatus] = useState('Semua');
  const [selectedKelulusan, setSelectedKelulusan] = useState('Semua');

  // Checkbox Selection
  const [selectedIds, setSelectedIds] = useState([]);

  // Modal State for New Applicant
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    nama_lengkap: '',
    nisn: '',
    nik: '',
    jenis_kelamin: 'L',
    asal_sekolah: '',
    jalur_id: '1',
    nilai_rata_rata: '85.50',
    alamat: '',
    nama_ayah: '',
    no_hp_ayah: '',
  });
  const [submitting, setSubmitting] = useState(false);

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 8;

  useEffect(() => {
    fetchData();
  }, [search, selectedJalur, selectedStatus, selectedKelulusan]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await pendaftarService.getAll({
        search,
        jalur: selectedJalur,
        status: selectedStatus,
        kelulusan: selectedKelulusan
      });
      if (res.success && res.data) {
        setPendaftarList(res.data);
      }
    } catch (err) {
      console.error('Error fetching pendaftar:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id, name) => {
    if (window.confirm(`Yakin ingin menghapus pendaftar ${name}?`)) {
      try {
        await pendaftarService.delete(id);
        fetchData();
      } catch (err) {
        alert('Gagal menghapus: ' + err.message);
      }
    }
  };

  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedIds(pendaftarList.map(p => p.id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleSelectOne = (id) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter(i => i !== id));
    } else {
      setSelectedIds([...selectedIds, id]);
    }
  };

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await pendaftarService.create(formData);
      setIsAddModalOpen(false);
      setFormData({
        nama_lengkap: '',
        nisn: '',
        nik: '',
        jenis_kelamin: 'L',
        asal_sekolah: '',
        jalur_id: '1',
        nilai_rata_rata: '85.50',
        alamat: '',
        nama_ayah: '',
        no_hp_ayah: '',
      });
      fetchData();
    } catch (err) {
      alert('Gagal menambahkan: ' + err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleExportCSV = async () => {
    try {
      await pendaftarService.exportExcel({
        search,
        jalur: selectedJalur,
        status: selectedStatus,
        kelulusan: selectedKelulusan,
        mode: 'pendaftar',
      });
    } catch (err) {
      alert('Gagal export Excel: ' + err.message);
    }
  };

  // Metrics
  const totalCount = pendaftarList.length;
  const verifiedCount = pendaftarList.filter(p => p.status_verifikasi === 'terverifikasi').length;
  const pendingCount = pendaftarList.filter(p => p.status_verifikasi === 'menunggu').length;
  const rejectedCount = pendaftarList.filter(p => p.status_verifikasi === 'ditolak' || p.status_verifikasi === 'revisi').length;

  // Pagination calculation
  const totalPages = Math.ceil(pendaftarList.length / pageSize) || 1;
  const paginatedList = pendaftarList.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  return (
    <div className="space-y-6">
      {/* Header and Action Buttons */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Data Pendaftar PPDB Online
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Kelola seluruh berkas dan data pendaftar calon peserta didik baru tahun ajaran 2025/2026.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Button
            variant="secondary"
            size="md"
            icon={Download}
            onClick={handleExportCSV}
          >
            Export Data
          </Button>
          <Button
            variant="primary"
            size="md"
            icon={Plus}
            onClick={() => setIsAddModalOpen(true)}
          >
            Tambah Pendaftar
          </Button>
        </div>
      </div>

      {/* 4 Top Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Pendaftar"
          value={totalCount}
          subtitle="Calon siswa terdata"
          icon={Users}
          colorScheme="blue"
        />
        <StatCard
          title="Terverifikasi"
          value={verifiedCount}
          subtitle="Dokumen valid & sah"
          icon={CheckCircle2}
          colorScheme="emerald"
        />
        <StatCard
          title="Menunggu Verifikasi"
          value={pendingCount}
          subtitle="Perlu pengecekan panitia"
          icon={Clock}
          colorScheme="amber"
        />
        <StatCard
          title="Ditolak / Revisi"
          value={rejectedCount}
          subtitle="Berkas bermasalah"
          icon={AlertCircle}
          colorScheme="rose"
        />
      </div>

      {/* Filter and Search Bar */}
      <div className="nm-card rounded-2xl p-4 space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
          {/* Search Box */}
          <div className="md:col-span-5 relative">
            <Search className="w-4 h-4 text-[#717782] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              placeholder="Cari berdasarkan Nama, NISN, No. Registrasi, atau Asal Sekolah..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full pl-10 pr-4 py-2 nm-inset rounded-xl text-xs sm:text-sm text-[#171C21] placeholder-[#717782] focus:outline-none transition-all"
            />
          </div>

          {/* Jalur Filter */}
          <div className="md:col-span-3">
            <select
              value={selectedJalur}
              onChange={(e) => {
                setSelectedJalur(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full px-3 py-2 nm-inset rounded-xl text-xs sm:text-sm text-[#171C21] focus:outline-none"
            >
              <option value="Semua">Semua Jalur</option>
              <option value="Jalur Zonasi">Jalur Zonasi</option>
              <option value="Jalur Prestasi">Jalur Prestasi</option>
              <option value="Jalur Afirmasi">Jalur Afirmasi</option>
              <option value="Jalur Perpindahan Tugas Orang Tua">Jalur Mutasi</option>
            </select>
          </div>

          {/* Status Verifikasi Filter */}
          <div className="md:col-span-2">
            <select
              value={selectedStatus}
              onChange={(e) => {
                setSelectedStatus(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full px-3 py-2 nm-inset rounded-xl text-xs sm:text-sm text-[#171C21] focus:outline-none"
            >
              <option value="Semua">Status Berkas</option>
              <option value="terverifikasi">Terverifikasi</option>
              <option value="menunggu">Menunggu</option>
              <option value="revisi">Revisi</option>
              <option value="ditolak">Ditolak</option>
            </select>
          </div>

          {/* Reset button */}
          <div className="md:col-span-2 flex justify-end">
            {(search || selectedJalur !== 'Semua' || selectedStatus !== 'Semua') && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setSearch('');
                  setSelectedJalur('Semua');
                  setSelectedStatus('Semua');
                }}
                icon={X}
                className="text-xs text-rose-600 hover:bg-rose-50 w-full"
              >
                Reset Filter
              </Button>
            )}
          </div>
        </div>

        {/* Selected batch actions */}
        {selectedIds.length > 0 && (
          <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs bg-blue-50/50 p-2 rounded-lg">
            <span className="font-semibold text-blue-700">
              {selectedIds.length} data terpilih
            </span>
            <div className="flex items-center gap-2">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  alert(`Memverifikasi ${selectedIds.length} calon siswa secara massal.`);
                }}
              >
                Verifikasi Massal
              </Button>
              <Button
                variant="danger"
                size="sm"
                onClick={() => {
                  if (window.confirm(`Hapus ${selectedIds.length} data pendaftar?`)) {
                    setPendaftarList(prev => prev.filter(p => !selectedIds.includes(p.id)));
                    setSelectedIds([]);
                  }
                }}
              >
                Hapus Terpilih
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Main Applicants Table */}
      <div className="nm-card rounded-3xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="text-[#717782] font-semibold border-b border-[#CBD5E1]/70">
              <tr>
                <th className="py-3 px-4 w-10 text-center">
                  <input
                    type="checkbox"
                    onChange={handleSelectAll}
                    checked={selectedIds.length === pendaftarList.length && pendaftarList.length > 0}
                    className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 w-3.5 h-3.5"
                  />
                </th>
                <th className="py-3 px-4">No. Pendaftaran</th>
                <th className="py-3 px-4">Calon Siswa</th>
                <th className="py-3 px-4">Jalur</th>
                <th className="py-3 px-4">Asal Sekolah</th>
                <th className="py-3 px-4">Nilai Rapor</th>
                <th className="py-3 px-4">Status Berkas</th>
                <th className="py-3 px-4">Status Pembayaran</th>
                <th className="py-3 px-4">Kelulusan</th>
                <th className="py-3 px-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={10} className="py-12 text-center text-slate-400">
                    Memuat data pendaftar...
                  </td>
                </tr>
              ) : paginatedList.length === 0 ? (
                <tr>
                  <td colSpan={10} className="py-12 text-center text-slate-400">
                    Tidak ada data pendaftar yang sesuai filter.
                  </td>
                </tr>
              ) : (
                paginatedList.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3.5 px-4 text-center">
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(p.id)}
                        onChange={() => handleSelectOne(p.id)}
                        className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 w-3.5 h-3.5"
                      />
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
                          <p className="font-semibold text-slate-900 text-xs truncate max-w-[160px]">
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
                    <td className="py-3.5 px-4 text-slate-600 max-w-[150px] truncate">
                      {p.asal_sekolah}
                    </td>
                    <td className="py-3.5 px-4 font-bold text-slate-800">{p.nilai_rata_rata}</td>
                    <td className="py-3.5 px-4">
                      <StatusBadge status={p.status_verifikasi} />
                    </td>
                    <td className="py-3.5 px-4">
                      <StatusBadge status={p.status_pembayaran || 'belum_bayar'} type="pembayaran" />
                    </td>
                    <td className="py-3.5 px-4">
                      <StatusBadge status={p.status_kelulusan} />
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => navigate(`/pendaftar/${p.id}`)}
                          title="Lihat Detail Profil & Berkas"
                          className="p-1.5 rounded-lg border border-slate-200 hover:border-blue-300 text-slate-600 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDelete(p.id, p.nama_lengkap)}
                          title="Hapus Data"
                          className="p-1.5 rounded-lg border border-slate-200 hover:border-rose-300 text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Bar */}
        <div className="p-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <p>
            Menampilkan <span className="font-semibold text-slate-800">{Math.min((currentPage - 1) * pageSize + 1, pendaftarList.length)}</span> - <span className="font-semibold text-slate-800">{Math.min(currentPage * pageSize, pendaftarList.length)}</span> dari <span className="font-semibold text-slate-800">{pendaftarList.length}</span> pendaftar
          </p>

          <div className="flex items-center gap-1.5">
            <Button
              variant="secondary"
              size="sm"
              disabled={currentPage === 1}
              onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
              icon={ChevronLeft}
            >
              Sebelumnya
            </Button>

            <span className="px-3 py-1 bg-slate-100 rounded-lg text-slate-700 font-semibold font-mono">
              {currentPage} / {totalPages}
            </span>

            <Button
              variant="secondary"
              size="sm"
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
              icon={ChevronRight}
              iconPosition="right"
            >
              Berikutnya
            </Button>
          </div>
        </div>
      </div>

      {/* Modal: Tambah Pendaftar Baru */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Pendaftaran Calon Siswa Baru"
        subtitle="Masukkan identitas lengkap calon peserta didik baru"
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleAddSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Nama Lengkap Siswa *
              </label>
              <input
                type="text"
                required
                value={formData.nama_lengkap}
                onChange={(e) => setFormData({ ...formData, nama_lengkap: e.target.value })}
                placeholder="misal: Raditya Pratama"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Jenis Kelamin *
              </label>
              <select
                value={formData.jenis_kelamin}
                onChange={(e) => setFormData({ ...formData, jenis_kelamin: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              >
                <option value="L">Laki-laki</option>
                <option value="P">Perempuan</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Nomor Induk Siswa Nasional (NISN) *
              </label>
              <input
                type="text"
                required
                maxLength={10}
                value={formData.nisn}
                onChange={(e) => setFormData({ ...formData, nisn: e.target.value })}
                placeholder="10 digit nomor NISN"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Nomor Induk Kependudukan (NIK) *
              </label>
              <input
                type="text"
                required
                maxLength={16}
                value={formData.nik}
                onChange={(e) => setFormData({ ...formData, nik: e.target.value })}
                placeholder="16 digit NIK KK"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Asal Sekolah (SMP / MTs) *
              </label>
              <input
                type="text"
                required
                value={formData.asal_sekolah}
                onChange={(e) => setFormData({ ...formData, asal_sekolah: e.target.value })}
                placeholder="misal: SMP Negeri 1 Bandung"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Jalur Pendaftaran *
              </label>
              <select
                value={formData.jalur_id}
                onChange={(e) => setFormData({ ...formData, jalur_id: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              >
                <option value="1">Jalur Zonasi</option>
                <option value="2">Jalur Prestasi</option>
                <option value="3">Jalur Afirmasi</option>
                <option value="4">Jalur Perpindahan Tugas Orang Tua</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Nilai Rata-rata Rapor (Skala 100) *
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                max="100"
                required
                value={formData.nilai_rata_rata}
                onChange={(e) => setFormData({ ...formData, nilai_rata_rata: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Nama Orang Tua / Ayah
              </label>
              <input
                type="text"
                value={formData.nama_ayah}
                onChange={(e) => setFormData({ ...formData, nama_ayah: e.target.value })}
                placeholder="Nama kepala keluarga"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Alamat Domisili Lengkap
            </label>
            <textarea
              rows={2}
              value={formData.alamat}
              onChange={(e) => setFormData({ ...formData, alamat: e.target.value })}
              placeholder="Jl. Nama Jalan No. XX, Kelurahan, Kecamatan..."
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            />
          </div>

          <div className="pt-3 flex items-center justify-end gap-2.5">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setIsAddModalOpen(false)}
            >
              Batal
            </Button>
            <Button
              type="submit"
              variant="primary"
              loading={submitting}
            >
              Simpan Data Pendaftar
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
