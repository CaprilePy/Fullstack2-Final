// Guarda la sesión del administrador (token + datos del usuario) en localStorage.
// Sin código que se ejecute al importar el archivo, para que los tests de Karma puedan cargarlo.

const TOKEN_KEY = 'cineplus_token';
const USER_KEY = 'cineplus_user';

export const session = {
  getToken: () => localStorage.getItem(TOKEN_KEY),

  getUser: () => {
    try {
      return JSON.parse(localStorage.getItem(USER_KEY));
    } catch {
      return null;
    }
  },

  save: (token, user) => {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  },

  clear: () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  },
};
