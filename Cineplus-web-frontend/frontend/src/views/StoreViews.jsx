// StoreViews: Vista (página) de React
import { Row, Col } from 'react-bootstrap';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Tag } from 'lucide-react';
import { productApi } from '../services/productApi';
import { ProductCard } from '../components/ProductCard';

const slugify = (value) => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const useProducts = () => {
  // Estado: products
  const [products, setProducts] = useState([]);
  // Estado: loading
  const [loading, setLoading] = useState(true);
  // Estado: error
  const [error, setError] = useState('');

  // Efecto: se ejecuta al montar o cuando cambian sus dependencias
  useEffect(() => {
    let active = true;
    productApi.getAll()
      .then((items) => { if (active) setProducts(items); })
      .catch((err) => { if (active) setError(err.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  return { products, loading, error };
};

const ProductGrid = ({ products, loading, error, onAddToCart }) => (
  <>
    {error && <div className="alert alert-danger" role="alert">{error}</div>}
    {loading && <p className="text-muted">Cargando productos…</p>}
    {!loading && !error && products.length === 0 && <p className="text-muted">No hay productos disponibles en esta sección.</p>}
    <Row className="g-4">
      {!loading && !error && products.map((product, index) => (
        <ProductCard key={product.id} product={product} index={index} onAddToCart={onAddToCart} />
      ))}
    </Row>
  </>
);

export const CategoriesPage = ({ onAddToCart }) => {
  const { products, loading, error } = useProducts();
  const categories = [...new Set(products.map((product) => product.category).filter(Boolean))];

  return (
    <section>
      <span className="eyebrow">Explora el catálogo</span>
      <h1 className="section-title">Categorías <span>CinePlus</span></h1>
      <p className="section-sub mb-4">Encuentra entradas, combos y productos del cine por categoría.</p>
      {error && <div className="alert alert-danger" role="alert">{error}</div>}
      {loading && <p className="text-muted">Cargando catálogo…</p>}
      {!loading && !error && categories.map((category) => (
        <section className="mb-5" key={category}>
          <div className="d-flex align-items-center justify-content-between gap-3 mb-3">
            <h2 className="h4 mb-0">{category}</h2>
            <Link className="btn btn-outline-light btn-sm" to={`/categorias/${slugify(category)}`}>Ver categoría</Link>
          </div>
          <Row className="g-4">
            {products.filter((product) => product.category === category).slice(0, 3).map((product, index) => (
              <ProductCard key={product.id} product={product} index={index} onAddToCart={onAddToCart} />
            ))}
          </Row>
        </section>
      ))}
      {!loading && !error && categories.length === 0 && <p className="text-muted">No hay categorías en el catálogo.</p>}
    </section>
  );
};

export const CategoryPage = ({ onAddToCart }) => {
  const { category } = useParams();
  const { products, loading, error } = useProducts();
  const selected = products.filter((product) => slugify(product.category || '') === category);
  const title = selected[0]?.category || category.replace(/-/g, ' ');

  return (
    <section>
      <Link to="/categorias" className="btn btn-outline-light btn-sm mb-4"><ArrowLeft size={16} className="me-2" />Todas las categorías</Link>
      <span className="eyebrow d-flex">Categoría</span>
      <h1 className="section-title text-capitalize">{title}</h1>
      <ProductGrid products={selected} loading={loading} error={error} onAddToCart={onAddToCart} />
    </section>
  );
};

export const OffersPage = ({ onAddToCart }) => {
  const { products, loading, error } = useProducts();
  const deals = products.filter((product) => /3 entradas|3x2|promoci[oó]n/i.test(product.title));

  return (
    <section>
      <span className="eyebrow"><Tag size={14} />Promociones</span>
      <h1 className="section-title">Ofertas <span>y promociones</span></h1>
      <div className="promo p-4 p-md-5 mb-4">
        <h2 className="section-title">3x2 en entradas</h2>
        <p className="section-sub mb-0">Revisa la disponibilidad del combo promocional en el catálogo.</p>
      </div>
      <ProductGrid products={deals} loading={loading} error={error} onAddToCart={onAddToCart} />
      {!loading && !error && deals.length === 0 && <p className="text-muted mt-4">Consulta las promociones vigentes en la cartelera o en el cine.</p>}
    </section>
  );
};

export const ProductDetailPage = ({ onAddToCart }) => {
  const { id } = useParams();
  // Estado: product
  const [product, setProduct] = useState(null);
  // Estado: loading
  const [loading, setLoading] = useState(true);
  // Estado: error
  const [error, setError] = useState('');

  // Efecto: se ejecuta al montar o cuando cambian sus dependencias
  useEffect(() => {
    let active = true;
    productApi.getById(id)
      .then((item) => { if (active) setProduct(item); })
      .catch((err) => { if (active) setError(err.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [id]);

  return (
    <section>
      <Link to="/categorias" className="btn btn-outline-light btn-sm mb-4"><ArrowLeft size={16} className="me-2" />Volver al catálogo</Link>
      {loading && <p className="text-muted">Cargando producto…</p>}
      {error && <div className="alert alert-danger" role="alert">{error}</div>}
      {!loading && !error && !product && <p className="text-muted">No se encontró el producto solicitado.</p>}
      {product && (
        <Row className="align-items-center g-4">
          <Col  xs={12} md={6}><img className="img-fluid rounded-4" src={product.image} alt={product.title} /></Col>
          <Col  xs={12} md={6}>
            <span className="eyebrow">{product.category}</span>
            <h1 className="section-title">{product.title}</h1>
            <p className="price mb-3">${Number(product.price).toLocaleString('es-CL')}</p>
            <p className="text-muted">Stock disponible: {product.stock}</p>
            <button type="button" className="btn btn-primary" disabled={product.stock <= 0} onClick={() => onAddToCart(product)}>
              {product.stock > 0 ? 'Agregar al carrito' : 'Agotado'}
            </button>
          </Col>
        </Row>
      )}
    </section>
  );
};
