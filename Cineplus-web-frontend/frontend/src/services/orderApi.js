// orderApi: Comunicación con la API y sesión
import { request } from './api.js';

export const orderApi = {
  // Checkout. formData = { nombre, apellido, correo, calle, depto, region, comuna }; cart = [{ id, quantity, ... }]
  // Devuelve el pedido con estado PAGADO o RECHAZADO y su número.
  create: (formData, cart) =>
    request('/api/pedidos', {
      method: 'POST',
      body: {
        ...formData,
        items: cart.map((item) => ({ productoId: item.id, cantidad: item.quantity })),
      },
    }),

  // Solo administrador
  getAll: () => request('/api/pedidos'),
  getById: (id) => request(`/api/pedidos/${id}`),
};
