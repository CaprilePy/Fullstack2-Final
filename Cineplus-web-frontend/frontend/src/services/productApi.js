// productApi: Comunicación con la API y sesión
import { request } from './api.js';

// Producto: { id, title, price, category, image, stock }
const toPayload = (p) => ({
  title: p.title,
  price: Number(p.price),
  stock: parseInt(p.stock, 10),
  category: p.category,
  image: p.image,
});

// Mismo conjunto de operaciones que productService (localStorage), pero contra el backend.
export const productApi = {
  getAll: () => request('/api/productos'),

  getById: (id) => request(`/api/productos/${id}`),

  // Stock crítico (<= 5)
  getCriticalStock: () => request('/api/productos/criticos'),

  create: (product) => request('/api/productos', { method: 'POST', body: toPayload(product) }),

  // El backend reemplaza el producto completo, por eso se envían todos sus campos
  update: (id, product) => request(`/api/productos/${id}`, { method: 'PUT', body: toPayload(product) }),

  delete: (id) => request(`/api/productos/${id}`, { method: 'DELETE' }),
};
