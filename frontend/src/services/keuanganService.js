import { api } from './api';

export const keuanganService = {
  getAll: (params = {}) => {
    const searchParams = new URLSearchParams();
    if (params.search) searchParams.append('search', params.search);
    if (params.status) searchParams.append('status', params.status);
    if (params.metode) searchParams.append('metode', params.metode);
    const qs = searchParams.toString();
    return api.get(`/keuangan/transaksi${qs ? `?${qs}` : ''}`);
  },
  getStats: () => api.get('/keuangan/stats'),
  create: (data) => api.post('/keuangan/transaksi', data),
  updateStatus: (id, statusData) => api.patch(`/keuangan/transaksi/${id}/status`, statusData),
};
