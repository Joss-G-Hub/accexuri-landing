import { useEffect, useState } from 'react';

// Enrutador mínimo por hash (#/nosotros, #/contacto…).
// Funciona en cualquier hosting estático (Netlify, Vercel, cPanel) sin configuración extra
// y sin librerías adicionales. Los enlaces normales (#contenido) no cambian de página.

const read = () => {
  const h = window.location.hash;
  if (!h.startsWith('#/')) return null;
  return h.slice(2).split(/[?#]/)[0] || 'inicio';
};

export const to = (id) => (id === 'inicio' ? '#/' : `#/${id}`);

// Regreso al inicio: al salir del inicio se guarda dónde estaba la persona, y "Volver al inicio"
// (o el botón Atrás del navegador) la devuelve a ese punto. El logo y "Ir al inicio" de la 404 van arriba.
const KEY_POS = 'accexuri-posicion';
export const guardarPosicion = () => { try { sessionStorage.setItem(KEY_POS, String(Math.round(window.scrollY))); } catch { /* sin almacenamiento */ } };
export const irArriba = () => { try { sessionStorage.removeItem(KEY_POS); } catch { /* sin almacenamiento */ } };
export const tomarPosicion = () => {
  try { const v = sessionStorage.getItem(KEY_POS); sessionStorage.removeItem(KEY_POS); return v === null ? null : Number(v); } catch { return null; }
};

export function useRoute(pages) {
  // Dirección vacía → Inicio. Dirección que no existe → página 404.
  const valid = (r) => (!r ? 'inicio' : pages.includes(r) ? r : '404');
  const [route, setRoute] = useState(() => valid(read()));

  useEffect(() => {
    const onHash = () => {
      const r = read();
      if (r !== null) setRoute(valid(r));
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return route;
}
