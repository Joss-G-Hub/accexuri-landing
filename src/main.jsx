import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './styles.css';

// Las tipografías se piden sin bloquear la primera pintura (index.html las marca con data-font);
// aquí se activan apenas arranca la página.
// Al recargar (F5), la página siempre empieza desde arriba con el faro encendiéndose,
// aunque la dirección tenga una escena (#/productos…). Los enlaces compartidos a una
// escena siguen llevando directo a ella.
// #/cine: abre el recorrido en modo cine, que arranca solo y se repite (para pantallas de feria)
if (window.location.hash === '#/cine') {
  window.__cineAuto = true;
  window.history.replaceState(null, '', window.location.pathname + window.location.search);
}
if ('scrollRestoration' in window.history) window.history.scrollRestoration = 'manual';
const nav = performance.getEntriesByType('navigation')[0];
if (nav && nav.type === 'reload' && window.location.hash) {
  window.history.replaceState(null, '', window.location.pathname + window.location.search);
}
window.scrollTo(0, 0);
// Si se entra por la portada, el faro se enciende primero: la barra de arriba se oculta
// desde el primer instante (antes de que React dibuje nada) y aparece al terminar.
if (!window.location.hash || window.location.hash === '#/') document.documentElement.classList.add('is-intro');

document.querySelectorAll('link[data-font]').forEach((l) => { l.media = 'all'; });

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
);
