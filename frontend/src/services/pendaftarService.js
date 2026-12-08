import { api } from './api';

export const pendaftarService = {
  getAll: (params = {}) => {
    const searchParams = new URLSearchParams();
    if (params.search) searchParams.append('search', params.search);
    if (params.jalur) searchParams.append('jalur', params.jalur);
    if (params.status) searchParams.append('status', params.status);
    if (params.kelulusan) searchParams.append('kelulusan', params.kelulusan);
    const qs = searchParams.toString();
    return api.get(`/pendaftar${qs ? `?${qs}` : ''}`);
  },
  getById: (id) => api.get(`/pendaftar/${id}`),
  create: (data) => api.post('/pendaftar', data),
  update: (id, data) => api.put(`/pendaftar/${id}`, data),
  updateStatus: (id, statusData) => api.patch(`/pendaftar/${id}/status`, statusData),
  updateBerkas: (id, berkasId, data) => api.patch(`/pendaftar/${id}/berkas/${berkasId}`, data),
  publishSeleksi: (data = {}) => api.post('/pendaftar/seleksi/publish', data),
  delete: (id) => api.delete(`/pendaftar/${id}`),
  exportExcel: async (params = {}) => {
    const searchParams = new URLSearchParams();
    if (params.search) searchParams.append('search', params.search);
    if (params.jalur && params.jalur !== 'Semua') searchParams.append('jalur', params.jalur);
    if (params.status && params.status !== 'Semua') searchParams.append('status', params.status);
    if (params.kelulusan && params.kelulusan !== 'Semua') searchParams.append('kelulusan', params.kelulusan);
    if (params.mode) searchParams.append('mode', params.mode);

    const token = localStorage.getItem('ppdb_token');
    const qs = searchParams.toString();
    const res = await fetch(`/api/pendaftar/export/excel${qs ? `?${qs}` : ''}`, {
      method: 'GET',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });

    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      throw new Error(errData.message || `Gagal export Excel (status ${res.status})`);
    }

    const blob = await res.blob();
    const dateStr = new Date().toISOString().slice(0, 10);
    const filename =
      params.mode === 'seleksi'
        ? `Hasil_Seleksi_PPDB_${dateStr}.xlsx`
        : `Rekap_Pendaftar_PPDB_${dateStr}.xlsx`;

    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  },
};
