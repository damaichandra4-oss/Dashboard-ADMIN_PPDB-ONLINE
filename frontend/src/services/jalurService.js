import { api } from './api';

export const jalurService = {
  getAll: () => api.get('/jalur'),
  update: (id, data) => api.put(`/jalur/${id}`, data),
};
