// movieApi: Comunicación con la API y sesión
import { request } from './api.js';

// Película: { id, titulo, genero, esIndependiente, sinopsis, duracionMin, clasificacion, posterUrl }
// Función:  { id, peliculaId, sala, fechaHora, precio, capacidad }
export const movieApi = {
  getPeliculas: () => request('/api/peliculas'),
  getFunciones: () => request('/api/funciones'),
};
