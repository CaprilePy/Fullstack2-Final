// PaymentStatus: Vista (página) de React
import { Row, Col } from 'react-bootstrap';
import { useLocation, Link } from 'react-router-dom';

export const PaymentStatus = ({ isSuccess }) => {
  const location = useLocation();
  const { orderId, formData, total } = location.state || { orderId: '20240705', total: 0 };

  return (
    <Row className="justify-content-center">
      <Col className="text-center" xs={12} md={6}>
        <div className="auth-card">
          <div className={`status-icon ${isSuccess ? 'ok' : 'bad'}`}>
            {isSuccess ? (
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
            ) : (
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="M6 6l12 12M18 6L6 18" /></svg>
            )}
          </div>

          <h3 className={isSuccess ? 'text-success fw-bold section-title' : 'text-danger fw-bold section-title'}>
            {isSuccess ? `Se ha realizado la compra. nro #${orderId}` : `No se pudo realizar el pago. nro #${orderId}`}
          </h3>

          {formData && (
            <div className="text-start bg-body-tertiary p-3 rounded my-3">
              <p className="mb-1"><strong>Cliente:</strong> {formData.nombre} {formData.apellido}</p>
              <p className="mb-1"><strong>Correo:</strong> {formData.correo}</p>
              <p className="mb-1"><strong>Dirección:</strong> {formData.calle}, {formData.comuna}</p>
              <p className="mb-0"><strong>Total Pagado:</strong> ${total?.toLocaleString()}</p>
            </div>
          )}

          <div className="mt-3">
            {isSuccess ? (
              <Link to="/" className="btn btn-primary">Volver al Inicio</Link>
            ) : (
              <Link to="/checkout" className="btn btn-warning fw-bold">Volver a realizar el pago</Link>
            )}
          </div>
        </div>
      </Col>
    </Row>
  );
};