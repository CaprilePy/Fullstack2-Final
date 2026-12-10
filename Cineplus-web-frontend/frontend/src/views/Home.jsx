// Home: Vista (página) de React
import { Row, Col } from 'react-bootstrap';
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight, Armchair, Check, Film, Gift, Percent, Popcorn, ShieldCheck, Sparkles, Ticket, Volume2,
} from 'lucide-react';
import { productApi } from '../services/productApi';
import { movieApi } from '../services/movieApi';
import { ProductCard } from '../components/ProductCard';
import { MovieCard } from '../components/MovieCard';
import { MovieModal } from '../components/MovieModal';
import { Reveal } from '../components/Reveal';
import { CountUp } from '../components/CountUp';

const FEATURES = [
  { icon: Armchair, title: 'Salas cómodas', text: 'Butacas amplias y la mejor vista desde cualquier asiento.' },
  { icon: Volume2, title: 'Sonido envolvente', text: 'Cada detalle de la película, como debe escucharse.' },
  { icon: Popcorn, title: 'Combos para todos', text: 'Palomitas, nachos y dulces para ir solo, en pareja o en grupo.' },
  { icon: ShieldCheck, title: 'Compra segura', text: 'Elige, paga en línea y recibe la confirmación al tiro.' },
];

const MARQUEE = ['Estrenos cada semana', '3x2 en entradas', 'Combos desde $8.500', 'Cine independiente', 'Palomitas recién hechas'];

export const Home = ({ onAddToCart }) => {
  // Estado: products
  const [products, setProducts] = useState([]);
  // Estado: peliculas
  const [peliculas, setPeliculas] = useState([]);
  // Estado: funciones
  const [funciones, setFunciones] = useState([]);
  // Estado: loading
  const [loading, setLoading] = useState(true);
  // Estado: error
  const [error, setError] = useState('');
  // Estado: genero
  const [genero, setGenero] = useState('Todas');
  // Estado: categoria
  const [categoria, setCategoria] = useState('Todos');
  // Estado: abierta
  const [abierta, setAbierta] = useState(null);
  const [ahora] = useState(() => Date.now());

  // Efecto: se ejecuta al montar o cuando cambian sus dependencias
  useEffect(() => {
    let activo = true;
    Promise.all([
      productApi.getAll(),
      movieApi.getPeliculas().catch(() => []),
      movieApi.getFunciones().catch(() => []),
    ])
      .then(([prod, pelis, funcs]) => {
        if (!activo) return;
        setProducts(prod);
        setPeliculas(pelis);
        setFunciones(funcs);
      })
      .catch((err) => { if (activo) setError(err.message); })
      .finally(() => { if (activo) setLoading(false); });
    return () => { activo = false; };
  }, []);

  // Funciones futuras agrupadas por película, ordenadas por fecha
  const porPelicula = useMemo(() => {
    const mapa = new Map();
    [...funciones]
      .filter((f) => new Date(f.fechaHora).getTime() >= ahora - 60 * 60 * 1000)
      .sort((a, b) => new Date(a.fechaHora) - new Date(b.fechaHora))
      .forEach((f) => {
        if (!mapa.has(f.peliculaId)) mapa.set(f.peliculaId, []);
        mapa.get(f.peliculaId).push(f);
      });
    return mapa;
  }, [funciones, ahora]);

  const generos = ['Todas', ...new Set(peliculas.map((p) => p.genero).filter(Boolean))];
  const categorias = ['Todos', ...new Set(products.map((p) => p.category).filter(Boolean))];
  const peliculasVisibles = peliculas.filter((p) => genero === 'Todas' || p.genero === genero);
  const productosVisibles = products.filter((p) => categoria === 'Todos' || p.category === categoria);

  const entrada = products.find((p) => p.title.toLowerCase().includes('entrada 2d'));
  const combo3 = products.find((p) => p.title.toLowerCase().includes('3 entradas'));

  return (
    <div>
      {/* HERO */}
      <header className="hero">
        <div className="container position-relative">
          <Row className="align-items-center g-5">
            <Col  xs={12} lg={6}>
              <span className="eyebrow"><Sparkles size={14} /> Cine · Combos · Entradas</span>
              <h1 className="hero-title">Vive la <span className="grad">magia</span> del cine</h1>
              <p className="lead">Descubre la cartelera, elige tu combo favorito y deja todo listo antes de llegar. En CinePlus, la función empieza desde que compras.</p>
              <div className="hero-actions">
                <a href="#cartelera" className="btn btn-primary btn-hero btn-glow"><Film size={18} className="me-2" />Ver cartelera</a>
                <a href="#combos" className="btn btn-outline-light btn-hero"><Popcorn size={18} className="me-2" />Pedir combos</a>
              </div>
            </Col>
            <Col  xs={12} lg={6}>
              <div className="hero-frame">
                <img src="/img/banner.jpg" alt="CinePlus" />
                <span className="hero-badge"><span className="dot" /> Funciones disponibles hoy</span>
              </div>
            </Col>
          </Row>
          <div className="stats">
            <div className="stat"><div className="num"><CountUp value={peliculas.length} /></div><div className="lbl">Películas en cartelera</div></div>
            <div className="stat"><div className="num"><CountUp value={funciones.length} /></div><div className="lbl">Funciones programadas</div></div>
            <div className="stat"><div className="num"><CountUp value={products.length} /></div><div className="lbl">Combos y productos</div></div>
          </div>
        </div>
      </header>

      {/* Cinta animada */}
      <div className="marquee" aria-hidden="true">
        <div className="marquee-track">
          {[0, 1].map((k) => (
            <span key={k} className="d-inline-flex">
              {MARQUEE.map((m) => (
                <span className="marquee-item" key={m + k}>{m} <Popcorn size={22} /></span>
              ))}
            </span>
          ))}
        </div>
      </div>

      {/* PROMO 3x2 */}
      <section className="section pb-0">
        <div className="container">
          <Reveal>
            <div className="promo">
              <Row className="g-0 align-items-center">
                <Col  xs={12} lg={6}><img src="/img/combo3entradas.jpg" alt="Promoción 3x2 en entradas" /></Col>
                <Col  xs={12} lg={6}>
                  <div className="promo-body">
                    <span className="eyebrow"><Percent size={14} /> Promoción</span>
                    <h2 className="section-title">3x2 en <span>entradas</span></h2>
                    <p className="section-sub">El doble de cine por el mismo precio. Llévate a quien quieras y disfruta la función completa.</p>
                    <ul className="check-list">
                      <li><span className="ic"><Check size={15} /></span> Válido en todas las funciones</li>
                      <li><span className="ic"><Check size={15} /></span> Todas las salas</li>
                      <li><span className="ic"><Check size={15} /></span> Disfruta en CinePlus</li>
                    </ul>
                    {combo3 && combo3.stock > 0 ? (
                      <button type="button" className="btn btn-primary btn-hero" onClick={() => onAddToCart(combo3)}>
                        <Gift size={18} className="me-2" />Quiero mi 3x2 · ${combo3.price.toLocaleString('es-CL')}
                      </button>
                    ) : (
                      <a href="#combos" className="btn btn-primary btn-hero">Ver combos <ArrowRight size={18} className="ms-2" /></a>
                    )}
                  </div>
                </Col>
              </Row>
            </div>
          </Reveal>
        </div>
      </section>

      {/* CARTELERA */}
      <section className="section" id="cartelera">
        <div className="container">
          <Reveal>
            <span className="eyebrow">En pantalla</span>
            <h2 className="section-title">Cartelera <span>de hoy</span></h2>
            <p className="section-sub">Elige una película para ver su sinopsis y sus próximos horarios.</p>
          </Reveal>

          {generos.length > 2 && (
            <Reveal delay={100} className="chips my-4">
              {generos.map((g) => (
                <button key={g} type="button" className={`chip ${genero === g ? 'active' : ''}`} onClick={() => setGenero(g)}>{g}</button>
              ))}
            </Reveal>
          )}

          <Row className="g-4 mt-1">
            {loading && [0, 1, 2, 3].map((i) => <Col  xs={6} md={4} xl={3} key={i}><div className="skeleton" /></Col>)}
            {!loading && peliculasVisibles.map((p, i) => (
              <MovieCard key={p.id} pelicula={p} index={i} proxima={porPelicula.get(p.id)?.[0]} onOpen={setAbierta} />
            ))}
          </Row>
          {!loading && peliculas.length === 0 && !error && <p className="text-muted mt-4">Pronto publicaremos la cartelera.</p>}
        </div>
      </section>

      {/* COMBOS */}
      <section className="section pt-0" id="combos">
        <div className="container">
          <Reveal>
            <span className="eyebrow">Para disfrutar</span>
            <h2 className="section-title">Combos <span>y entradas</span></h2>
            <p className="section-sub">Palomitas, nachos, dulces y entradas. Agrégalos al carrito y paga en un par de clics.</p>
          </Reveal>

          {categorias.length > 2 && (
            <Reveal delay={100} className="chips my-4">
              {categorias.map((c) => (
                <button key={c} type="button" className={`chip ${categoria === c ? 'active' : ''}`} onClick={() => setCategoria(c)}>{c}</button>
              ))}
            </Reveal>
          )}

          {error && <div className="alert alert-danger mt-4">{error}</div>}
          <Row className="g-4 mt-1">
            {loading && [0, 1, 2].map((i) => <Col  xs={12} sm={6} lg={4} key={i}><div className="skeleton" /></Col>)}
            {!loading && !error && productosVisibles.map((product, i) => (
              <ProductCard key={product.id} product={product} index={i} onAddToCart={onAddToCart} />
            ))}
          </Row>
          {!loading && !error && products.length === 0 && <p className="text-muted mt-4">Todavía no hay productos en el catálogo.</p>}
        </div>
      </section>

      {/* BENEFICIOS */}
      <section className="section pt-0">
        <div className="container">
          <Reveal className="text-center mb-5">
            <span className="eyebrow">Por qué CinePlus</span>
            <h2 className="section-title">Una experiencia <span>completa</span></h2>
          </Reveal>
          <Row className="g-4">
            {FEATURES.map(({ icon: Icon, title, text }, i) => (
              <Col  xs={12} sm={6} lg={3} key={title}>
                <Reveal delay={i * 90} className="h-100">
                  <div className="feature">
                    <div className="ico"><Icon size={24} /></div>
                    <h5>{title}</h5>
                    <p className="text-muted mb-0">{text}</p>
                  </div>
                </Reveal>
              </Col>
            ))}
          </Row>
        </div>
      </section>

      {/* CTA FINAL */}
      <section className="section pt-0">
        <div className="container">
          <Reveal>
            <div className="cta">
              <h2>¿Listo para la función?</h2>
              <p className="mb-4 position-relative" style={{ color: 'rgba(255,255,255,.85)' }}>Reserva tus combos ahora y llega directo a disfrutar.</p>
              <Link to="/checkout" className="btn btn-hero"><Ticket size={18} className="me-2" />Ir a mi carrito</Link>
            </div>
          </Reveal>
        </div>
      </section>

      {abierta && (
        <MovieModal
          pelicula={abierta}
          funciones={(porPelicula.get(abierta.id) || []).slice(0, 4)}
          entrada={entrada}
          onClose={() => setAbierta(null)}
          onAddToCart={onAddToCart}
        />
      )}
    </div>
  );
};
