import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search, ZoomIn, ZoomOut, RotateCw, ExternalLink, Download,
  Check, X, AlertTriangle, User, GraduationCap, FileText,
  School, Star, Navigation, ChevronRight, RefreshCw, Clock,
  CheckCircle2, XCircle, Users
} from 'lucide-react';
import { pendaftarService } from '../services/pendaftarService';
import Modal from '../components/common/Modal';
import Button from '../components/common/Button';

/* ─── Design tokens ────────────────────────────────────────────────────────── */
const nm = {
  bg: '#E0E5EC',
  card: 'rgba(255,255,255,0.004)',
  shadow: '6px 6px 12px #A3B1C6, -6px -6px 12px #FFFFFF',
  shadowInset: 'inset 3px 3px 6px #A3B1C6, inset -3px -3px 6px #FFFFFF',
};

/* ─── Status helpers ───────────────────────────────────────────────────────── */
const STATUS_MAP = {
  menunggu:     { label: 'Menunggu',     color: '#BF5503', bg: '#FFF4E5' },
  terverifikasi:{ label: 'Terverifikasi',color: '#006D40', bg: '#E6F4EE' },
  revisi:       { label: 'Revisi',       color: '#994200', bg: '#FFF0E0' },
  ditolak:      { label: 'Ditolak',      color: '#BA1A1A', bg: '#FDECEA' },
};

function StatusPill({ status, small }) {
  const s = STATUS_MAP[status] || STATUS_MAP.menunggu;
  return (
    <span
      className={`inline-flex items-center gap-1.5 font-semibold rounded-full ${small ? 'text-[10px] px-2 py-0.5' : 'text-xs px-2.5 py-1'}`}
      style={{ color: s.color, background: s.bg }}>
      <span className="w-1.5 h-1.5 rounded-full inline-block" style={{ background: s.color }} />
      {s.label}
    </span>
  );
}

function DocStatusPill({ status }) {
  if (status === 'valid')
    return <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold" style={{ background: '#E6F4EE', color: '#006D40' }}>✓ Valid</span>;
  if (status === 'perlu_revisi')
    return <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold" style={{ background: '#FFF0E0', color: '#994200' }}>⚠ Periksa Ulang</span>;
  return <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold" style={{ background: '#F0F4F8', color: '#717782' }}>· Menunggu</span>;
}

/* ─── DocToggle Cocok / Tidak ─────────────────────────────────────────────── */
function DocToggle({ docIdx, current, onSelect, disabled }) {
  return (
    <div className="flex rounded-xl overflow-hidden border border-slate-200">
      {[['valid', 'Cocok', '#006D40', '#E6F4EE'], ['perlu_revisi', 'Tidak', '#994200', '#FFF0E0']].map(([val, label, col, bg]) => {
        const isActive = current === val;
        return (
          <button key={val}
            type="button"
            disabled={disabled}
            onClick={() => onSelect(docIdx, val)}
            className={`px-3 py-1.5 text-[11px] font-bold transition-all disabled:opacity-50 ${
              isActive ? 'ring-1 ring-inset ring-black/10' : ''
            }`}
            style={{ background: isActive ? bg : 'white', color: isActive ? col : '#888', borderRight: val === 'valid' ? '1px solid #e2e8f0' : undefined }}>
            {label}
          </button>
        );
      })}
    </div>
  );
}

/* ─── NM Button ───────────────────────────────────────────────────────────── */
function NmBtn({ children, color, bg, onClick, loading, icon: Icon, disabled }) {
  return (
    <button onClick={onClick} disabled={loading || disabled}
      className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-2xl text-sm font-bold transition-all active:scale-95 disabled:opacity-50"
      style={{ background: bg || 'white', color, boxShadow: nm.shadow }}>
      {loading
        ? <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" /></svg>
        : Icon && <Icon className="w-4 h-4" />}
      <span>{children}</span>
    </button>
  );
}

/* ══════════════════════════════════════════════════════════════════════════════
   MAIN COMPONENT
══════════════════════════════════════════════════════════════════════════════ */
export default function VerifikasiBerkas() {
  /* List state */
  const [pendaftarList, setPendaftarList] = useState([]);
  const [listLoading, setListLoading]     = useState(true);
  const [activeTab, setActiveTab]         = useState('menunggu');
  const [search, setSearch]               = useState('');

  /* Detail state */
  const [selected, setSelected]           = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [docStatuses, setDocStatuses]     = useState({});
  const [docReasons, setDocReasons]       = useState({});
  const [editingReasonIdx, setEditingReasonIdx] = useState(null);
  const [reasonDraft, setReasonDraft]     = useState('');
  const [verdictNote, setVerdictNote]     = useState('');
  const [selectedDocIdx, setSelectedDocIdx] = useState(0);
  const [zoom, setZoom]                   = useState(1);
  const [rotation, setRotation]           = useState(0);
  const [submitting, setSubmitting]       = useState(false);
  const [toast, setToast]                 = useState(null);
  const [confirmVerifyOpen, setConfirmVerifyOpen] = useState(false);
  const [rejectModalOpen, setRejectModalOpen]     = useState(false);
  const [rejectReason, setRejectReason]           = useState('');
  const selectedIdRef = React.useRef(null);

  useEffect(() => {
    selectedIdRef.current = selected?.id || null;
  }, [selected]);

  /* ── Load detail ──────────────────────────────────────────────────────── */
  const loadDetail = useCallback(async (id) => {
    setDetailLoading(true);
    try {
      const res = await pendaftarService.getById(id);
      if (res.success && res.data) {
        const data = res.data;
        setSelected(data);
        setSelectedDocIdx(0);
        setZoom(1); setRotation(0);
        setVerdictNote(data.catatan_verifikasi || '');
        const init = {};
        const initReasons = {};
        (data.berkas || []).forEach((b, i) => {
          init[i] = b.status || 'menunggu';
          const alasanVal = b.alasan || (b.status === 'perlu_revisi' ? b.catatan : '');
          if (alasanVal) initReasons[i] = alasanVal;
        });
        setDocStatuses(init);
        setDocReasons(initReasons);
        setEditingReasonIdx(null);
        setReasonDraft('');
      }
    } catch (e) { console.error(e); }
    finally { setDetailLoading(false); }
  }, []);

  /* ── Fetch list ─────────────────────────────────────────────────────────── */
  const fetchList = useCallback(async () => {
    setListLoading(true);
    try {
      const statusParam = activeTab === 'semua' ? '' : activeTab;
      const res = await pendaftarService.getAll({ status: statusParam, search });
      if (res.success && res.data) {
        setPendaftarList(res.data);
        if (res.data.length === 0) {
          setSelected(null);
          setDocStatuses({});
          setVerdictNote('');
        } else {
          const currentId = selectedIdRef.current;
          if (!currentId || !res.data.find(p => p.id === currentId)) {
            loadDetail(res.data[0].id);
          }
        }
      }
    } catch (e) { console.error(e); }
    finally { setListLoading(false); }
  }, [activeTab, search, loadDetail]);

  useEffect(() => { fetchList(); }, [fetchList]);

  /* ── Toast helper ─────────────────────────────────────────────────────── */
  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  /* ── Handle action buttons ────────────────────────────────────────────── */
  const handleAction = async (statusVerifikasi, customNote = '') => {
    if (!selected) return;
    const berkasList = selected.berkas || [];

    if (statusVerifikasi === 'revisi') {
      const missingIdx = berkasList.findIndex(
        (_, idx) => docStatuses[idx] === 'perlu_revisi' && !(docReasons[idx] || '').trim()
      );
      if (missingIdx !== -1) {
        setEditingReasonIdx(missingIdx);
        setReasonDraft('');
        showToast('Harap isi alasan untuk berkas yang ditandai "Tidak".', 'error');
        return;
      }
    }

    setSubmitting(true);
    try {
      const berkasPayload = berkasList.map((b, idx) => {
        const st = docStatuses[idx] || b.status || 'menunggu';
        const reason = (docReasons[idx] || '').trim();
        return {
          id: b.id,
          jenis: b.jenis,
          status: st,
          alasan: st === 'perlu_revisi' ? reason : '',
          catatan: st === 'perlu_revisi' ? (reason || 'Perlu perbaikan berkas') : 'Berkas valid',
        };
      });

      const revisiSummary = berkasPayload
        .filter(b => b.status === 'perlu_revisi' && b.alasan)
        .map(b => `${b.jenis}: ${b.alasan}`)
        .join('; ');

      const finalNote =
        customNote ||
        verdictNote ||
        (statusVerifikasi === 'terverifikasi'
          ? 'Seluruh berkas lengkap dan sah.'
          : statusVerifikasi === 'revisi'
          ? (revisiSummary || 'Mohon perbaiki berkas yang ditandai.')
          : 'Pendaftaran ditolak.');

      await pendaftarService.updateStatus(selected.id, {
        status_verifikasi: statusVerifikasi,
        catatan_verifikasi: finalNote,
        berkas: berkasPayload,
      });

      const labels = {
        terverifikasi: 'Terverifikasi!',
        revisi: 'Diminta perbaikan berkas.',
        ditolak: 'Pendaftaran ditolak.',
      };
      showToast(`${selected.nama_lengkap}: ${labels[statusVerifikasi]}`);
      setConfirmVerifyOpen(false);
      setRejectModalOpen(false);
      setRejectReason('');
      await fetchList();
    } catch (e) { showToast('Gagal: ' + e.message, 'error'); }
    finally { setSubmitting(false); }
  };

  /* ── Handle direct toggle Cocok / Tidak ──────────────────────────────── */
  const handleToggleDoc = async (docIdx, newStatus) => {
    if (!selected) return;
    const doc = (selected.berkas || [])[docIdx];
    if (!doc) return;

    if (newStatus === 'perlu_revisi') {
      setDocStatuses(prev => ({ ...prev, [docIdx]: 'perlu_revisi' }));
      setEditingReasonIdx(docIdx);
      setReasonDraft(docReasons[docIdx] || '');
      return;
    }

    try {
      await pendaftarService.updateBerkas(selected.id, doc.id, {
        status: 'valid',
        catatan: 'Berkas valid',
      });
      setDocStatuses(prev => ({ ...prev, [docIdx]: 'valid' }));
      setDocReasons(prev => {
        const copy = { ...prev };
        delete copy[docIdx];
        return copy;
      });
      if (editingReasonIdx === docIdx) setEditingReasonIdx(null);
      showToast(`Berkas "${doc.nama || doc.jenis}" ditandai Cocok.`);
    } catch (e) {
      showToast('Gagal update berkas: ' + e.message, 'error');
    }
  };

  const handleSaveDocReason = async (docIdx) => {
    if (!selected) return;
    const doc = (selected.berkas || [])[docIdx];
    const trimmed = reasonDraft.trim();
    if (!trimmed) {
      showToast('Alasan penolakan berkas wajib diisi.', 'error');
      return;
    }
    try {
      await pendaftarService.updateBerkas(selected.id, doc.id, {
        status: 'perlu_revisi',
        catatan: trimmed,
      });
      setDocStatuses(prev => ({ ...prev, [docIdx]: 'perlu_revisi' }));
      setDocReasons(prev => ({ ...prev, [docIdx]: trimmed }));
      setEditingReasonIdx(null);
      setReasonDraft('');
      showToast(`Alasan berkas "${doc.nama || doc.jenis}" disimpan.`);
    } catch (e) {
      showToast('Gagal simpan alasan: ' + e.message, 'error');
    }
  };

  /* ── Derived ──────────────────────────────────────────────────────────── */
  const deriveStudentStatus = (berkasList, statusMap, currentStatus) => {
    if (currentStatus === 'ditolak') return 'ditolak';
    if (!berkasList || berkasList.length === 0) return 'menunggu';
    const statuses = berkasList.map((b, i) => statusMap[i] || b.status || 'menunggu');
    if (statuses.some((s) => s === 'perlu_revisi' || s === 'tidak_valid')) return 'revisi';
    if (statuses.every((s) => s === 'valid')) return 'terverifikasi';
    return 'menunggu';
  };

  const berkas     = selected?.berkas || [];
  const activeDoc  = berkas[selectedDocIdx] || berkas[0];
  const validCount = berkas.filter((b, i) => (docStatuses[i] || b.status || 'menunggu') === 'valid').length;
  const allDocsValid = berkas.length > 0 && validCount === berkas.length;
  const hasRejectedDoc = berkas.some((b, i) => (docStatuses[i] || b.status || 'menunggu') === 'perlu_revisi');
  const derivedStatus = deriveStudentStatus(berkas, docStatuses, selected?.status_verifikasi);
  const isFinalStatus = derivedStatus === 'terverifikasi' || derivedStatus === 'ditolak';

  /* ── Count by status (badge di tab) ─────────────────────────────────── */
  const counts = pendaftarList.reduce((acc, p) => {
    acc[p.status_verifikasi] = (acc[p.status_verifikasi] || 0) + 1;
    return acc;
  }, {});

  return (
    <div style={{ background: nm.bg }} className="min-h-screen -m-4 sm:-m-6 lg:-m-8 flex flex-col">

      {/* ── Toast ─────────────────────────────────────────────────────────── */}
      <AnimatePresence>
        {toast && (
          <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
            className="fixed top-4 left-1/2 -translate-x-1/2 z-[100] px-5 py-3 rounded-2xl text-sm font-semibold shadow-xl"
            style={{ background: toast.type === 'error' ? '#FDECEA' : '#E6F4EE', color: toast.type === 'error' ? '#BA1A1A' : '#006D40', boxShadow: nm.shadow }}>
            {toast.msg}
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Header ────────────────────────────────────────────────────────── */}
      <div className="px-4 sm:px-6 pt-4 pb-3 flex items-center justify-between gap-3 flex-wrap">
        <div>
          <h1 className="text-lg font-bold" style={{ color: '#171C21' }}>Verifikasi Berkas Pendaftar</h1>
          <p className="text-xs" style={{ color: '#717782' }}>Tinjau dokumen dan tentukan status setiap pendaftar</p>
        </div>
        {/* Queue badge */}
        <div className="flex items-center gap-2 px-3 py-2 rounded-xl" style={{ background: '#FFF4E5', boxShadow: nm.shadowInset }}>
          <Clock className="w-3.5 h-3.5" style={{ color: '#BF5503' }} />
          <span className="text-xs font-semibold" style={{ color: '#BF5503' }}>
            {counts.menunggu || 0} Antrian Menunggu
          </span>
        </div>
      </div>

      {/* ── Main 2-Panel Layout ─────────────────────────────────────────── */}
      <div className="flex flex-1 overflow-hidden px-4 sm:px-6 pb-4 gap-4">

        {/* ══ LEFT PANEL: Queue List ══════════════════════════════════════ */}
        <div className="w-72 shrink-0 flex flex-col gap-3" style={{ minWidth: 240 }}>

          {/* Search & filter */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-2 px-3 py-2 rounded-xl" style={{ boxShadow: nm.shadowInset, background: nm.card }}>
              <Search className="w-3.5 h-3.5 shrink-0" style={{ color: '#717782' }} />
              <input value={search} onChange={e => setSearch(e.target.value)}
                placeholder="Cari nama, NISN..."
                className="bg-transparent text-xs outline-none w-full" style={{ color: '#171C21' }} />
            </div>

            {/* Tab filter */}
            <div className="flex rounded-xl overflow-hidden" style={{ boxShadow: nm.shadow, background: nm.card }}>
              {[
                { key: 'menunggu', label: 'Menunggu' },
                { key: 'revisi',   label: 'Revisi' },
                { key: 'semua',    label: 'Semua' },
              ].map(t => (
                <button key={t.key} onClick={() => setActiveTab(t.key)}
                  className="flex-1 py-2 text-[11px] font-semibold transition-all"
                  style={{
                    background: activeTab === t.key ? nm.card : 'transparent',
                    boxShadow: activeTab === t.key ? nm.shadowInset : 'none',
                    color: activeTab === t.key ? '#171C21' : '#717782',
                  }}>
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {/* Scrollable list */}
          <div className="flex-1 overflow-y-auto flex flex-col gap-2 pr-1" style={{ maxHeight: 'calc(100vh - 220px)' }}>
            {listLoading ? (
              <div className="flex items-center justify-center py-12">
                <RefreshCw className="w-5 h-5 animate-spin" style={{ color: '#A3B1C6' }} />
              </div>
            ) : pendaftarList.length === 0 ? (
              <div className="text-center py-12 px-3">
                <Users className="w-8 h-8 mx-auto mb-2" style={{ color: '#A3B1C6' }} />
                <p className="text-xs font-semibold" style={{ color: '#414751' }}>Data sudah kosong</p>
                <p className="text-[11px] mt-1" style={{ color: '#717782' }}>Tidak ada antrian pada tab ini</p>
              </div>
            ) : (
              pendaftarList.map(p => {
                const isActive = selected?.id === p.id;
                return (
                  <motion.div key={p.id} whileHover={{ scale: 1.01 }}
                    onClick={() => loadDetail(p.id)}
                    className="cursor-pointer p-3 rounded-2xl flex items-center gap-3 transition-all"
                    style={{
                      boxShadow: isActive ? nm.shadowInset : nm.shadow,
                      background: nm.card,
                      borderLeft: isActive ? '3px solid #005EA1' : '3px solid transparent',
                    }}>
                    <img
                      src={p.foto_profil || `https://ui-avatars.com/api/?name=${encodeURIComponent(p.nama_lengkap)}&background=E0E5EC&color=005EA1&size=40`}
                      alt={p.nama_lengkap}
                      className="w-10 h-10 rounded-xl object-cover shrink-0"
                      style={{ boxShadow: nm.shadowInset }} />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold truncate" style={{ color: '#171C21' }}>{p.nama_lengkap}</p>
                      <p className="text-[10px] font-mono truncate" style={{ color: '#717782' }}>{p.no_pendaftaran}</p>
                      <p className="text-[10px] truncate" style={{ color: '#005EA1' }}>{p.jalur_nama}</p>
                    </div>
                    <div className="shrink-0">
                      <StatusPill status={p.status_verifikasi} small />
                    </div>
                  </motion.div>
                );
              })
            )}
          </div>
        </div>

        {/* ══ RIGHT PANEL: Detail Verifikasi ═══════════════════════════════ */}
        <div className="flex-1 overflow-y-auto" style={{ maxHeight: 'calc(100vh - 160px)' }}>
          {detailLoading ? (
            <div className="flex items-center justify-center h-64">
              <RefreshCw className="w-6 h-6 animate-spin" style={{ color: '#005EA1' }} />
            </div>
          ) : !selected || pendaftarList.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-72 gap-3 rounded-2xl p-6" style={{ boxShadow: nm.shadow, background: nm.card }}>
              <div className="w-16 h-16 rounded-2xl flex items-center justify-center" style={{ boxShadow: nm.shadowInset }}>
                <CheckCircle2 className="w-7 h-7" style={{ color: '#006D40' }} />
              </div>
              <p className="text-base font-bold" style={{ color: '#171C21' }}>Data sudah kosong</p>
              <p className="text-xs text-center max-w-sm" style={{ color: '#717782' }}>
                {pendaftarList.length === 0
                  ? 'Semua pendaftar pada kategori ini sudah selesai diverifikasi atau belum ada antrian baru.'
                  : 'Pilih pendaftar dari daftar untuk mulai verifikasi.'}
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-4 pb-4">

              {/* ── Profile header ───────────────────────────────────────── */}
              <div className="flex items-center gap-4 px-5 py-4 rounded-2xl" style={{ boxShadow: nm.shadow, background: nm.card }}>
                <div style={{ boxShadow: nm.shadowInset, borderRadius: 14, padding: 5 }}>
                  <img
                    src={selected.foto_profil || `https://ui-avatars.com/api/?name=${encodeURIComponent(selected.nama_lengkap)}&background=E0E5EC&color=005EA1&size=64`}
                    alt={selected.nama_lengkap}
                    className="w-14 h-14 object-cover rounded-xl" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="text-lg font-bold" style={{ color: '#171C21' }}>{selected.nama_lengkap}</h2>
                    <StatusPill status={derivedStatus} />
                  </div>
                  <div className="flex items-center gap-3 text-xs mt-1 flex-wrap" style={{ color: '#414751' }}>
                    <span><strong>NISN:</strong> {selected.nisn}</span>
                    <span>|</span>
                    <span><strong>Jalur:</strong> {selected.jalur_nama}</span>
                    <span>|</span>
                    <span><strong>Asal:</strong> {selected.asal_sekolah}</span>
                  </div>
                </div>
                {/* Metrics */}
                <div className="flex gap-3 shrink-0">
                  <div className="px-3 py-2 rounded-xl text-center" style={{ boxShadow: nm.shadowInset, background: nm.card }}>
                    <p className="text-[10px]" style={{ color: '#414751' }}>Jarak</p>
                    <p className="text-sm font-bold" style={{ color: '#005EA1' }}>{selected.jarak_sekolah_m}m</p>
                  </div>
                  <div className="px-3 py-2 rounded-xl text-center" style={{ boxShadow: nm.shadowInset, background: nm.card }}>
                    <p className="text-[10px]" style={{ color: '#414751' }}>Nilai</p>
                    <p className="text-sm font-bold" style={{ color: '#006D40' }}>{selected.nilai_rata_rata}</p>
                  </div>
                </div>
              </div>

              {/* ── 2-col: Biodata + Berkas ───────────────────────────────── */}
              <div className="grid grid-cols-12 gap-4">

                {/* Biodata */}
                <div className="col-span-12 lg:col-span-4 flex flex-col gap-4">

                  {/* Identitas */}
                  <div className="p-5 rounded-2xl" style={{ boxShadow: nm.shadow, background: nm.card }}>
                    <div className="flex items-center gap-2 mb-3">
                      <User className="w-4 h-4" style={{ color: '#005EA1' }} />
                      <h3 className="text-sm font-semibold" style={{ color: '#171C21' }}>Identitas Siswa</h3>
                    </div>
                    {[
                      ['NIK', selected.nik],
                      ['Jenis Kelamin', selected.jenis_kelamin === 'L' ? 'Laki-laki' : 'Perempuan'],
                      ['Agama', selected.agama],
                      ['Tempat Lahir', selected.tempat_lahir],
                    ].map(([k, v]) => (
                      <div key={k} className="flex justify-between py-1.5 border-b border-slate-100 last:border-0">
                        <span className="text-xs" style={{ color: '#717782' }}>{k}</span>
                        <span className="text-xs font-semibold" style={{ color: '#171C21' }}>{v || '-'}</span>
                      </div>
                    ))}
                    <div className="mt-2">
                      <p className="text-xs" style={{ color: '#717782' }}>Alamat</p>
                      <p className="text-xs font-semibold mt-0.5" style={{ color: '#171C21' }}>{selected.alamat || '-'}</p>
                    </div>
                  </div>

                  {/* Orang tua */}
                  <div className="p-5 rounded-2xl" style={{ boxShadow: nm.shadow, background: nm.card }}>
                    <div className="flex items-center gap-2 mb-3">
                      <User className="w-4 h-4" style={{ color: '#005EA1' }} />
                      <h3 className="text-sm font-semibold" style={{ color: '#171C21' }}>Data Orang Tua</h3>
                    </div>
                    {[
                      ['Nama Ayah', selected.orang_tua?.nama_ayah],
                      ['Pekerjaan', selected.orang_tua?.pekerjaan_ayah],
                      ['No. HP', selected.orang_tua?.no_hp_ayah],
                    ].map(([k, v]) => (
                      <div key={k} className="flex justify-between py-1.5 border-b border-slate-100 last:border-0">
                        <span className="text-xs" style={{ color: '#717782' }}>{k}</span>
                        <span className="text-xs font-semibold" style={{ color: '#171C21' }}>{v || '-'}</span>
                      </div>
                    ))}
                  </div>

                  {/* Catatan verifikator */}
                  <div className="p-5 rounded-2xl" style={{ boxShadow: nm.shadow, background: nm.card }}>
                    <div className="flex items-center gap-2 mb-2">
                      <FileText className="w-4 h-4" style={{ color: '#994200' }} />
                      <h3 className="text-sm font-semibold" style={{ color: '#171C21' }}>Catatan Verifikator</h3>
                    </div>
                    <div className="rounded-xl p-3 mb-2" style={{ boxShadow: nm.shadowInset, background: nm.card }}>
                      <textarea rows={4} value={verdictNote}
                        onChange={e => setVerdictNote(e.target.value)}
                        placeholder="Tulis catatan untuk pendaftar (akan dikirim ke siswa bila status revisi/ditolak)..."
                        className="w-full bg-transparent text-xs outline-none resize-none"
                        style={{ color: '#171C21' }} />
                    </div>
                    <button onClick={() => setVerdictNote('')}
                      className="text-xs px-3 py-1.5 rounded-xl"
                      style={{ boxShadow: nm.shadow, background: nm.card, color: '#717782' }}>
                      Hapus Catatan
                    </button>
                  </div>
                </div>

                {/* Berkas + Preview */}
                <div className="col-span-12 lg:col-span-8 flex flex-col gap-4">

                  <div className="p-5 rounded-2xl flex flex-col gap-4" style={{ boxShadow: nm.shadow, background: nm.card }}>
                    {/* Header galeri */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <FileText className="w-4 h-4" style={{ color: '#005EA1' }} />
                        <div>
                          <h3 className="text-sm font-semibold" style={{ color: '#171C21' }}>Galeri Berkas Unggahan</h3>
                          <p className="text-[10px]" style={{ color: '#717782' }}>
                            {validCount} dari {berkas.length} berkas ditandai valid — Klik berkas untuk pratinjau, lalu tandai Cocok/Tidak
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Berkas list */}
                    {berkas.length === 0 ? (
                      <div className="py-8 text-center">
                        <p className="text-xs" style={{ color: '#A3B1C6' }}>Belum ada berkas terunggah untuk pendaftar ini.</p>
                      </div>
                    ) : (
                      <div className="flex flex-col gap-3">
                        {berkas.map((doc, idx) => {
                          const docStatus = docStatuses[idx] || doc.status || 'menunggu';
                          const isSelected = selectedDocIdx === idx;
                          return (
                            <motion.div key={idx} whileHover={{ scale: 1.004 }}
                              className="rounded-2xl overflow-hidden cursor-pointer"
                              style={{
                                boxShadow: isSelected ? nm.shadowInset : nm.shadow,
                                background: nm.card,
                                borderLeft: docStatus === 'perlu_revisi' ? '4px solid #994200' : docStatus === 'valid' ? '4px solid #006D40' : '4px solid transparent',
                              }}
                              onClick={() => setSelectedDocIdx(idx)}>
                              <div className="flex items-center px-4 py-3">
                                {/* Thumbnail */}
                                <div className="shrink-0 mr-3 rounded-xl overflow-hidden flex items-center justify-center bg-slate-200/70" style={{ width: 56, height: 72, boxShadow: nm.shadowInset }}>
                                  {doc.file_url ? (
                                    <img src={doc.file_url} alt={doc.nama} className="w-full h-full object-cover" />
                                  ) : (
                                    <span className="text-[9px] text-center px-1 font-semibold" style={{ color: '#717782' }}>
                                      Belum diunggah
                                    </span>
                                  )}
                                </div>
                                {/* Info */}
                                <div className="flex-1 min-w-0 mr-3">
                                  <div className="flex items-center gap-2 mb-1">
                                    <p className="text-xs font-semibold truncate" style={{ color: '#171C21' }}>
                                      {doc.nama || doc.nama_dokumen || doc.jenis_dokumen}
                                    </p>
                                    <DocStatusPill status={docStatus} />
                                  </div>
                                  {docStatus !== 'menunggu' && (docReasons[idx] || doc.alasan || doc.catatan) && (
                                    <p
                                      className={`text-[11px] ${docStatus === 'perlu_revisi' ? 'font-medium' : 'truncate'}`}
                                      style={{ color: docStatus === 'perlu_revisi' ? '#994200' : '#717782' }}
                                    >
                                      {docStatus === 'perlu_revisi'
                                        ? `Alasan: ${docReasons[idx] || doc.alasan || doc.catatan}`
                                        : doc.catatan}
                                    </p>
                                  )}
                                </div>
                                {/* Controls — stop propagation so toggle doesn't trigger row click */}
                                <div className="flex items-center gap-2 shrink-0" onClick={e => e.stopPropagation()}>
                                  <DocToggle
                                    docIdx={idx}
                                    current={docStatus}
                                    onSelect={handleToggleDoc}
                                    disabled={isFinalStatus}
                                  />
                                </div>
                              </div>
                              {editingReasonIdx === idx && (
                                <div className="px-4 pb-3 pt-1 flex items-center gap-2" onClick={e => e.stopPropagation()}>
                                  <input
                                    type="text"
                                    value={reasonDraft}
                                    onChange={e => setReasonDraft(e.target.value)}
                                    onKeyDown={e => {
                                      if (e.key === 'Enter') {
                                        e.preventDefault();
                                        handleSaveDocReason(idx);
                                      }
                                    }}
                                    placeholder="Wajib isi alasan singkat (misal: Foto buram / terpotong)..."
                                    className="flex-1 px-3 py-1.5 rounded-xl text-xs bg-white/80 border border-amber-300 outline-none"
                                    style={{ color: '#171C21' }}
                                  />
                                  <button
                                    type="button"
                                    onClick={() => handleSaveDocReason(idx)}
                                    className="px-3 py-1.5 rounded-xl text-[11px] font-bold text-white"
                                    style={{ background: '#994200' }}
                                  >
                                    Simpan Alasan
                                  </button>
                                </div>
                              )}
                            </motion.div>
                          );
                        })}
                      </div>
                    )}

                    {/* Preview area */}
                    {activeDoc && (
                      <div className="rounded-2xl p-4" style={{ background: '#D8DFE8', boxShadow: nm.shadowInset }}>
                        {/* Controls */}
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center gap-2">
                            <ExternalLink className="w-3.5 h-3.5" style={{ color: '#005EA1' }} />
                            <span className="text-xs font-bold" style={{ color: '#171C21' }}>
                              Pratinjau: {activeDoc?.nama || activeDoc?.nama_dokumen}
                            </span>
                          </div>
                          <div className="flex items-center gap-1">
                            <button onClick={() => setZoom(p => Math.max(p - 0.2, 0.5))}
                              className="w-7 h-7 flex items-center justify-center rounded-lg"
                              style={{ boxShadow: nm.shadow, background: nm.card }}>
                              <ZoomOut className="w-3 h-3" style={{ color: '#414751' }} />
                            </button>
                            <span className="text-[11px] px-2" style={{ color: '#414751' }}>{Math.round(zoom * 100)}%</span>
                            <button onClick={() => setZoom(p => Math.min(p + 0.2, 3))}
                              className="w-7 h-7 flex items-center justify-center rounded-lg"
                              style={{ boxShadow: nm.shadow, background: nm.card }}>
                              <ZoomIn className="w-3 h-3" style={{ color: '#414751' }} />
                            </button>
                            <button onClick={() => setRotation(p => (p + 90) % 360)}
                              className="w-7 h-7 flex items-center justify-center rounded-lg ml-1"
                              style={{ boxShadow: nm.shadow, background: nm.card }}>
                              <RotateCw className="w-3 h-3" style={{ color: '#414751' }} />
                            </button>
                            <a href={activeDoc?.file_url} target="_blank" rel="noreferrer"
                              className="w-7 h-7 flex items-center justify-center rounded-lg ml-1"
                              style={{ boxShadow: nm.shadow, background: nm.card }}>
                              <Download className="w-3 h-3" style={{ color: '#414751' }} />
                            </a>
                          </div>
                        </div>
                        {/* Image */}
                        <div className="flex items-center justify-center rounded-xl overflow-hidden" style={{ background: '#E9EEF5', boxShadow: nm.shadowInset, height: 300 }}>
                          {activeDoc?.file_url ? (
                            <AnimatePresence mode="wait">
                              <motion.img key={selectedDocIdx}
                                src={activeDoc.file_url}
                                alt={activeDoc?.nama}
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0 }}
                                transition={{ duration: 0.2 }}
                                style={{ maxHeight: '100%', maxWidth: '100%', objectFit: 'contain', transform: `scale(${zoom}) rotate(${rotation}deg)`, transition: 'transform 0.25s ease' }} />
                            </AnimatePresence>
                          ) : (
                            <div className="flex flex-col items-center gap-2 text-center px-4">
                              <FileText className="w-8 h-8" style={{ color: '#A3B1C6' }} />
                              <p className="text-xs font-semibold" style={{ color: '#717782' }}>Belum diunggah</p>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
              {/* ── Sticky Footer Action Bar (inside right panel) ────────── */}
              <div className="sticky bottom-2 z-20 pt-2">
                <div className="flex flex-wrap items-center justify-between px-5 py-4 rounded-2xl gap-4"
                  style={{ background: 'rgba(224,229,236,0.97)', boxShadow: nm.shadow, backdropFilter: 'blur(8px)' }}>
                  {/* Status counter */}
                  <div className="flex items-center gap-3 shrink-0">
                    <div className="w-9 h-9 flex items-center justify-center rounded-xl" style={{ boxShadow: nm.shadowInset }}>
                      <FileText className="w-4 h-4" style={{ color: '#005EA1' }} />
                    </div>
                    <div>
                      <p className="text-[10px]" style={{ color: '#717782' }}>Status Dokumen</p>
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-bold" style={{ color: '#171C21' }}>
                          {validCount} dari {berkas.length} valid
                        </p>
                        {isFinalStatus && (
                          <StatusPill status={derivedStatus} small />
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Action buttons */}
                  <div className="flex flex-wrap items-center gap-2.5">
                    <NmBtn
                      color="#BA1A1A"
                      bg="#FDECEA"
                      disabled={isFinalStatus}
                      onClick={() => {
                        setRejectReason('');
                        setRejectModalOpen(true);
                      }}
                      loading={submitting}
                      icon={XCircle}
                    >
                      Tolak Pendaftaran
                    </NmBtn>
                    <NmBtn
                      color="#994200"
                      bg="#FFF0E0"
                      disabled={isFinalStatus || !hasRejectedDoc}
                      onClick={() => handleAction('revisi')}
                      loading={submitting}
                      icon={AlertTriangle}
                    >
                      Minta Perbaikan Berkas
                    </NmBtn>
                    <NmBtn
                      color="#006D40"
                      bg="#E6F4EE"
                      disabled={isFinalStatus || !allDocsValid}
                      onClick={() => setConfirmVerifyOpen(true)}
                      loading={submitting}
                      icon={CheckCircle2}
                    >
                      Verifikasi &amp; Terima Pendaftaran
                    </NmBtn>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ── Dialog Konfirmasi Verifikasi ────────────────────────────────────── */}
      {confirmVerifyOpen && selected && (
        <Modal
          isOpen={confirmVerifyOpen}
          onClose={() => setConfirmVerifyOpen(false)}
          title="Konfirmasi Verifikasi Berkas"
          subtitle={`${selected.nama_lengkap} (${selected.no_pendaftaran})`}
          footer={
            <div className="flex items-center gap-2">
              <Button variant="secondary" size="sm" onClick={() => setConfirmVerifyOpen(false)}>
                Batal
              </Button>
              <Button
                variant="success"
                size="sm"
                loading={submitting}
                onClick={() => handleAction('terverifikasi')}
              >
                Ya, Verifikasi &amp; Terima
              </Button>
            </div>
          }
        >
          <p className="text-xs text-slate-600">
            Seluruh berkas ({validCount}/{berkas.length}) sudah ditandai valid. Ubah status siswa menjadi <strong>Terverifikasi</strong>?
          </p>
        </Modal>
      )}

      {/* ── Modal Alasan Penolakan Pendaftaran ─────────────────────────────── */}
      {rejectModalOpen && selected && (
        <Modal
          isOpen={rejectModalOpen}
          onClose={() => setRejectModalOpen(false)}
          title="Tolak Pendaftaran Siswa"
          subtitle={`${selected.nama_lengkap} (${selected.no_pendaftaran})`}
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!rejectReason.trim()) {
                showToast('Alasan penolakan wajib diisi.', 'error');
                return;
              }
              handleAction('ditolak', rejectReason.trim());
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
                placeholder="Tuliskan alasan penolakan pendaftaran..."
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500/20"
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="secondary" size="sm" onClick={() => setRejectModalOpen(false)}>
                Batal
              </Button>
              <Button type="submit" variant="danger" size="sm" loading={submitting}>
                Tolak Pendaftaran
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
