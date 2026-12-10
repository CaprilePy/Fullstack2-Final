// Reveal: Componente reutilizable de React
import { useEffect, useRef, useState } from 'react';

/** Hace aparecer su contenido con una animación cuando entra en pantalla. */
export const Reveal = ({ children, delay = 0, className = '', as: Tag = 'div' }) => {
  const ref = useRef(null);
  // Estado: visible
  const [visible, setVisible] = useState(() => typeof IntersectionObserver === 'undefined');

  // Efecto: se ejecuta al montar o cuando cambian sus dependencias
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    if (typeof IntersectionObserver === 'undefined') return undefined;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          obs.disconnect();
        }
      },
      { threshold: 0.12 },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <Tag ref={ref} className={`reveal ${visible ? 'is-visible' : ''} ${className}`} style={{ '--d': `${delay}ms` }}>
      {children}
    </Tag>
  );
};
