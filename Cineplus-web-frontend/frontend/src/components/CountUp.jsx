// CountUp: Componente reutilizable de React
import { useEffect, useState } from 'react';

/** Número que sube animado hasta su valor final. */
export const CountUp = ({ value, duration = 1200 }) => {
  // Estado: n
  const [n, setN] = useState(0);
  // Efecto: se ejecuta al montar o cuando cambian sus dependencias
  useEffect(() => {
    let raf;
    const start = performance.now();
    const tick = (now) => {
      const t = Math.min((now - start) / duration, 1);
      setN(Math.round(value * (1 - Math.pow(1 - t, 3))));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, duration]);
  return <>{n}</>;
};
