// authService: Servicio: lógica de negocio
import { request } from './api.js';
import { session } from './session.js';
import { userApi } from './userApi.js';

export const authService = {
  // POST /api/usuarios/login -> { token, usuario }
  login: async (email, password) => {
    const data = await request('/api/usuarios/login', { method: 'POST', body: { email, password } });
    session.save(data.token, data.usuario);
    return data.usuario;
  },

  register: async (nombre, email, password) => {
    const data = await userApi.register({ nombre, email, password });
    session.save(data.token, data.usuario);
    return data.usuario;
  },

  updateProfile: async (id, profile) => {
    const user = await userApi.update(id, profile);
    session.save(session.getToken(), user);
    return user;
  },

  logout: () => session.clear(),

  getUser: () => (session.getToken() ? session.getUser() : null),
};
