import { api } from './api';

export const pengumumanService = {
  getAll: (params = {}) => {
    const searchParams = new URLSearchParams();
    if (params.search) searchParams.append('search', params.search);
    if (params.status) searchParams.append('status', params.status);
    const qs = searchParams.toString();
    return api.get(`/pengumuman${qs ? `?${qs}` : ''}`);
  },
  create: (data) => api.post('/pengumuman', data),
  update: (id, data) => api.put(`/pengumuman/${id}`, data),
  delete: (id) => api.delete(`/pengumuman/${id}`),
};
