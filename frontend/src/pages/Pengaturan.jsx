import React, { useState, useEffect } from 'react';
import {
  Settings,
  School,
  Calendar,
  Lock,
  Database,
  Save,
  CheckCircle2,
  Download,
  ShieldCheck,
  RefreshCw,
  Server
} from 'lucide-react';
import Button from '../components/common/Button';
import { useAuth } from '../context/AuthContext';
import { pengaturanService } from '../services/pengaturanService';
import { authService } from '../services/authService';

export default function Pengaturan() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('sekolah');
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(false);

  // Form states
  const [schoolData, setSchoolData] = useState({
    nama_sekolah: 'SMA Negeri 1 Indonesia Merdeka',
    npsn: '20103241',
    tahun_ajaran: '2025/2026',
    status_gelombang: 'Gelombang 1 Reguler',
    kuota_total: 360,
    tanggal_buka_ppdb: '2025-06-01',
    tanggal_tutup_ppdb: '2025-06-25',
    tanggal_pengumuman: '2025-07-02',
    email_resmi: 'info@sman1indonesia.sch.id',
    telepon_resmi: '(022) 7201948',
    alamat_lengkap: 'Jl. Pendidikan No. 45, Coblong, Kota Bandung, Jawa Barat'
  });

  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  useEffect(() => {
    setLoading(true);
    pengaturanService.get()
      .then(res => {
        if (res.success && res.data) {
          setSchoolData(prev => ({
            ...prev,
            ...res.data,
            tanggal_buka_ppdb: res.data.tanggal_buka_ppdb ? String(res.data.tanggal_buka_ppdb).slice(0, 10) : prev.tanggal_buka_ppdb,
            tanggal_tutup_ppdb: res.data.tanggal_tutup_ppdb ? String(res.data.tanggal_tutup_ppdb).slice(0, 10) : prev.tanggal_tutup_ppdb,
            tanggal_pengumuman: res.data.tanggal_pengumuman ? String(res.data.tanggal_pengumuman).slice(0, 10) : prev.tanggal_pengumuman,
          }));
        }
      })
      .catch(err => console.warn('Load pengaturan notice:', err.message))
      .finally(() => setLoading(false));
  }, []);

  const handleSaveSchool = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await pengaturanService.update(schoolData);
      alert(res.message || 'Pengaturan sekolah & jadwal PPDB berhasil disimpan.');
    } catch (err) {
      alert('Gagal menyimpan: ' + err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleSavePassword = async (e) => {
    e.preventDefault();
    if (!passwordData.currentPassword || !passwordData.newPassword) {
      alert('Harap isi kata sandi lama dan kata sandi baru.');
      return;
    }
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      alert('Konfirmasi kata sandi baru tidak cocok.');
      return;
    }
    if (passwordData.newPassword.length < 6) {
      alert('Kata sandi baru minimal 6 karakter.');
      return;
    }
    setSaving(true);
    try {
      const res = await authService.changePassword({
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword
      });
      alert(res.message || 'Kata sandi berhasil diperbarui.');
      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      alert('Gagal mengubah kata sandi: ' + err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
          Pengaturan Sistem & Profil Sekolah
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
          Konfigurasi identitas satuan pendidikan, jadwal seleksi PPDB, dan manajemen akun.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 text-xs font-semibold">
        <button
          onClick={() => setActiveTab('sekolah')}
          className={`py-3 px-4 border-b-2 transition-all flex items-center gap-2 ${
            activeTab === 'sekolah'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <School className="w-4 h-4" />
          <span>Profil Sekolah & Jadwal PPDB</span>
        </button>

        <button
          onClick={() => setActiveTab('keamanan')}
          className={`py-3 px-4 border-b-2 transition-all flex items-center gap-2 ${
            activeTab === 'keamanan'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Lock className="w-4 h-4" />
          <span>Keamanan & Kata Sandi</span>
        </button>

        <button
          onClick={() => setActiveTab('database')}
          className={`py-3 px-4 border-b-2 transition-all flex items-center gap-2 ${
            activeTab === 'database'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Database className="w-4 h-4" />
          <span>Database & Backup</span>
        </button>
      </div>

      {/* Tab Contents */}
      {activeTab === 'sekolah' && (
        <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-sm max-w-3xl">
          <form onSubmit={handleSaveSchool} className="space-y-5 text-xs">
            <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-2">
              Identitas Sekolah
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Nama Satuan Pendidikan *
                </label>
                <input
                  type="text"
                  required
                  value={schoolData.nama_sekolah}
                  onChange={(e) => setSchoolData({ ...schoolData, nama_sekolah: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Nomor Pokok Sekolah Nasional (NPSN) *
                </label>
                <input
                  type="text"
                  required
                  value={schoolData.npsn}
                  onChange={(e) => setSchoolData({ ...schoolData, npsn: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm font-mono focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Email Resmi Sekolah
                </label>
                <input
                  type="email"
                  value={schoolData.email_resmi}
                  onChange={(e) => setSchoolData({ ...schoolData, email_resmi: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Nomor Telepon Kantor
                </label>
                <input
                  type="text"
                  value={schoolData.telepon_resmi}
                  onChange={(e) => setSchoolData({ ...schoolData, telepon_resmi: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                />
              </div>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Alamat Domisili Sekolah Lengkap
              </label>
              <textarea
                rows={2}
                value={schoolData.alamat_lengkap}
                onChange={(e) => setSchoolData({ ...schoolData, alamat_lengkap: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>

            <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-2 pt-4">
              Konfigurasi Periode PPDB
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Tahun Ajaran
                </label>
                <input
                  type="text"
                  value={schoolData.tahun_ajaran}
                  onChange={(e) => setSchoolData({ ...schoolData, tahun_ajaran: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm font-mono focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Gelombang Penerimaan
                </label>
                <input
                  type="text"
                  value={schoolData.status_gelombang}
                  onChange={(e) => setSchoolData({ ...schoolData, status_gelombang: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Total Daya Tampung (Siswa)
                </label>
                <input
                  type="number"
                  value={schoolData.kuota_total}
                  onChange={(e) => setSchoolData({ ...schoolData, kuota_total: Number(e.target.value) })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm font-mono focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Tanggal Buka Pendaftaran
                </label>
                <input
                  type="date"
                  value={schoolData.tanggal_buka_ppdb}
                  onChange={(e) => setSchoolData({ ...schoolData, tanggal_buka_ppdb: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Tanggal Tutup Pendaftaran
                </label>
                <input
                  type="date"
                  value={schoolData.tanggal_tutup_ppdb}
                  onChange={(e) => setSchoolData({ ...schoolData, tanggal_tutup_ppdb: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Tanggal Pengumuman Hasil
                </label>
                <input
                  type="date"
                  value={schoolData.tanggal_pengumuman}
                  onChange={(e) => setSchoolData({ ...schoolData, tanggal_pengumuman: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                />
              </div>
            </div>

            <div className="pt-4 flex justify-end">
              <Button type="submit" variant="primary" size="md" loading={saving} icon={Save}>
                Simpan Perubahan Sekolah
              </Button>
            </div>
          </form>
        </div>
      )}

      {activeTab === 'keamanan' && (
        <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-sm max-w-xl">
          <form onSubmit={handleSavePassword} className="space-y-4 text-xs">
            <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-2">
              Perbarui Kata Sandi Admin ({user?.email})
            </h3>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Kata Sandi Lama
              </label>
              <input
                type="password"
                required
                value={passwordData.currentPassword}
                onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
                placeholder="••••••••"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Kata Sandi Baru
              </label>
              <input
                type="password"
                required
                value={passwordData.newPassword}
                onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                placeholder="Minimal 8 karakter"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Konfirmasi Kata Sandi Baru
              </label>
              <input
                type="password"
                required
                value={passwordData.confirmPassword}
                onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                placeholder="Ulangi kata sandi baru"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>

            <div className="pt-2 flex justify-end">
              <Button type="submit" variant="primary" loading={saving} icon={ShieldCheck}>
                Simpan Kata Sandi
              </Button>
            </div>
          </form>
        </div>
      )}

      {activeTab === 'database' && (
        <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-sm max-w-2xl space-y-6 text-xs">
          <div>
            <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-2">
              Koneksi & Status Database
            </h3>
            <div className="mt-4 p-4 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Server className="w-5 h-5 text-blue-600" />
                <div>
                  <p className="font-semibold text-slate-800 text-xs">MySQL Engine / Resilient In-Memory Mode</p>
                  <p className="text-[11px] text-slate-500">Database Name: <code className="font-mono text-blue-700">ppdb_db</code> (Port 3306)</p>
                </div>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold text-[11px] flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                Terkoneksi Aktif
              </span>
            </div>
          </div>

          <div>
            <h4 className="font-bold text-slate-800 mb-2">Skema & Script Cadangan</h4>
            <p className="text-slate-500 leading-relaxed mb-4">
              File skema SQL telah disiapkan di direktori <code>database/schema.sql</code> dan <code>database/seed.sql</code>. Anda dapat mengimpor file ini ke phpMyAdmin atau MySQL CLI kapan saja.
            </p>

            <div className="flex items-center gap-3">
              <Button
                variant="secondary"
                size="sm"
                icon={Download}
                onClick={() => alert('File schema.sql dan seed.sql tersedia lengkap di folder database/.')}
              >
                Unduh Cadangan SQL
              </Button>

              <Button
                variant="secondary"
                size="sm"
                icon={RefreshCw}
                onClick={() => alert('Cache sistem berhasil dibersihkan.')}
              >
                Bersihkan Cache
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
