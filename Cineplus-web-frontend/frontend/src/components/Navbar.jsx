// Navbar: Componente reutilizable de React
import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Button, Container, Nav, Navbar as BsNavbar } from 'react-bootstrap';
import { Film, LogOut, Menu, ShoppingCart, X } from 'lucide-react';

export const Navbar = ({ cartCount, user, onLogout }) => {
  // Estado: scrolled
  const [scrolled, setScrolled] = useState(false);
  // Estado: open
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();

  // Efecto: se ejecuta al montar o cuando cambian sus dependencias
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const close = () => setOpen(false); // cierra el menú móvil

  // Enlaces del menú: [ruta, texto]
  const enlaces = [['/', 'Inicio'], ['/#cartelera', 'Cartelera'], ['/categorias', 'Categorías'], ['/ofertas', 'Ofertas'],
    ['/nosotros', 'Nosotros'], ['/blog', 'Blog'], ['/contacto', 'Contacto']];
  if (user?.rol === 'ADMIN') enlaces.push(['/admin', 'Panel Admin']); // solo administradores

  return (
    // Barra de React-Bootstrap: se colapsa en pantallas menores a lg
    <BsNavbar as="nav" expand="lg" variant="dark" expanded={open} onToggle={setOpen}
      className={`cp-nav ${scrolled ? 'is-scrolled' : ''} ${open ? 'is-open' : ''}`}>
      <Container>
        <BsNavbar.Brand as={Link} to="/" className="brand-mark" onClick={close}>
          <span className="brand-icon"><Film size={19} color="#fff" /></span>
          <span>CINE<b>PLUS</b></span>
        </BsNavbar.Brand>
        {/* Carrito y botón del menú móvil */}
        <div className="d-flex gap-2 order-lg-last">
          <Button as={Link} to="/checkout" size="sm" className="cart-btn px-3" onClick={close}>
            <ShoppingCart size={16} /> Carrito
            {cartCount > 0 && <span key={cartCount} className="cart-badge">{cartCount}</span>}
          </Button>
          <BsNavbar.Toggle aria-label="Menú" className="nav-toggle">{open ? <X size={20} /> : <Menu size={20} />}</BsNavbar.Toggle>
        </div>
        <BsNavbar.Collapse>
          <Nav className="mx-auto">
            {enlaces.map(([ruta, texto]) => (
              <Nav.Link as={Link} to={ruta} key={ruta} className="cp-link" active={pathname === ruta} onClick={close}>{texto}</Nav.Link>
            ))}
          </Nav>
          {/* Sesión: nombre y salir, o ingresar */}
          {user ? (
            <Button variant="outline-light" size="sm" className="me-lg-2" onClick={() => { onLogout(); close(); }}><LogOut size={14} /> Salir ({user.nombre})</Button>
          ) : (
            <Button as={Link} to="/login" variant="outline-light" size="sm" className="me-lg-2" onClick={close}>Ingresar</Button>
          )}
        </BsNavbar.Collapse>
      </Container>
    </BsNavbar>
  );
};
