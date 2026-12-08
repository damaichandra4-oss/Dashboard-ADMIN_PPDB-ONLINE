import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Receipt,
  CheckCircle2,
  Clock,
  AlertCircle,
  Search,
  Download,
  Plus,
  Eye,
  Check,
  Printer,
  CreditCard,
  Building,
  QrCode,
  Banknote,
  Sparkles
} from 'lucide-react';
import StatCard from '../components/common/StatCard';
import StatusBadge from '../components/common/StatusBadge';
import Button from '../components/common/Button';
import Modal from '../components/common/Modal';
import KuitansiModal from '../components/KuitansiModal';
import { keuanganService } from '../services/keuanganService';

export default function KeuanganPembayaran() {
  const [transaksiList, setTransaksiList] = useState([]);
  const [stats, setStats] = useState({
    totalPenerimaan: 0,
    lunasCount: 0,
    pendingCount: 0,
    belumBayarCount: 0
  });
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('Semua');
  const [selectedMetode, setSelectedMetode] = useState('Semua');

  // Preview Proof Modal
  const [activeProof, setActiveProof] = useState(null);
  const [isProofModalOpen, setIsProofModalOpen] = useState(false);

  // Manual payment modal
  const [isManualModalOpen, setIsManualModalOpen] = useState(false);
  const [submittingManual, setSubmittingManual] = useState(false);
  const [manualForm, setManualForm] = useState({
    no_pendaftaran: '',
    jenis_biaya: 'Formulir Pendaftaran',
    nominal: 150000
  });

  // Confirm & Reject modals + Toast
  const [confirmTarget, setConfirmTarget] = useState(null);
  const [rejectTarget, setRejectTarget] = useState(null);
  const [rejectReason, setRejectReason] = useState('');
  const [processingAction, setProcessingAction] = useState(false);
  const [toast, setToast] = useState(null);
  const [receiptTarget, setReceiptTarget] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  useEffect(() => {
    fetchData();
  }, [search, selectedStatus, selectedMetode]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [listRes, statsRes] = await Promise.all([
        keuanganService.getAll({ search, status: selectedStatus, metode: selectedMetode }),
        keuanganService.getStats()
      ]);
      if (listRes.success && listRes.data) {
        setTransaksiList(listRes.data);
      }
      if (statsRes.success && statsRes.data) {
        setStats(statsRes.data);
      }
    } catch (err) {
      console.error('Error fetching keuangan:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async (id, status_bayar, customCatatan) => {
    setProcessingAction(true);
    try {
      const res = await keuanganService.updateStatus(id, {
        status_bayar,
        catatan:
          customCatatan ||
          (status_bayar === 'lunas'
            ? 'Pembayaran telah divalidasi oleh kasir.'
            : 'Bukti transfer ditolak.')
      });
      if (res?.data) {
        setTransaksiList(prev => prev.map(item => (item.id === id ? { ...item, ...res.data } : item)));
      }
      await fetchData();
      if (isProofModalOpen) setIsProofModalOpen(false);
      setConfirmTarget(null);
      setRejectTarget(null);
      setRejectReason('');
      showToast(
        status_bayar === 'lunas'
          ? 'Pembayaran berhasil divalidasi menjadi Lunas.'
          : 'Pembayaran berhasil ditolak.'
      );
    } catch (err) {
      alert('Gagal update pembayaran: ' + err.message);
    } finally {
      setProcessingAction(false);
    }
  };

  const handleManualSubmit = async (e) => {
    e.preventDefault();
    if (!manualForm.no_pendaftaran) {
      alert('Harap isi nomor pendaftaran siswa.');
      return;
    }
    setSubmittingManual(true);
    try {
      const res = await keuanganService.create({
        no_pendaftaran: manualForm.no_pendaftaran,
        jenis_biaya: manualForm.jenis_biaya,
        nominal: Number(manualForm.nominal),
        metode_pembayaran: 'Tunai'
      });
      alert(res.message || 'Pembayaran tunai berhasil dicatat dan masuk ke pembukuan.');
      setIsManualModalOpen(false);
      setManualForm({
        no_pendaftaran: '',
        jenis_biaya: 'Formulir Pendaftaran',
        nominal: 150000
      });
      fetchData();
    } catch (err) {
      alert('Gagal mencatat pembayaran: ' + err.message);
    } finally {
      setSubmittingManual(false);
    }
  };

  const formatRupiah = (number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(number);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Keuangan & Pembayaran PPDB
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Verifikasi mutasi biaya pendaftaran formulir, daftar ulang, dan status invoice calon siswa.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Button
            variant="secondary"
            size="md"
            icon={Download}
            onClick={() => alert('Mengunduh laporan keuangan PPDB format Excel/CSV.')}
          >
            Export Laporan
          </Button>
          <Button
            variant="primary"
            size="md"
            icon={Plus}
            onClick={() => setIsManualModalOpen(true)}
          >
            Catat Pembayaran Tunai
          </Button>
        </div>
      </div>

      {/* 4 Financial Stat Cards (Figma Screen 9) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Penerimaan"
          value={formatRupiah(stats.totalPenerimaan || 1500000)}
          subtitle="Pemasukan sah terverifikasi"
          trend="+18.4%"
          trendType="up"
          icon={Receipt}
          colorScheme="blue"
        />
        <StatCard
          title="Pembayaran Lunas"
          value={`${stats.lunasCount} Transaksi`}
          subtitle="Dana telah diterima"
          trend="Terverifikasi"
          trendType="up"
          icon={CheckCircle2}
          colorScheme="emerald"
        />
        <StatCard
          title="Menunggu Konfirmasi"
          value={`${stats.pendingCount} Tagihan`}
          subtitle="Perlu validasi mutasi"
          trend="Antrean kasir"
          trendType="down"
          icon={Clock}
          colorScheme="amber"
        />
        <StatCard
          title="Belum Bayar"
          value={`${stats.belumBayarCount} Siswa`}
          subtitle="Menunggu pembayaran siswa"
          icon={AlertCircle}
          colorScheme="rose"
        />
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-sm grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
        <div className="md:col-span-6 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            placeholder="Cari berdasarkan nomor invoice, nama siswa, atau no. pendaftaran..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 focus:bg-white"
          />
        </div>

        <div className="md:col-span-3">
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
          >
            <option value="Semua">Semua Status</option>
            <option value="lunas">Lunas</option>
            <option value="menunggu_verifikasi">Menunggu Konfirmasi</option>
            <option value="ditolak">Ditolak</option>
            <option value="belum_bayar">Belum Bayar</option>
          </select>
        </div>

        <div className="md:col-span-3">
          <select
            value={selectedMetode}
            onChange={(e) => setSelectedMetode(e.target.value)}
            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
          >
            <option value="Semua">Semua Metode</option>
            <option value="Transfer Bank">Transfer Bank</option>
            <option value="QRIS">QRIS</option>
            <option value="Virtual Account">Virtual Account</option>
            <option value="Tunai">Tunai</option>
          </select>
        </div>
      </div>

      {/* Transactions Table (Figma Screen 9) */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50/80 text-slate-500 font-semibold border-b border-slate-100">
              <tr>
                <th className="py-3 px-6">Invoice</th>
                <th className="py-3 px-6">Nama Siswa</th>
                <th className="py-3 px-6">Kategori Biaya</th>
                <th className="py-3 px-6">Nominal</th>
                <th className="py-3 px-6">Metode & Bank</th>
                <th className="py-3 px-6">Bukti Slip</th>
                <th className="py-3 px-6">Status</th>
                <th className="py-3 px-6 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-400">
                    Memuat transaksi pembayaran...
                  </td>
                </tr>
              ) : transaksiList.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-400">
                    Tidak ada transaksi dalam filter ini.
                  </td>
                </tr>
              ) : (
                transaksiList.map((t) => (
                  <tr key={t.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3.5 px-6 font-mono font-medium text-slate-700">
                      {t.invoice_no}
                    </td>

                    <td className="py-3.5 px-6">
                      <p className="font-semibold text-slate-900 text-xs">{t.nama_siswa}</p>
                      <p className="text-[11px] text-slate-400 font-mono">{t.no_pendaftaran}</p>
                    </td>

                    <td className="py-3.5 px-6 text-slate-600">{t.jenis_biaya}</td>

                    <td className="py-3.5 px-6 font-bold text-slate-900 font-mono">
                      {formatRupiah(t.nominal)}
                    </td>

                    <td className="py-3.5 px-6">
                      <div className="flex items-center gap-1.5 text-slate-700">
                        {t.metode_pembayaran === 'QRIS' ? (
                          <QrCode className="w-3.5 h-3.5 text-blue-600" />
                        ) : t.metode_pembayaran === 'Tunai' ? (
                          <Banknote className="w-3.5 h-3.5 text-emerald-600" />
                        ) : (
                          <Building className="w-3.5 h-3.5 text-indigo-600" />
                        )}
                        <span>{t.bank_tujuan || t.metode_pembayaran}</span>
                      </div>
                    </td>

                    <td className="py-3.5 px-6">
                      {t.bukti_transfer ? (
                        <button
                          onClick={() => {
                            setActiveProof(t);
                            setIsProofModalOpen(true);
                          }}
                          className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-600 hover:text-blue-700 bg-blue-50 px-2.5 py-1 rounded-lg border border-blue-100"
                        >
                          <Eye className="w-3 h-3" />
                          <span>Lihat Slip</span>
                        </button>
                      ) : (
                        <span className="text-[11px] text-slate-400 italic">-</span>
                      )}
                    </td>

                    <td className="py-3.5 px-6">
                      <StatusBadge status={t.status_bayar} />
                      {t.catatan && (
                        <p className="text-[10px] text-slate-400 mt-1 max-w-[190px] truncate" title={t.catatan}>
                          {t.catatan}
                        </p>
                      )}
                    </td>

                    <td className="py-3.5 px-6 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {t.status_bayar === 'menunggu_verifikasi' && Boolean(t.bukti_transfer) ? (
                          <>
                            <button
                              onClick={() => setConfirmTarget(t)}
                              title="Konfirmasi Lunas"
                              className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white font-medium text-[11px] hover:bg-emerald-700 shadow-xs flex items-center gap-1"
                            >
                              <Check className="w-3 h-3" />
                              <span>Validasi</span>
                            </button>
                            <button
                              onClick={() => {
                                setRejectTarget(t);
                                setRejectReason('');
                              }}
                              title="Tolak Pembayaran"
                              className="px-2 py-1 rounded-lg border border-rose-200 text-rose-600 text-[11px] hover:bg-rose-50"
                            >
                              Tolak
                            </button>
                          </>
                        ) : (
                          <button
                            onClick={() => t.status_bayar === 'lunas' && setReceiptTarget(t)}
                            disabled={t.status_bayar !== 'lunas'}
                            title={t.status_bayar === 'lunas' ? 'Cetak Kuitansi' : 'Belum lunas'}
                            className={`p-1.5 rounded-lg border border-slate-200 text-slate-600 ${
                              t.status_bayar === 'lunas'
                                ? 'hover:bg-slate-100 cursor-pointer'
                                : 'opacity-40 cursor-not-allowed'
                            }`}
                          >
                            <Printer className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Slip / Receipt Proof Modal */}
      {activeProof && (
        <Modal
          isOpen={isProofModalOpen}
          onClose={() => setIsProofModalOpen(false)}
          title="Pratinjau Bukti Pembayaran"
          subtitle={`Invoice: ${activeProof.invoice_no} — ${activeProof.nama_siswa}`}
          footer={
            <div className="flex items-center justify-between w-full">
              <span className="text-xs text-slate-500 font-mono font-bold">
                Nominal: {formatRupiah(activeProof.nominal)}
              </span>
              <div className="flex items-center gap-2">
                {activeProof.status_bayar === 'menunggu_verifikasi' && Boolean(activeProof.bukti_transfer) && (
                  <>
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={() => {
                        setRejectTarget(activeProof);
                        setRejectReason('');
                      }}
                    >
                      Tolak
                    </Button>
                    <Button
                      variant="success"
                      size="sm"
                      onClick={() => setConfirmTarget(activeProof)}
                    >
                      Konfirmasi Lunas
                    </Button>
                  </>
                )}
                <Button variant="secondary" size="sm" onClick={() => setIsProofModalOpen(false)}>
                  Tutup
                </Button>
              </div>
            </div>
          }
        >
          <div className="p-4 bg-slate-900 rounded-xl flex items-center justify-center">
            <img
              src={activeProof.bukti_transfer}
              alt="Bukti Transfer"
              className="max-h-[400px] object-contain rounded bg-white"
            />
          </div>
        </Modal>
      )}

      {/* Modal: Konfirmasi Validasi Pembayaran */}
      {confirmTarget && (
        <Modal
          isOpen={Boolean(confirmTarget)}
          onClose={() => setConfirmTarget(null)}
          title="Konfirmasi Validasi Pembayaran"
          subtitle={`${confirmTarget.invoice_no} — ${confirmTarget.nama_siswa}`}
          footer={
            <div className="flex items-center gap-2">
              <Button variant="secondary" size="sm" onClick={() => setConfirmTarget(null)}>
                Batal
              </Button>
              <Button
                variant="success"
                size="sm"
                loading={processingAction}
                onClick={() => handleVerify(confirmTarget.id, 'lunas')}
              >
                Ya, Validasi Lunas
              </Button>
            </div>
          }
        >
          <p className="text-xs text-slate-600">
            Apakah Anda yakin bukti pembayaran sebesar{' '}
            <strong className="text-slate-900">{formatRupiah(confirmTarget.nominal)}</strong> sudah sesuai dan ingin menandai invoice ini sebagai <strong>Lunas</strong>?
          </p>
        </Modal>
      )}

      {/* Modal: Alasan Penolakan Pembayaran */}
      {rejectTarget && (
        <Modal
          isOpen={Boolean(rejectTarget)}
          onClose={() => setRejectTarget(null)}
          title="Tolak Bukti Pembayaran"
          subtitle={`${rejectTarget.invoice_no} — ${rejectTarget.nama_siswa}`}
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!rejectReason.trim()) {
                alert('Alasan penolakan wajib diisi.');
                return;
              }
              handleVerify(rejectTarget.id, 'ditolak', rejectReason.trim());
            }}
            className="space-y-4 text-xs"
          >
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Alasan Penolakan *</label>
              <textarea
                rows={3}
                required
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                placeholder="Contoh: Nominal tidak sesuai atau bukti transfer buram..."
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500/20"
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="secondary" size="sm" onClick={() => setRejectTarget(null)}>
                Batal
              </Button>
              <Button type="submit" variant="danger" size="sm" loading={processingAction}>
                Tolak Pembayaran
              </Button>
            </div>
          </form>
        </Modal>
      )}

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-[100] px-4 py-3 rounded-xl bg-emerald-600 text-white text-xs font-semibold shadow-lg">
          {toast.message}
        </div>
      )}

      {/* Modal: Cetak Kuitansi Pembayaran */}
      <KuitansiModal
        isOpen={Boolean(receiptTarget)}
        onClose={() => setReceiptTarget(null)}
        invoice={receiptTarget}
      />

      {/* Modal: Catat Pembayaran Manual */}
      <Modal
        isOpen={isManualModalOpen}
        onClose={() => setIsManualModalOpen(false)}
        title="Pencatatan Pembayaran Tunai / Manual"
        subtitle="Entri tanda terima pembayaran langsung di loket kasir pendaftaran"
      >
        <form onSubmit={handleManualSubmit} className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Nomor Pendaftaran Siswa *
            </label>
            <input
              type="text"
              required
              value={manualForm.no_pendaftaran}
              onChange={(e) => setManualForm({ ...manualForm, no_pendaftaran: e.target.value })}
              placeholder="misal: PPDB-2025-0001"
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm font-mono focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Jenis Biaya
            </label>
            <select
              value={manualForm.jenis_biaya}
              onChange={(e) => {
                const val = e.target.value;
                setManualForm({
                  ...manualForm,
                  jenis_biaya: val,
                  nominal: val.includes('Daftar Ulang') ? 1250000 : 150000
                });
              }}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            >
              <option value="Formulir Pendaftaran">Formulir Pendaftaran (Rp 150.000)</option>
              <option value="Daftar Ulang & Seragam">Daftar Ulang & Seragam (Rp 1.250.000)</option>
            </select>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Nominal Diterima (Rp) *
            </label>
            <input
              type="number"
              value={manualForm.nominal}
              onChange={(e) => setManualForm({ ...manualForm, nominal: Number(e.target.value) })}
              required
              min="0"
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm font-mono focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            />
          </div>

          <div className="pt-2 flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setIsManualModalOpen(false)}>
              Batal
            </Button>
            <Button variant="primary" type="submit" loading={submittingManual}>
              Simpan & Bukukan Kas
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
