// Checkout: Vista (página) de React
import { Row, Col } from 'react-bootstrap';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { orderApi } from '../services/orderApi';
import { calcularTotalCarrito, validarDatosCheckout } from '../utils/checkout';

export const Checkout = ({ cart, clearCart }) => {
  const navigate = useNavigate();
  // Estado: formData
  const [formData, setFormData] = useState({
    nombre: '',
    apellido: '',
    correo: '',
    calle: '',
    depto: '',
    region: 'Región Metropolitana de Santiago',
    comuna: 'Cerrillos'
  });
  // Estado: sending
  const [sending, setSending] = useState(false);
  // Estado: error
  const [error, setError] = useState('');

  const total = calcularTotalCarrito(cart);

  // Función handleChange: responde a una acción del usuario
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // Función handleSubmit: responde a una acción del usuario
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (cart.length === 0) {
      alert('El carrito está vacío');
      return;
    }
    if (!validarDatosCheckout(formData)) {
      setError('Completa todos los campos obligatorios con un correo válido.');
      return;
    }

    setError('');
    setSending(true);
    try {
      // El backend valida el stock, calcula el total y simula la pasarela de pago
      const pedido = await orderApi.create(formData, cart);
      const state = { orderId: pedido.numero, formData, total: pedido.total };

      if (pedido.estado === 'PAGADO') {
        clearCart();
        navigate('/pago-exito', { state });
      } else {
        navigate('/pago-error', { state });
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSending(false);
    }
  };

  return (
    <Row className="justify-content-center">
      <Col  xs={12} md={8}>
        <div className="card shadow-sm p-4">
          <h3 className="mb-3 text-center fw-bold">Carrito de Compra y Checkout</h3>
          
          <div className="table-responsive mb-4">
            <table className="table align-middle">
              <thead>
                <tr>
                  <th>Producto</th>
                  <th>Precio</th>
                  <th>Cantidad</th>
                  <th>Subtotal</th>
                </tr>
              </thead>
              <tbody>
                {cart.length === 0 ? (
                  <tr>
                    <td colSpan="4" className="text-center text-muted">No hay productos en el carrito</td>
                  </tr>
                ) : (
                  cart.map((item) => (
                    <tr key={item.id}>
                      <td>{item.title}</td>
                      <td>${item.price.toLocaleString()}</td>
                      <td>{item.quantity}</td>
                      <td>${(item.price * item.quantity).toLocaleString()}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
            <div className="text-end fw-bold fs-5 text-primary">
              Total a pagar: ${total.toLocaleString()}
            </div>
          </div>

          {error && <div className="alert alert-danger">{error}</div>}

          <form onSubmit={handleSubmit}>
            <h5 className="border-bottom pb-2 mb-3">Información del Cliente</h5>
            <Row className="g-3 mb-3">
              <Col  xs={12} md={6}>
                <label htmlFor="nombre" className="form-label">Nombre *</label>
                <input type="text" className="form-control" id="nombre" autoComplete="given-name" placeholder="Ana" name="nombre" required value={formData.nombre} onChange={handleChange} />
              </Col>
              <Col  xs={12} md={6}>
                <label htmlFor="apellido" className="form-label">Apellidos *</label>
                <input type="text" className="form-control" id="apellido" autoComplete="family-name" placeholder="Soto" name="apellido" required value={formData.apellido} onChange={handleChange} />
              </Col>
              <Col  xs={12}>
                <label htmlFor="correo" className="form-label">Correo *</label>
                <input type="email" className="form-control" id="correo" autoComplete="email" placeholder="ana@correo.cl" name="correo" required value={formData.correo} onChange={handleChange} />
              </Col>
            </Row>

            <h5 className="border-bottom pb-2 mb-3">Dirección de Entrega</h5>
            <Row className="g-3 mb-4">
              <Col  xs={12} md={8}>
                <label htmlFor="calle" className="form-label">Calle *</label>
                <input type="text" className="form-control" id="calle" autoComplete="address-line1" placeholder="Av. Apoquindo 1234" name="calle" required value={formData.calle} onChange={handleChange} />
              </Col>
              <Col  xs={12} md={4}>
                <label htmlFor="depto" className="form-label">Depto (Opcional)</label>
                <input type="text" className="form-control" id="depto" autoComplete="address-line2" placeholder="Depto 45" name="depto" value={formData.depto} onChange={handleChange} />
              </Col>
              <Col  xs={12} md={6}>
                <label htmlFor="region" className="form-label">Región</label>
                <select className="form-select" id="region" autoComplete="address-level1" name="region" value={formData.region} onChange={handleChange}>
                  <option value="Región Metropolitana de Santiago">Región Metropolitana de Santiago</option>
                </select>
              </Col>
              <Col  xs={12} md={6}>
                <label htmlFor="comuna" className="form-label">Comuna</label>
                <select className="form-select" id="comuna" autoComplete="address-level2" name="comuna" value={formData.comuna} onChange={handleChange}>
                  <option value="Cerrillos">Cerrillos</option>
                  <option value="Maipú">Maipú</option>
                  <option value="Santiago">Santiago</option>
                </select>
              </Col>
            </Row>

            <button type="submit" className="btn btn-success w-100 py-2 fs-5 fw-bold" disabled={cart.length === 0 || sending}>
              {sending ? 'Procesando pago...' : `Pagar ahora $${total.toLocaleString()}`}
            </button>
          </form>
        </div>
      </Col>
    </Row>
  );
};