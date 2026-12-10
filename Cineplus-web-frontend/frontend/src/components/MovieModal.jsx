// MovieModal: Componente reutilizable de React
import { useEffect } from 'react';
import { Clock, Plus, Sparkles, Ticket, X } from 'lucide-react';
import { Poster } from './MovieCard';
import { formatoDia, formatoHora } from '../utils/cine';

export const MovieModal = ({ pelicula, funciones, entrada, onClose, onAddToCart }) => {
  // Efecto: se ejecuta al montar o cuando cambian sus dependencias
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  return (
    <div className="cp-modal-back" onClick={onClose} role="presentation">
      <div className="cp-modal" role="dialog" aria-modal="true" aria-label={pelicula.titulo} onClick={(e) => e.stopPropagation()}>
        <button type="button" className="modal-close" onClick={onClose} aria-label="Cerrar"><X size={18} /></button>
        <Poster pelicula={pelicula}>
          <div className="poster-title" style={{ fontSize: '2.4rem' }}>{pelicula.titulo}</div>
        </Poster>
        <div className="cp-modal-body">
          <div className="d-flex flex-wrap gap-2 mb-3">
            {pelicula.clasificacion && <span className="tag gold">{pelicula.clasificacion}</span>}
            <span className="tag">{pelicula.genero}</span>
            {pelicula.duracionMin && <span className="tag"><Clock size={12} /> {pelicula.duracionMin} min</span>}
            {pelicula.esIndependiente && <span className="tag red"><Sparkles size={12} /> Cine independiente</span>}
          </div>
          <h3 className="section-title" style={{ fontSize: '2.4rem' }}>{pelicula.titulo}</h3>
          <p className="text-muted">{pelicula.sinopsis || 'Sinopsis próximamente.'}</p>

          <h6 className="eyebrow mt-4 mb-3">Próximas funciones</h6>
          <div className="d-grid gap-2">
            {funciones.length === 0 && <p className="text-muted mb-0">Aún no hay funciones programadas.</p>}
            {funciones.map((f) => (
              <div className="show-row" key={f.id}>
                <div>
                  <strong>{formatoDia(f.fechaHora)} · {formatoHora(f.fechaHora)}</strong>
                  <div className="small text-muted">{f.sala} · {f.capacidad} asientos</div>
                </div>
                <span className="price" style={{ fontSize: '1.5rem' }}>${Number(f.precio).toLocaleString('es-CL')}</span>
              </div>
            ))}
          </div>

          {entrada && entrada.stock > 0 && (
            <button type="button" className="btn btn-primary mt-4 px-4" onClick={() => onAddToCart(entrada)}>
              <Ticket size={17} className="me-2" />
              Agregar {entrada.title} (${entrada.price.toLocaleString('es-CL')}) <Plus size={16} className="ms-2" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
