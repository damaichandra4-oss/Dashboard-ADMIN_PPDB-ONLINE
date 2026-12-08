import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Printer,
  FileCheck2,
  AlertTriangle,
  XCircle,
  CheckCircle2,
  User,
  MapPin,
  Calendar,
  School,
  Phone,
  FileText,
  Eye,
  Award,
  Check,
  Building2,
  Sparkles
} from 'lucide-react';
import StatusBadge from '../components/common/StatusBadge';
import Button from '../components/common/Button';
import Modal from '../components/common/Modal';
import DocumentViewerModal from '../components/common/DocumentViewerModal';
import { pendaftarService } from '../services/pendaftarService';

export default function PendaftarDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);

  // Document modal
  const [activeDoc, setActiveDoc] = useState(null);
  const [isDocModalOpen, setIsDocModalOpen] = useState(false);

  // Status notes modal
  const [actionType, setActionType] = useState(null); // 'terverifikasi', 'revisi', 'ditolak'
  const [notes, setNotes] = useState('');
  const [isActionModalOpen, setIsActionModalOpen] = useState(false);
  const [submittingAction, setSubmittingAction] = useState(false);

  useEffect(() => {
    fetchStudentDetail();
  }, [id]);

  const fetchStudentDetail = async () => {
    setLoading(true);
    try {
      const res = await pendaftarService.getById(id);
      if (res.success && res.data) {
        setStudent(res.data);
      }
    } catch (err) {
      console.error('Error fetching detail:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async () => {
    if (!actionType) return;
    setSubmittingAction(true);
    try {
      await pendaftarService.updateStatus(id, {
        status_verifikasi: actionType,
        catatan_verifikasi: notes || (actionType === 'terverifikasi' ? 'Semua berkas sah dan terverifikasi.' : 'Perlu perbaikan berkas.')
      });
      setIsActionModalOpen(false);
      fetchStudentDetail();
    } catch (err) {
      alert('Gagal mengubah status: ' + err.message);
    } finally {
      setSubmittingAction(false);
    }
  };

  const openActionModal = (type) => {
    setActionType(type);
    setNotes(student?.catatan_verifikasi || '');
    setIsActionModalOpen(true);
  };

  if (loading) {
    return (
      <div className="py-20 text-center text-slate-400">
        Memuat detail calon peserta didik...
      </div>
    );
  }

  if (!student) {
    return (
      <div className="py-20 text-center text-slate-500">
        Data pendaftar tidak ditemukan.
        <div className="mt-4">
          <Button variant="secondary" onClick={() => navigate('/pendaftar')}>
            Kembali ke Daftar
          </Button>
        </div>
      </div>
    );
  }

  const ot = student.orang_tua || {};
  const berkas = student.berkas || [];

  return (
    <div className="space-y-6 pb-20">
      {/* Top Navigation & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <button
          onClick={() => navigate('/pendaftar')}
          className="inline-flex items-center gap-2 text-xs font-semibold text-slate-500 hover:text-slate-800 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali ke Data Pendaftar</span>
        </button>

        <div className="flex items-center gap-2.5">
          <Button
            variant="secondary"
            size="sm"
            icon={Printer}
            onClick={() => window.print()}
          >
            Cetak Formulir
          </Button>
        </div>
      </div>

      {/* Main Student Profile Card */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="flex items-center gap-5">
          <img
            src={student.foto_profil}
            alt={student.nama_lengkap}
            className="w-20 h-20 rounded-2xl object-cover ring-4 ring-blue-50 border border-slate-200 shadow-sm shrink-0"
          />
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h2 className="text-xl font-bold text-slate-900">{student.nama_lengkap}</h2>
              <StatusBadge status={student.status_verifikasi} />
              <StatusBadge status={student.status_pembayaran || 'belum_bayar'} type="pembayaran" />
              <StatusBadge status={student.status_kelulusan} />
            </div>
            <div className="flex items-center gap-4 text-xs text-slate-500 mt-2 flex-wrap">
              <span className="font-mono bg-slate-100 text-slate-700 px-2.5 py-0.5 rounded-md font-semibold">
                {student.no_pendaftaran}
              </span>
              <span>NISN: <strong className="text-slate-700 font-mono">{student.nisn}</strong></span>
              <span>Jalur: <strong className="text-blue-600">{student.jalur_nama}</strong></span>
              <span>Asal: <strong className="text-slate-700">{student.asal_sekolah}</strong></span>
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row md:flex-col items-end gap-1.5 shrink-0 text-right">
          <span className="text-[11px] text-slate-400 font-medium">Skor Peringkat PPDB</span>
          <div className="text-2xl font-bold text-blue-600 font-mono">
            {student.skor_akhir} <span className="text-xs font-normal text-slate-400">/ 100</span>
          </div>
          <span className="text-xs text-slate-500">Peringkat #{student.peringkat || 1} Sementara</span>
        </div>
      </div>

      {/* Grid of Details */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column (2 Cols): Personal & Parents Info */}
        <div className="lg:col-span-2 space-y-6">
          {/* Data Pribadi Siswa */}
          <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-sm">
            <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-3 mb-4 flex items-center gap-2">
              <User className="w-4 h-4 text-blue-600" />
              <span>Data Identitas Calon Siswa</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-4 gap-x-6 text-xs">
              <div>
                <p className="text-slate-400">Nomor Induk Kependudukan (NIK)</p>
                <p className="font-semibold font-mono text-slate-800 mt-0.5">{student.nik}</p>
              </div>

              <div>
                <p className="text-slate-400">Jenis Kelamin</p>
                <p className="font-semibold text-slate-800 mt-0.5">
                  {student.jenis_kelamin === 'L' ? 'Laki-laki' : 'Perempuan'}
                </p>
              </div>

              <div>
                <p className="text-slate-400">Tempat, Tanggal Lahir</p>
                <p className="font-semibold text-slate-800 mt-0.5">
                  {student.tempat_lahir}, {student.tanggal_lahir}
                </p>
              </div>

              <div>
                <p className="text-slate-400">Agama</p>
                <p className="font-semibold text-slate-800 mt-0.5">{student.agama}</p>
              </div>

              <div className="sm:col-span-2">
                <p className="text-slate-400">Alamat Domisili Lengkap</p>
                <p className="font-semibold text-slate-800 mt-0.5 flex items-start gap-1">
                  <MapPin className="w-3.5 h-3.5 text-rose-500 shrink-0 mt-0.5" />
                  <span>
                    {student.alamat}, RT {student.rt_rw}, Kel. {student.kelurahan}, Kec. {student.kecamatan}, {student.kota_kab}, {student.provinsi}
                  </span>
                </p>
              </div>

              <div>
                <p className="text-slate-400">Jarak Domisili ke Sekolah</p>
                <p className="font-bold text-blue-600 font-mono mt-0.5">
                  {student.jarak_sekolah_m} meter ({Number(student.jarak_sekolah_m / 1000).toFixed(2)} km)
                </p>
              </div>

              <div>
                <p className="text-slate-400">Status Zonasi Radius</p>
                <p className="font-semibold text-emerald-600 mt-0.5">
                  {student.jarak_sekolah_m <= 1500 ? '✓ Dalam Radius Prioritas (Zona 1)' : 'Zona 2'}
                </p>
              </div>
            </div>
          </div>

          {/* Data Orang Tua / Wali */}
          <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-sm">
            <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-3 mb-4 flex items-center gap-2">
              <Building2 className="w-4 h-4 text-indigo-600" />
              <span>Data Orang Tua / Wali Murid</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs">
              {/* Ayah */}
              <div className="p-4 rounded-xl bg-slate-50/70 border border-slate-100 space-y-2">
                <p className="font-bold text-slate-800 text-xs">Data Ayah Kandung</p>
                <div>
                  <span className="text-slate-400 block">Nama Ayah</span>
                  <span className="font-semibold text-slate-800">{ot.nama_ayah || '-'}</span>
                </div>
                <div>
                  <span className="text-slate-400 block">Pekerjaan</span>
                  <span className="font-semibold text-slate-800">{ot.pekerjaan_ayah || '-'}</span>
                </div>
                <div>
                  <span className="text-slate-400 block">Penghasilan</span>
                  <span className="font-semibold text-slate-800">{ot.penghasilan_ayah || '-'}</span>
                </div>
                <div>
                  <span className="text-slate-400 block">No. HP / WhatsApp</span>
                  <span className="font-semibold text-blue-600 font-mono flex items-center gap-1">
                    <Phone className="w-3 h-3" /> {ot.no_hp_ayah || '-'}
                  </span>
                </div>
              </div>

              {/* Ibu */}
              <div className="p-4 rounded-xl bg-slate-50/70 border border-slate-100 space-y-2">
                <p className="font-bold text-slate-800 text-xs">Data Ibu Kandung</p>
                <div>
                  <span className="text-slate-400 block">Nama Ibu</span>
                  <span className="font-semibold text-slate-800">{ot.nama_ibu || '-'}</span>
                </div>
                <div>
                  <span className="text-slate-400 block">Pekerjaan</span>
                  <span className="font-semibold text-slate-800">{ot.pekerjaan_ibu || '-'}</span>
                </div>
                <div>
                  <span className="text-slate-400 block">Penghasilan</span>
                  <span className="font-semibold text-slate-800">{ot.penghasilan_ibu || '-'}</span>
                </div>
                <div>
                  <span className="text-slate-400 block">No. HP / WhatsApp</span>
                  <span className="font-semibold text-blue-600 font-mono flex items-center gap-1">
                    <Phone className="w-3 h-3" /> {ot.no_hp_ibu || '-'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column (1 Col): Nilai Rapor & Berkas Dokumen */}
        <div className="space-y-6">
          {/* Nilai Akademik */}
          <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-sm">
            <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-3 mb-4 flex items-center gap-2">
              <Award className="w-4 h-4 text-amber-500" />
              <span>Nilai Rapor & Bobot Seleksi</span>
            </h3>

            <div className="space-y-3 text-xs">
              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50">
                <span className="text-slate-600">Rata-rata Semester 1 - 5</span>
                <span className="font-bold text-slate-900 text-sm font-mono">{student.nilai_rata_rata}</span>
              </div>
              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50">
                <span className="text-slate-600">Bobot Jarak / Zonasi</span>
                <span className="font-bold text-emerald-600 text-sm font-mono">+ 8.00 Poin</span>
              </div>
              <div className="flex items-center justify-between p-3 rounded-xl bg-blue-50/80 border border-blue-100">
                <span className="text-blue-900 font-semibold">Total Skor Akhir</span>
                <span className="font-bold text-blue-700 text-base font-mono">{student.skor_akhir}</span>
              </div>
            </div>
          </div>

          {/* Dokumen Terlampir */}
          <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-sm">
            <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-3 mb-4 flex items-center gap-2">
              <FileCheck2 className="w-4 h-4 text-emerald-600" />
              <span>Berkas Persyaratan</span>
            </h3>

            <div className="space-y-3 text-xs">
              {berkas.length === 0 ? (
                <p className="text-slate-400 text-center py-4">Belum ada berkas terunggah.</p>
              ) : (
                berkas.map((b) => (
                  <div
                    key={b.id}
                    className="p-3 rounded-xl border border-slate-100 hover:border-slate-200 bg-slate-50/50 flex items-center justify-between gap-3 group"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="p-2 rounded-lg bg-blue-50 text-blue-600 shrink-0">
                        <FileText className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="font-semibold text-slate-800 truncate">{b.nama}</p>
                        <p className="text-[11px] text-slate-400 capitalize">{b.status}</p>
                      </div>
                    </div>

                    <Button
                      variant="secondary"
                      size="sm"
                      icon={Eye}
                      onClick={() => {
                        setActiveDoc(b);
                        setIsDocModalOpen(true);
                      }}
                      className="shrink-0 text-xs px-2.5 py-1"
                    >
                      Buka
                    </Button>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Catatan Verifikator */}
          <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-sm">
            <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-3 mb-3">
              Catatan Hasil Verifikasi
            </h3>
            <p className="text-xs text-slate-600 bg-slate-50 p-3.5 rounded-xl border border-slate-100 leading-relaxed italic">
              "{student.catatan_verifikasi || 'Belum ada catatan verifikasi panitia.'}"
            </p>
          </div>
        </div>
      </div>

      {/* Floating Bottom Action Bar (Figma Screen 7 bottom sticky bar) */}
      <div className="fixed bottom-0 left-0 right-0 z-30 lg:left-64 bg-white/95 backdrop-blur-md border-t border-slate-200/90 p-4 px-6 flex items-center justify-between gap-4 shadow-xl">
        <div className="flex items-center gap-2 text-xs">
          <span className="text-slate-500 hidden sm:inline">Status pendaftar saat ini:</span>
          <StatusBadge status={student.status_verifikasi} />
        </div>

        <div className="flex items-center gap-2.5">
          <Button
            variant="danger"
            size="md"
            icon={XCircle}
            onClick={() => openActionModal('ditolak')}
          >
            Tolak Berkas
          </Button>

          <Button
            variant="warning"
            size="md"
            icon={AlertTriangle}
            onClick={() => openActionModal('revisi')}
          >
            Minta Revisi
          </Button>

          <Button
            variant="success"
            size="md"
            icon={CheckCircle2}
            onClick={() => openActionModal('terverifikasi')}
          >
            Verifikasi & Terima
          </Button>
        </div>
      </div>

      {/* Document Viewer Modal */}
      {activeDoc && (
        <DocumentViewerModal
          isOpen={isDocModalOpen}
          onClose={() => setIsDocModalOpen(false)}
          title={`Pratinjau: ${activeDoc.nama}`}
          documentName={activeDoc.nama}
          documentUrl={activeDoc.file_url}
          status={activeDoc.status}
          onVerify={async () => {
            try {
              await pendaftarService.updateBerkas(student.id, activeDoc.id, { status: 'valid' });
              alert('Berkas divalidasi valid.');
              setIsDocModalOpen(false);
              fetchStudentDetail();
            } catch (err) {
              alert('Gagal validasi berkas: ' + err.message);
            }
          }}
          onReject={async () => {
            try {
              await pendaftarService.updateBerkas(student.id, activeDoc.id, { status: 'perlu_revisi' });
              alert('Berkas ditandai perlu perbaikan.');
              setIsDocModalOpen(false);
              fetchStudentDetail();
            } catch (err) {
              alert('Gagal update berkas: ' + err.message);
            }
          }}
          onUploadSuccess={async (uploadRes) => {
            try {
              await pendaftarService.updateBerkas(student.id, activeDoc.id, {
                file_path: uploadRes.fileUrl,
                file_url: uploadRes.fileUrl
              });
              fetchStudentDetail();
            } catch (err) {
              console.error('Update berkas file error:', err);
            }
          }}
        />
      )}

      {/* Action Confirmation Modal */}
      <Modal
        isOpen={isActionModalOpen}
        onClose={() => setIsActionModalOpen(false)}
        title={
          actionType === 'terverifikasi'
            ? 'Konfirmasi Verifikasi Berkas'
            : actionType === 'revisi'
            ? 'Minta Perbaikan / Revisi Berkas'
            : 'Tolak Pendaftaran Calon Siswa'
        }
        subtitle={`Pendaftar: ${student.nama_lengkap} (${student.no_pendaftaran})`}
        footer={
          <div className="flex items-center gap-2">
            <Button variant="secondary" onClick={() => setIsActionModalOpen(false)}>
              Batal
            </Button>
            <Button
              variant={
                actionType === 'terverifikasi' ? 'success' : actionType === 'revisi' ? 'warning' : 'danger'
              }
              loading={submittingAction}
              onClick={handleUpdateStatus}
            >
              Simpan & Terapkan Status
            </Button>
          </div>
        }
      >
        <div className="space-y-4">
          <p className="text-xs text-slate-600">
            Tuliskan catatan penjelasan atau instruksi untuk calon peserta didik:
          </p>
          <textarea
            rows={4}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Tuliskan catatan verifikasi di sini..."
            className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
          />
        </div>
      </Modal>
    </div>
  );
}
