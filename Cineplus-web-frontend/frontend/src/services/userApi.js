// userApi: Comunicación con la API y sesión
import { request } from './api.js';

export const userApi = {
  register: (data) => request('/api/usuarios/registro', { method: 'POST', body: data }),
  getAll: () => request('/api/usuarios'),
  update: (id, data) => request(`/api/usuarios/${id}`, { method: 'PUT', body: data }),
};
