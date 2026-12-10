// MovieCard: Componente reutilizable de React
import { Col } from 'react-bootstrap';
import { useState } from 'react';
import { Clapperboard, Clock, Sparkles } from 'lucide-react';
import { Reveal } from './Reveal';
import { fondoPoster, formatoDia, formatoHora } from '../utils/cine';

export const Poster = ({ pelicula, children }) => {
  // Estado: fallo
  const [fallo, setFallo] = useState(false);
  const hayImagen = pelicula.posterUrl && !fallo;
  return (
    <div className="poster" style={{ '--poster': fondoPoster(pelicula.genero) }}>
      {hayImagen && (
        <img src={pelicula.posterUrl} alt={pelicula.titulo} onError={() => setFallo(true)} />
      )}
      {!hayImagen && <Clapperboard className="p-icon" size={84} strokeWidth={1.2} color="#fff" />}
      {children}
    </div>
  );
};

export const MovieCard = ({ pelicula, proxima, onOpen, index = 0 }) => (
  <Col  xs={6} md={4} xl={3}>
    <Reveal delay={(index % 4) * 80} className="h-100">
      <button type="button" className="movie" onClick={() => onOpen(pelicula)} aria-label={`Ver ${pelicula.titulo}`}>
        <Poster pelicula={pelicula}>
          <div className="poster-top">
            {pelicula.clasificacion ? <span className="tag gold">{pelicula.clasificacion}</span> : <span />}
            {pelicula.esIndependiente && <span className="tag"><Sparkles size={12} /> Independiente</span>}
          </div>
          <div className="poster-title">{pelicula.titulo}</div>
        </Poster>
        <div className="movie-info">
          <div className="movie-meta">
            <span>{pelicula.genero}</span>
            {pelicula.duracionMin && <span><Clock size={13} /> {pelicula.duracionMin} min</span>}
          </div>
          {proxima && (
            <div className="next-show"><Clock size={14} /> {formatoDia(proxima.fechaHora)} · {formatoHora(proxima.fechaHora)}</div>
          )}
        </div>
      </button>
    </Reveal>
  </Col>
);
