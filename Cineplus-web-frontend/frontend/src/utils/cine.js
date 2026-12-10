// Cada género tiene su propio degradado, siempre dentro de la paleta de la marca.
const FONDOS = {
  Drama: 'linear-gradient(165deg, #b3101e 0%, #3a0a12 70%, #12060a)',
  Aventura: 'linear-gradient(165deg, #f0a500 0%, #a1330f 55%, #1b0508)',
  Comedia: 'linear-gradient(165deg, #ffc83d 0%, #d9481f 55%, #2a0a0a)',
  Suspenso: 'linear-gradient(165deg, #5d0109 0%, #1a0b12 60%, #050203)',
  'Ciencia ficción': 'linear-gradient(165deg, #e11d2e 0%, #5b1a6b 55%, #0c0512)',
  Acción: 'linear-gradient(165deg, #ff5a1f 0%, #8f0610 55%, #0d0406)',
  Animación: 'linear-gradient(165deg, #ffb13d 0%, #e11d2e 55%, #14060f)',
  Terror: 'linear-gradient(165deg, #3a0a12 0%, #12060a 60%, #000)',
  Familiar: 'linear-gradient(165deg, #ff8a3d 0%, #c2185b 55%, #1e0810)',
};
const FONDO_DEFECTO = 'linear-gradient(165deg, #8f0610 0%, #1b0508)';

export const fondoPoster = (genero) => FONDOS[genero] || FONDO_DEFECTO;

export const formatoHora = (iso) => {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit', hour12: false });
};

export const formatoDia = (iso) => {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const hoy = new Date();
  const manana = new Date();
  manana.setDate(hoy.getDate() + 1);
  if (d.toDateString() === hoy.toDateString()) return 'Hoy';
  if (d.toDateString() === manana.toDateString()) return 'Mañana';
  return d.toLocaleDateString('es-CL', { weekday: 'short', day: 'numeric', month: 'short' });
};

