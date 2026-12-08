import { api } from './api';

export const pengaturanService = {
  get: () => api.get('/pengaturan'),
  update: (data) => api.put('/pengaturan', data),
};
