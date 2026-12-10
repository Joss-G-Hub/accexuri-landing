import { useEffect, useState } from 'react';
import { guardarPosicion, tomarPosicion } from './router.js';

// Transición entre páginas: una cortina cubre la pantalla ('in'), se cambia la página
// mientras está tapada, y luego la cortina sale ('out'). Duraciones en milisegundos.
const IN = 260;
const OUT = 320;

// "volver" = se regresa a la portada del inicio (#/): en vez de ir arriba, vuelve a donde estaba la persona.
export function usePageTransition(route, volver = false) {
  const [shown, setShown] = useState(route);
  const [phase, setPhase] = useState('idle');

  useEffect(() => {
    if (route === shown) {
      setPhase('idle');
      return undefined;
    }
    if (shown === 'inicio') guardarPosicion(); // sale del inicio: recuerda dónde estaba
    const y = route === 'inicio' && volver ? tomarPosicion() : null;
    const top = () => {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
      // al volver al inicio, espera a que se dibuje la página y baja a donde estaba (dos intentos: las imágenes pueden cambiar el alto)
      if (y) [60, 420].forEach((ms) => setTimeout(() => window.scrollTo({ top: y, left: 0, behavior: 'instant' }), ms));
    };
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setShown(route);
      top();
      return undefined;
    }
    setPhase('in');
    const t1 = setTimeout(() => {
      setShown(route);
      top();
      setPhase('out');
    }, IN);
    const t2 = setTimeout(() => setPhase('idle'), IN + OUT);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [route]);

  return [shown, phase];
}
