import React, { useEffect, useState } from 'react';
import { GraduationCap, Printer } from 'lucide-react';
import Modal from './common/Modal';
import Button from './common/Button';
import { terbilang } from '../utils/terbilang';
import { pengaturanService } from '../services/pengaturanService';
import { useAuth } from '../context/AuthContext';
import '../styles/print.css';

const DEFAULT_SCHOOL_CONFIG = {
  nama_sekolah: 'SMA Negeri 1 Indonesia Merdeka',
  alamat_lengkap: 'Jl. Pendidikan No. 45, Coblong, Kota Bandung, Jawa Barat',
  telepon_resmi: '(022) 7201948',
  email_resmi: 'info@sman1indonesia.sch.id',
  tahun_ajaran: '2025/2026',
  status_gelombang: 'Gelombang 1',
};

export default function KuitansiModal({ isOpen, onClose, invoice }) {
  const { user } = useAuth();
  const [school, setSchool] = useState(DEFAULT_SCHOOL_CONFIG);

  useEffect(() => {
    if (!isOpen) return;
    pengaturanService
      .get()
      .then((res) => {
        if (res?.success && res.data) {
          setSchool((prev) => ({ ...prev, ...res.data }));
        }
      })
      .catch(() => {
        // Fallback ke DEFAULT_SCHOOL_CONFIG jika role tidak memiliki akses /api/pengaturan
      });
  }, [isOpen]);

  if (!invoice) return null;

  const nominal = Number(invoice.nominal || 0);
  const isBebasBiaya = nominal === 0;
  const formattedNominal = new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
  }).format(nominal);

  const tanggalBayar = invoice.tanggal_bayar
    ? new Date(invoice.tanggal_bayar).toLocaleDateString('id-ID', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
      })
    : '-';

  const tanggalCetak = new Date().toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });

  const metodeInfo = [invoice.metode_pembayaran, invoice.bank_tujuan]
    .filter(Boolean)
    .join(' - ');

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Pratinjau Kuitansi Pembayaran"
      subtitle={`Invoice ${invoice.invoice_no}`}
      maxWidth="max-w-3xl"
      footer={
        <div className="flex items-center justify-end gap-2 no-print">
          <Button variant="secondary" size="sm" onClick={onClose}>
            Tutup
          </Button>
          <Button variant="primary" size="sm" icon={Printer} onClick={() => window.print()}>
            Cetak
          </Button>
        </div>
      }
    >
      <div
        id="kuitansi-print-area"
        className="bg-white border border-slate-300 rounded-xl p-6 text-slate-900 relative overflow-hidden"
      >
        {/* 1. Kop Sekolah */}
        <div className="flex items-center gap-4 pb-3 border-b-2 border-slate-800">
          <div className="w-12 h-12 rounded-xl bg-blue-700 text-white flex items-center justify-center shrink-0">
            <GraduationCap className="w-7 h-7" />
          </div>
          <div className="min-w-0">
            <h2 className="text-base font-extrabold uppercase tracking-wide text-slate-900">
              {school.nama_sekolah}
            </h2>
            <p className="text-[11px] text-slate-600">{school.alamat_lengkap}</p>
            <p className="text-[11px] text-slate-600">
              Telp: {school.telepon_resmi} | Email: {school.email_resmi}
            </p>
          </div>
        </div>

        {/* 2. Judul + Nomor Kuitansi + Tanggal Bayar */}
        <div className="flex items-start justify-between mt-4 mb-4">
          <div>
            <h3 className="text-sm font-extrabold tracking-wider uppercase text-slate-900">
              KUITANSI PEMBAYARAN
            </h3>
            <p className="text-xs font-mono font-semibold text-slate-700 mt-0.5">
              No. {invoice.invoice_no}
            </p>
          </div>
          <div className="text-right text-xs text-slate-600">
            <span className="block text-[10px] uppercase tracking-wider text-slate-400">
              Tanggal Bayar
            </span>
            <span className="font-semibold text-slate-800">{tanggalBayar}</span>
          </div>
        </div>

        {/* 3. Tabel Rincian */}
        <table className="w-full text-xs border border-slate-200">
          <tbody className="divide-y divide-slate-200">
            <tr>
              <td className="py-2 px-3 bg-slate-50 font-semibold text-slate-600 w-44">
                Telah terima dari
              </td>
              <td className="py-2 px-3 font-bold text-slate-900">{invoice.nama_siswa || '-'}</td>
            </tr>
            <tr>
              <td className="py-2 px-3 bg-slate-50 font-semibold text-slate-600">
                No. pendaftaran
              </td>
              <td className="py-2 px-3 font-mono text-slate-800">
                {invoice.no_pendaftaran || '-'}
              </td>
            </tr>
            <tr>
              <td className="py-2 px-3 bg-slate-50 font-semibold text-slate-600">
                Untuk pembayaran
              </td>
              <td className="py-2 px-3 text-slate-800">
                {invoice.jenis_biaya || '-'}, T.A {school.tahun_ajaran}, {school.status_gelombang}
              </td>
            </tr>
            <tr>
              <td className="py-2 px-3 bg-slate-50 font-semibold text-slate-600">Metode</td>
              <td className="py-2 px-3 text-slate-800">{metodeInfo || '-'}</td>
            </tr>
            <tr>
              <td className="py-2 px-3 bg-slate-50 font-semibold text-slate-600">Jumlah</td>
              <td className="py-2 px-3 font-bold text-slate-900 font-mono">
                {isBebasBiaya ? 'Bebas Biaya (Afirmasi KIP/PIP)' : formattedNominal}
              </td>
            </tr>
            <tr>
              <td className="py-2 px-3 bg-slate-50 font-semibold text-slate-600">Terbilang</td>
              <td className="py-2 px-3 italic capitalize text-slate-800">
                {isBebasBiaya ? 'nol rupiah' : terbilang(nominal)}
              </td>
            </tr>
          </tbody>
        </table>

        {/* 4 & 5. Stempel LUNAS + Footer Tanda Tangan */}
        <div className="mt-5 flex items-end justify-between gap-4">
          <div className="space-y-2">
            <div className="inline-block border-4 border-emerald-600 text-emerald-600 px-4 py-1 rounded-md font-black tracking-widest text-sm uppercase -rotate-6 select-none">
              LUNAS
            </div>
            <p className="text-[10px] text-slate-400 italic max-w-xs">
              Kuitansi sah tanpa tanda tangan basah jika dicetak dari sistem.
            </p>
          </div>

          <div className="text-center text-xs min-w-[180px]">
            <p className="text-slate-600">Bandung, {tanggalCetak}</p>
            <p className="font-semibold text-slate-800 mt-0.5">Petugas Keuangan</p>
            <div className="h-10" />
            <p className="font-bold text-slate-900 border-t border-slate-300 pt-1">
              {user?.name || 'Petugas Keuangan'}
            </p>
          </div>
        </div>
      </div>
    </Modal>
  );
}
