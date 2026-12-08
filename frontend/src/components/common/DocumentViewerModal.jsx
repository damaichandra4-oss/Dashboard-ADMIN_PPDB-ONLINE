import React, { useState, useRef } from 'react';
import Modal from './Modal';
import Button from './Button';
import { ZoomIn, ZoomOut, RotateCw, Download, FileText, CheckCircle2, AlertCircle, UploadCloud } from 'lucide-react';
import { uploadService } from '../../services/uploadService';

export default function DocumentViewerModal({
  isOpen,
  onClose,
  title = 'Pratinjau Dokumen Berkas',
  documentName = 'Dokumen.pdf',
  documentUrl,
  status = 'menunggu',
  onVerify,
  onReject,
  onUploadSuccess
}) {
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef(null);

  const handleZoomIn = () => setZoom(prev => Math.min(prev + 0.25, 2.5));
  const handleZoomOut = () => setZoom(prev => Math.max(prev - 0.25, 0.5));
  const handleRotate = () => setRotation(prev => (prev + 90) % 360);

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const res = await uploadService.uploadFile(file);
      alert(res.message || 'Berkas berhasil diunggah.');
      if (onUploadSuccess) onUploadSuccess(res.data);
    } catch (err) {
      alert('Gagal mengunggah berkas: ' + err.message);
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={() => {
        setZoom(1);
        setRotation(0);
        onClose();
      }}
      title={title}
      subtitle={`Nama Berkas: ${documentName}`}
      maxWidth="max-w-4xl"
      footer={
        <div className="flex items-center justify-between w-full">
          <div className="text-xs text-slate-500 flex items-center gap-2">
            <span>Status saat ini:</span>
            <span className="font-semibold capitalize text-slate-800">{status}</span>
          </div>
          <div className="flex items-center gap-2">
            {onReject && (
              <Button variant="danger" size="sm" icon={AlertCircle} onClick={onReject}>
                Tolak Berkas
              </Button>
            )}
            {onVerify && (
              <Button variant="success" size="sm" icon={CheckCircle2} onClick={onVerify}>
                Validasi & Setujui
              </Button>
            )}
            <Button variant="secondary" size="sm" onClick={onClose}>
              Tutup
            </Button>
          </div>
        </div>
      }
    >
      {/* Control Toolbar */}
      <div className="flex items-center justify-between bg-slate-100 p-2.5 rounded-lg mb-4 text-xs">
        <div className="flex items-center gap-1">
          <Button variant="secondary" size="sm" onClick={handleZoomOut} icon={ZoomOut}>
            Perkecil
          </Button>
          <span className="px-2 font-mono text-slate-600 font-semibold">{Math.round(zoom * 100)}%</span>
          <Button variant="secondary" size="sm" onClick={handleZoomIn} icon={ZoomIn}>
            Perbesar
          </Button>
          <Button variant="secondary" size="sm" onClick={handleRotate} icon={RotateCw} className="ml-2">
            Putar
          </Button>
        </div>

        <div className="flex items-center gap-2">
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept=".pdf,.jpg,.jpeg,.png,.webp"
            className="hidden"
          />
          <button
            type="button"
            disabled={uploading}
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 border border-blue-200 text-blue-700 rounded-lg hover:bg-blue-100 font-medium transition-colors"
          >
            <UploadCloud className="w-3.5 h-3.5" />
            <span>{uploading ? 'Mengunggah...' : 'Ganti / Unggah Berkas'}</span>
          </button>

          <a
            href={documentUrl || '#'}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-slate-700 hover:bg-slate-50 font-medium"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Unduh Berkas</span>
          </a>
        </div>
      </div>

      {/* Viewer Window */}
      <div className="bg-slate-900/90 rounded-xl p-4 min-h-[420px] max-h-[550px] overflow-auto flex items-center justify-center border border-slate-800">
        <div
          style={{
            transform: `scale(${zoom}) rotate(${rotation}deg)`,
            transition: 'transform 0.2s ease',
          }}
          className="origin-center max-w-full"
        >
          {documentUrl ? (
            <img
              src={documentUrl}
              alt={documentName}
              className="max-h-[500px] object-contain rounded shadow-lg bg-white"
            />
          ) : (
            <div className="bg-white p-12 rounded-xl text-center shadow-lg w-80">
              <FileText className="w-16 h-16 text-blue-600 mx-auto mb-3" />
              <h4 className="font-semibold text-slate-800 text-sm">{documentName}</h4>
              <p className="text-xs text-slate-500 mt-1">Dokumen terverifikasi resmi oleh sistem PPDB</p>
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
}
