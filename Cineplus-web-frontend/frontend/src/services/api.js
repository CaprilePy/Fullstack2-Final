// Cliente HTTP: todas las llamadas a la API REST pasan por aquí usando Axios
import axios from 'axios';
import { session } from './session.js';
import { BASE_URL } from './config.js';

// Mensaje cuando el backend no responde
const MENSAJE_SIN_SERVIDOR = 'No se pudo conectar con el servidor. Revisa que el backend esté encendido.';

// Error propio que además guarda el código HTTP
export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

/**
 * Hace una petición JSON al backend. Si hay sesión, agrega Authorization: Bearer <token>.
 * Si algo falla lanza ApiError con un mensaje listo para mostrar (el campo "mensaje" que devuelve el backend).
 */
export async function request(path, { method = 'GET', body } = {}) {
  const headers = {};
  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }
  const token = session.getToken();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  // Envía la petición con Axios
  let res;
  try {
    // validateStatus deja que los errores HTTP se revisen abajo
    res = await axios({ url: BASE_URL + path, method, headers, data: body, validateStatus: () => true });
  } catch {
    throw new ApiError(MENSAJE_SIN_SERVIDOR, 0); // fallo de red
  }

  // 204 = éxito sin contenido (por ejemplo, al eliminar)
  if (res.status === 204) return null;

  // Respuestas fuera del rango 2xx son errores
  if (res.status < 200 || res.status >= 300) {
    if (res.status === 401 && token) session.clear(); // token vencido o inválido
    const mensaje = res.data?.mensaje || (res.status >= 500 ? MENSAJE_SIN_SERVIDOR : `Error ${res.status}`);
    throw new ApiError(mensaje, res.status);
  }
  return res.data || null; // datos de la respuesta
}
