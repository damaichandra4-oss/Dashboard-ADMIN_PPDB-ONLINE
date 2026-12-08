import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Bell,
  Plus,
  Pin,
  Calendar,
  FileText,
  Eye,
  Trash2,
  Edit3,
  Send,
  Download,
  Users,
  CheckCircle2,
  Sparkles
} from 'lucide-react';
import StatusBadge from '../components/common/StatusBadge';
import Button from '../components/common/Button';
import Modal from '../components/common/Modal';
import { pengumumanService } from '../services/pengumumanService';

export default function Pengumuman() {
  const [pengumumanList, setPengumumanList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('Semua');

  // Form New Announcement
  const [formData, setFormData] = useState({
    judul: '',
    kategori: 'Informasi Umum',
    target_audience: 'Semua',
    konten: '',
    lampiran_nama: '',
    status: 'publish',
    is_pinned: false
  });
  const [submitting, setSubmitting] = useState(false);

  // Edit Modal State
  const [editingItem, setEditingItem] = useState(null);
  const [editFormData, setEditFormData] = useState({
    judul: '',
    kategori: 'Informasi Umum',
    target_audience: 'Semua',
    konten: '',
    status: 'publish',
    is_pinned: false
  });
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [savingEdit, setSavingEdit] = useState(false);

  const openEditModal = (item) => {
    setEditingItem(item);
    setEditFormData({
      judul: item.judul,
      kategori: item.kategori,
      target_audience: item.target_audience,
      konten: item.konten,
      status: item.status,
      is_pinned: Boolean(item.is_pinned)
    });
    setIsEditModalOpen(true);
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    if (!editFormData.judul || !editFormData.konten) {
      alert('Judul dan konten wajib diisi.');
      return;
    }
    setSavingEdit(true);
    try {
      await pengumumanService.update(editingItem.id, editFormData);
      alert('Pengumuman berhasil diperbarui.');
      setIsEditModalOpen(false);
      fetchPengumuman();
    } catch (err) {
      alert('Gagal memperbarui: ' + err.message);
    } finally {
      setSavingEdit(false);
    }
  };

  useEffect(() => {
    fetchPengumuman();
  }, [activeTab]);

  const fetchPengumuman = async () => {
    setLoading(true);
    try {
      const statusParam = activeTab === 'Semua' ? '' : activeTab === 'Publikasi' ? 'publish' : 'draft';
      const res = await pengumumanService.getAll({ status: statusParam });
      if (res.success && res.data) {
        setPengumumanList(res.data);
      }
    } catch (err) {
      console.error('Error fetching pengumuman:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!formData.judul || !formData.konten) {
      alert('Judul dan konten pengumuman wajib diisi.');
      return;
    }
    setSubmitting(true);
    try {
      await pengumumanService.create(formData);
      setFormData({
        judul: '',
        kategori: 'Informasi Umum',
        target_audience: 'Semua',
        konten: '',
        lampiran_nama: '',
        status: 'publish',
        is_pinned: false
      });
      alert('Pengumuman berhasil dipublikasikan!');
      fetchPengumuman();
    } catch (err) {
      alert('Gagal membuat pengumuman: ' + err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Yakin ingin menghapus pengumuman ini?')) {
      try {
        await pengumumanService.delete(id);
        fetchPengumuman();
      } catch (err) {
        alert('Gagal menghapus: ' + err.message);
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
          Pengumuman & Berita PPDB
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
          Kelola informasi resmi, jadwal tahapan, dan edaran berkas untuk calon peserta didik.
        </p>
      </div>

      {/* Grid Layout (Figma Screen 6) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column (7 Cols): Announcements List */}
        <div className="lg:col-span-7 space-y-4">
          {/* Tab Filter */}
          <div className="flex items-center gap-1.5 nm-card-sm p-1.5 rounded-2xl text-xs font-semibold">
            {['Semua', 'Publikasi', 'Draft'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`flex-1 py-2 rounded-xl transition-all ${
                  activeTab === tab
                    ? 'nm-inset text-[#005EA1] font-bold'
                    : 'text-[#414751] hover:text-[#171C21]'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          {/* Cards Stack */}
          {loading ? (
            <div className="nm-card p-12 rounded-3xl text-center text-xs text-[#717782]">
              Memuat daftar pengumuman...
            </div>
          ) : pengumumanList.length === 0 ? (
            <div className="nm-card p-12 rounded-3xl text-center text-xs text-[#717782]">
              Belum ada pengumuman dalam kategori ini.
            </div>
          ) : (
            pengumumanList.map((p) => (
              <motion.div
                key={p.id}
                whileHover={{ y: -2 }}
                className="nm-card rounded-3xl p-5 space-y-3"
              >
                {/* Header row */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2 flex-wrap">
                    {p.is_pinned && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
                        <Pin className="w-3 h-3 text-amber-500 fill-amber-500" />
                        Disematkan
                      </span>
                    )}
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-blue-50 text-blue-700 border border-blue-100">
                      {p.kategori}
                    </span>
                    <span className="text-[11px] text-slate-400 flex items-center gap-1 font-medium">
                      <Users className="w-3 h-3" /> Target: {p.target_audience}
                    </span>
                  </div>

                  <div className="flex items-center gap-1">
                    <StatusBadge status={p.status} />
                    <button
                      onClick={() => openEditModal(p)}
                      title="Edit Pengumuman"
                      className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDelete(p.id)}
                      title="Hapus"
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Title & Content */}
                <div>
                  <h3 className="text-base font-bold text-slate-900 leading-snug">{p.judul}</h3>
                  <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                    {p.konten}
                  </p>
                </div>

                {/* Attachment & Meta */}
                <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3 text-xs flex-wrap">
                  {p.lampiran_nama ? (
                    <a
                      href="#"
                      onClick={(e) => {
                        e.preventDefault();
                        alert(`Mengunduh berkas lampiran: ${p.lampiran_nama}`);
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1 bg-slate-50 border border-slate-200 rounded-lg text-slate-700 hover:bg-slate-100 text-[11px] font-medium"
                    >
                      <FileText className="w-3.5 h-3.5 text-blue-600" />
                      <span className="truncate max-w-[200px]">{p.lampiran_nama}</span>
                      <Download className="w-3 h-3 text-slate-400" />
                    </a>
                  ) : (
                    <span className="text-[11px] text-slate-400 italic">Tidak ada lampiran berkas</span>
                  )}

                  <div className="flex items-center gap-3 text-[11px] text-slate-400">
                    <span className="flex items-center gap-1">
                      <Eye className="w-3.5 h-3.5" /> {p.view_count || 120} views
                    </span>
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" /> {new Date(p.created_at).toLocaleDateString('id-ID')}
                    </span>
                  </div>
                </div>
              </motion.div>
            ))
          )}
        </div>

        {/* Right Column (5 Cols): Create Form (Figma Screen 6 right panel) */}
        <div className="lg:col-span-5 nm-card rounded-3xl p-6 sticky top-24">
          <h3 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3 mb-4 flex items-center gap-2">
            <Plus className="w-4 h-4 text-blue-600" />
            <span>Buat Pengumuman Baru</span>
          </h3>

          <form onSubmit={handleCreate} className="space-y-4 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Judul Pengumuman *
              </label>
              <input
                type="text"
                required
                value={formData.judul}
                onChange={(e) => setFormData({ ...formData, judul: e.target.value })}
                placeholder="misal: Jadwal Verifikasi Berkas Fisik"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Kategori
                </label>
                <select
                  value={formData.kategori}
                  onChange={(e) => setFormData({ ...formData, kategori: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                >
                  <option>Informasi Umum</option>
                  <option>Jadwal Seleksi</option>
                  <option>Hasil Kelulusan</option>
                  <option>Daftar Ulang</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Target Pembaca
                </label>
                <select
                  value={formData.target_audience}
                  onChange={(e) => setFormData({ ...formData, target_audience: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                >
                  <option>Semua</option>
                  <option>Calon Siswa</option>
                  <option>Orang Tua / Wali</option>
                  <option>Jalur Khusus</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Isi Pengumuman *
              </label>
              <textarea
                rows={5}
                required
                value={formData.konten}
                onChange={(e) => setFormData({ ...formData, konten: e.target.value })}
                placeholder="Tuliskan isi edaran atau informasi lengkap di sini..."
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Lampiran Nama File (PDF / Gambar)
              </label>
              <input
                type="text"
                value={formData.lampiran_nama}
                onChange={(e) => setFormData({ ...formData, lampiran_nama: e.target.value })}
                placeholder="misal: Edaran_Resmi_PPDB.pdf"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>

            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="is_pinned"
                checked={formData.is_pinned}
                onChange={(e) => setFormData({ ...formData, is_pinned: e.target.checked })}
                className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 w-4 h-4"
              />
              <label htmlFor="is_pinned" className="text-slate-700 font-medium cursor-pointer">
                Sematkan pengumuman di bagian paling atas (Pin)
              </label>
            </div>

            <div className="pt-2 flex items-center justify-end gap-2.5">
              <Button
                type="button"
                variant="secondary"
                size="md"
                onClick={() => {
                  setFormData({ ...formData, status: 'draft' });
                }}
              >
                Simpan Draft
              </Button>
              <Button
                type="submit"
                variant="primary"
                size="md"
                loading={submitting}
                icon={Send}
                iconPosition="right"
              >
                Publikasikan Sekarang
              </Button>
            </div>
          </form>
        </div>
      </div>

      {/* Modal Edit Pengumuman */}
      <Modal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        title="Edit Pengumuman"
        subtitle="Perbarui isi dan status publikasi pengumuman"
      >
        <form onSubmit={handleUpdate} className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Judul Pengumuman *</label>
            <input
              type="text"
              required
              value={editFormData.judul}
              onChange={(e) => setEditFormData({ ...editFormData, judul: e.target.value })}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Kategori</label>
              <select
                value={editFormData.kategori}
                onChange={(e) => setEditFormData({ ...editFormData, kategori: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              >
                <option>Informasi Umum</option>
                <option>Jadwal Seleksi</option>
                <option>Hasil Kelulusan</option>
                <option>Daftar Ulang</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Target Sasaran</label>
              <select
                value={editFormData.target_audience}
                onChange={(e) => setEditFormData({ ...editFormData, target_audience: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              >
                <option>Semua</option>
                <option>Calon Siswa</option>
                <option>Orang Tua / Wali</option>
                <option>Jalur Khusus</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Konten Pengumuman *</label>
            <textarea
              rows={4}
              required
              value={editFormData.konten}
              onChange={(e) => setEditFormData({ ...editFormData, konten: e.target.value })}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 leading-relaxed"
            />
          </div>

          <div className="flex items-center justify-between pt-1">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={editFormData.is_pinned}
                onChange={(e) => setEditFormData({ ...editFormData, is_pinned: e.target.checked })}
                className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 w-4 h-4"
              />
              <span className="font-semibold text-slate-700">Sematkan di atas (Pin)</span>
            </label>

            <select
              value={editFormData.status}
              onChange={(e) => setEditFormData({ ...editFormData, status: e.target.value })}
              className="px-2 py-1 bg-slate-50 border border-slate-200 rounded-lg text-xs"
            >
              <option value="publish">Publikasikan</option>
              <option value="draft">Simpan Draft</option>
            </select>
          </div>

          <div className="pt-3 flex justify-end gap-2 border-t border-slate-100">
            <Button variant="secondary" onClick={() => setIsEditModalOpen(false)}>
              Batal
            </Button>
            <Button variant="primary" type="submit" loading={savingEdit}>
              Simpan Perubahan
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
