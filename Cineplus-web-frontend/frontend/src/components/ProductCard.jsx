// ProductCard: Componente reutilizable de React
import { Col } from 'react-bootstrap';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Plus } from 'lucide-react';
import { Reveal } from './Reveal';

export const ProductCard = ({ product, onAddToCart, index = 0 }) => {
  // Estado: added
  const [added, setAdded] = useState(false);
  const isOutOfStock = product.stock <= 0;
  const isLow = !isOutOfStock && product.stock <= 5;

  // Función handleAdd: responde a una acción del usuario
  const handleAdd = () => {
    onAddToCart(product);
    setAdded(true);
    setTimeout(() => setAdded(false), 1400);
  };

  return (
    <Col  xs={12} sm={6} lg={4}>
      <Reveal delay={(index % 3) * 90} className="h-100">
        <div className="product">
          <div className={`product-img ${product.category === 'Merch' ? 'no-fade' : ''}`}>
            <img src={product.image} alt={product.title} loading="lazy" />
            <span className="tag">{product.category}</span>
            {isLow && <span className="tag red right">¡Últimas {product.stock}!</span>}
            {isOutOfStock && <span className="tag right">Agotado</span>}
          </div>
          <div className="product-body">
            <h3 className="product-title"><Link className="text-reset text-decoration-none" to={`/productos/${product.id}`}>{product.title}</Link></h3>
            <div className={`stock-line ${isLow ? 'low' : ''}`}>
              {isOutOfStock ? 'Sin stock por ahora' : `Stock disponible: ${product.stock}`}
            </div>
            <div className="d-flex align-items-end justify-content-between my-2">
              <span className="price">${product.price?.toLocaleString('es-CL')}</span>
            </div>
            <button
              type="button"
              onClick={handleAdd}
              className={`btn ${isOutOfStock ? 'btn-secondary' : 'btn-primary'} btn-add ${added ? 'added' : ''}`}
              disabled={isOutOfStock}
            >
              {added ? <><Check size={18} /> Agregado</> : isOutOfStock ? 'Agotado' : <><Plus size={18} /> Añadir al carrito</>}
            </button>
          </div>
        </div>
      </Reveal>
    </Col>
  );
};
