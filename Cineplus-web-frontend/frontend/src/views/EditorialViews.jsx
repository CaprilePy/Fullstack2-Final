// EditorialViews: Vista (página) de React
import { Col, Row } from 'react-bootstrap';
import { Link, useParams } from 'react-router-dom';
import { Clock, Mail, MapPin, Phone } from 'lucide-react';

const ARTICULOS = [
  { slug: 'estrenos-semana', title: 'Los estrenos que llegan esta semana', date: 'Novedades de cartelera', text: 'Revisa la cartelera de CinePlus y descubre nuevas historias para disfrutar en pantalla grande.' },
  { slug: 'experiencia-cine', title: 'Una experiencia de cine para compartir', date: 'Experiencia CinePlus', text: 'Butacas cómodas, sonido envolvente y tus combos favoritos: prepara tu próxima visita.' },
  { slug: 'cine-independiente', title: 'Historias independientes en pantalla', date: 'Cine independiente', text: 'Explora películas de distintos géneros y encuentra una nueva favorita en nuestra cartelera.' },
];

export const AboutPage = () => (
  <section className="row align-items-center g-5">
    <Col  xs={12} lg={6}>
      <span className="eyebrow">Nuestra historia</span>
      <h1 className="section-title">Nosotros, <span>CinePlus</span></h1>
      <p className="section-sub">Creamos un espacio para disfrutar el cine, compartir buenas historias y preparar cada función con una experiencia sencilla, desde elegir la película hasta comprar tus entradas y combos.</p>
      <Link to="/#cartelera" className="btn btn-primary mt-3">Explorar cartelera</Link>
    </Col>
    <Col  xs={12} lg={6}><img className="img-fluid rounded-4" src="/img/banner.jpg" alt="Experiencia CinePlus" /></Col>
  </section>
);

export const BlogPage = () => (
  <section>
    <span className="eyebrow">Noticias y novedades</span>
    <h1 className="section-title">Blog <span>CinePlus</span></h1>
    <Row className="g-4 mt-2">
      {ARTICULOS.map((articulo) => (
        <article className="col-md-6 col-xl-4" key={articulo.slug}>
          <div className="feature h-100">
            <span className="eyebrow">{articulo.date}</span>
            <h2 className="h4 mt-3">{articulo.title}</h2>
            <p className="text-muted">{articulo.text}</p>
            <Link to={`/blog/${articulo.slug}`}>Leer artículo</Link>
          </div>
        </article>
      ))}
    </Row>
  </section>
);

export const BlogPostPage = () => {
  const { slug } = useParams();
  const article = ARTICULOS.find((item) => item.slug === slug);

  if (!article) {
    return <section><h1 className="section-title">Artículo no encontrado</h1><Link to="/blog">Volver al blog</Link></section>;
  }

  return (
    <article>
      <Link to="/blog" className="btn btn-outline-light btn-sm mb-4">Volver al blog</Link>
      <span className="eyebrow">{article.date}</span>
      <h1 className="section-title">{article.title}</h1>
      <p className="section-sub">{article.text}</p>
      <p>En CinePlus queremos que cada visita sea una oportunidad para descubrir, compartir y disfrutar. Consulta las funciones disponibles y planifica tu próxima salida.</p>
      <Link to="/#cartelera" className="btn btn-primary mt-3">Ver cartelera</Link>
    </article>
  );
};

export const ContactPage = () => (
  <section>
    <span className="eyebrow">Estamos para ayudarte</span>
    <h1 className="section-title">Contacto <span>CinePlus</span></h1>
    <p className="section-sub mb-4">Escríbenos o visítanos para resolver tus dudas sobre funciones y compras.</p>
    <Row className="g-3">
      <Col  xs={12} md={6}><div className="feature h-100"><MapPin className="text-warning mb-3" /><h2 className="h5">Dirección</h2><p className="text-muted mb-0">Av. Providencia 1234, Santiago, Chile</p></div></Col>
      <Col  xs={12} md={6}><div className="feature h-100"><Phone className="text-warning mb-3" /><h2 className="h5">Teléfono</h2><a href="tel:+56223456789">+56 2 2345 6789</a></div></Col>
      <Col  xs={12} md={6}><div className="feature h-100"><Mail className="text-warning mb-3" /><h2 className="h5">Correo</h2><a href="mailto:contacto@cineplus.cl">contacto@cineplus.cl</a></div></Col>
      <Col  xs={12} md={6}><div className="feature h-100"><Clock className="text-warning mb-3" /><h2 className="h5">Horario</h2><p className="text-muted mb-0">Todos los días, de 12:00 a 00:00</p></div></Col>
    </Row>
  </section>
);
