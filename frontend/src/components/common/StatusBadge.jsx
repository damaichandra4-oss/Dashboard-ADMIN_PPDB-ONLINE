import React from 'react';

export default function StatusBadge({ status, type = 'verifikasi', className = '' }) {
  if (!status) return null;

  const config = {
    // Status Verifikasi
    terverifikasi: { label: 'Terverifikasi', bg: 'bg-emerald-50 text-emerald-700 border-emerald-200', dot: 'bg-emerald-500' },
    menunggu: { label: 'Menunggu', bg: 'bg-amber-50 text-amber-700 border-amber-200', dot: 'bg-amber-500' },
    revisi: { label: 'Perlu Revisi', bg: 'bg-blue-50 text-blue-700 border-blue-200', dot: 'bg-blue-500' },
    ditolak: { label: 'Ditolak', bg: 'bg-rose-50 text-rose-700 border-rose-200', dot: 'bg-rose-500' },

    // Status Pembayaran
    lunas: { label: 'Lunas', bg: 'bg-emerald-50 text-emerald-700 border-emerald-200', dot: 'bg-emerald-500' },
    menunggu_verifikasi: { label: 'Menunggu Konfirmasi', bg: 'bg-amber-50 text-amber-700 border-amber-200', dot: 'bg-amber-500' },
    belum_bayar: { label: 'Belum Bayar', bg: 'bg-slate-100 text-slate-600 border-slate-200', dot: 'bg-slate-400' },
    dibatalkan: { label: 'Dibatalkan', bg: 'bg-rose-50 text-rose-700 border-rose-200', dot: 'bg-rose-500' },

    // Status Kelulusan
    lolos: { label: 'Lolos Seleksi', bg: 'bg-emerald-50 text-emerald-700 border-emerald-200', dot: 'bg-emerald-500' },
    cadangan: { label: 'Cadangan', bg: 'bg-amber-50 text-amber-700 border-amber-200', dot: 'bg-amber-500' },
    tidak_lolos: { label: 'Tidak Lolos', bg: 'bg-rose-50 text-rose-700 border-rose-200', dot: 'bg-rose-500' },
    proses: { label: 'Dalam Proses', bg: 'bg-blue-50 text-blue-700 border-blue-200', dot: 'bg-blue-500' },

    // Status Jalur / Umum
    aktif: { label: 'Aktif', bg: 'bg-emerald-50 text-emerald-700 border-emerald-200', dot: 'bg-emerald-500' },
    tutup: { label: 'Ditutup', bg: 'bg-slate-100 text-slate-600 border-slate-200', dot: 'bg-slate-400' },
    publish: { label: 'Publikasi', bg: 'bg-emerald-50 text-emerald-700 border-emerald-200', dot: 'bg-emerald-500' },
    draft: { label: 'Draft', bg: 'bg-slate-100 text-slate-600 border-slate-200', dot: 'bg-slate-400' },
    valid: { label: 'Valid', bg: 'bg-emerald-50 text-emerald-700 border-emerald-200', dot: 'bg-emerald-500' },
    perlu_revisi: { label: 'Perlu Revisi', bg: 'bg-amber-50 text-amber-700 border-amber-200', dot: 'bg-amber-500' },
    tidak_valid: { label: 'Tidak Valid', bg: 'bg-rose-50 text-rose-700 border-rose-200', dot: 'bg-rose-500' },
  };

  const current = config[String(status).toLowerCase()] || {
    label: status,
    bg: 'bg-slate-100 text-slate-700 border-slate-200',
    dot: 'bg-slate-500'
  };

  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${current.bg} ${className}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${current.dot}`}></span>
      {current.label}
    </span>
  );
}
