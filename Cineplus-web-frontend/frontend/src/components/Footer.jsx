// Footer: Componente reutilizable de React
import { Row, Col } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { Clock, Film, Mail, MapPin, Phone } from 'lucide-react';

export const Footer = () => (
  <footer className="cp-footer" id="contacto">
    <div className="container">
      <Row className="g-4 pb-4">
        <Col  xs={12} lg={4}>
          <span className="brand-mark mb-3 d-inline-flex">
            <span className="brand-icon"><Film size={19} color="#fff" /></span>
            <span>CINE<b>PLUS</b></span>
          </span>
          <p className="text-muted" style={{ maxWidth: 340 }}>Tu cine de siempre, con la mejor cartelera, combos irresistibles y compra en línea en pocos pasos.</p>
        </Col>
        <Col  xs={6} lg={2}>
          <h6>Explorar</h6>
          <ul className="foot-list">
            <li><Link to="/#cartelera">Cartelera</Link></li>
            <li><Link to="/categorias">Categorías</Link></li>
            <li><Link to="/ofertas">Ofertas</Link></li>
            <li><Link to="/nosotros">Nosotros</Link></li>
            <li><Link to="/blog">Blog</Link></li>
            <li><Link to="/contacto">Contacto</Link></li>
            <li><Link to="/checkout">Mi carrito</Link></li>
            <li><Link to="/login">Ingresar</Link></li>
          </ul>
        </Col>
        <Col  xs={12} lg={6}>
          <h6>Contacto</h6>
          <ul className="foot-list">
            <li><MapPin size={16} /> Av. Providencia 1234, Santiago, Chile</li>
            <li><Phone size={16} /> +56 2 2345 6789</li>
            <li><Mail size={16} /> contacto@cineplus.cl</li>
            <li><Clock size={16} /> Todos los días, de 12:00 a 00:00</li>
          </ul>
        </Col>
      </Row>
      <div className="border-top pt-3 d-flex flex-wrap justify-content-between gap-2 small text-muted">
        <span>© {new Date().getFullYear()} CinePlus. Todos los derechos reservados.</span>
        <span>Hecho con React y Spring Boot</span>
      </div>
    </div>
  </footer>
);
