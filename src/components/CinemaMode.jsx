import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

// Modo cine: la página baja sola, como una película, de la portada al cierre (~1,5 min).
// Franjas negras arriba y abajo; abajo, el nombre de la escena y una barra de avance.
// Espacio o tocar la pantalla: pausa. Rueda, deslizar o Esc: sale y deja la página donde está.
// Con el enlace #/cine arranca solo y se repite sin parar (para ferias o la tienda).
const DURATION = 80; // segundos de recorrido a velocidad normal
const SLOW = 0.6; // en escenas fijas (Líneas, vitrina, Rider) va más lento
const PINS = '.ch-levels__sticky, .ch-products__sticky, .ch-rider__stick';
// "instant": si no, el scroll suave del sitio se reinicia en cada cuadro y la página no avanza
const jump = (top) => window.scrollTo({ top, behavior: 'instant' });
const reduce = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export const startCinema = () => window.dispatchEvent(new Event('cine:start'));

export default function CinemaMode() {
  const [mode, setMode] = useState('off'); // off | play | pause | end
  const [scene, setScene] = useState('');
  const [prog, setProg] = useState(0);
  const loop = useRef(false);
  // el botón de la esquina solo aparece al salir de la portada (ahí ya está "Ver como película")
  const [fab, setFab] = useState(false);
  useEffect(() => {
    const on = () => setFab(window.scrollY > window.innerHeight * 0.8);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  const y = useRef(0);

  const stop = useCallback(() => setMode('off'), []);
  const start = useCallback(() => {
    if (reduce()) return;
    if (window.scrollY > document.documentElement.scrollHeight - window.innerHeight * 1.2) jump(0);
    y.current = window.scrollY;
    setMode('play');
  }, []);

  // arranque: botón (evento) o enlace #/cine (main.jsx deja la marca)
  useEffect(() => {
    window.addEventListener('cine:start', start);
    let t = 0;
    if (window.__cineAuto) { loop.current = true; t = setTimeout(start, 2600); } // espera la intro del faro
    return () => { window.removeEventListener('cine:start', start); clearTimeout(t); };
  }, [start]);

  // bajar solo
  useEffect(() => {
    if (mode !== 'play') return undefined;
    let raf = 0; let last = performance.now();
    const root = document.documentElement;
    const tick = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      const max = root.scrollHeight - window.innerHeight;
      const pinned = [...document.querySelectorAll(PINS)].some((el) => Math.abs(el.getBoundingClientRect().top) < 2);
      y.current += (max / DURATION) * (pinned ? SLOW : 1) * dt;
      if (y.current >= max) {
        jump(max);
        if (loop.current) { setTimeout(() => { jump(0); y.current = 0; }, 2500); last = now + 2500; y.current = 0; }
        else { setMode('end'); return; }
      } else jump(y.current);
      setProg(max > 0 ? y.current / max : 0);
      const secs = [...document.querySelectorAll('.home [data-chapter]')];
      const cur = secs.filter((s) => s.getBoundingClientRect().top < window.innerHeight / 2).pop();
      setScene(cur ? cur.dataset.chapter : '');
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [mode]);

  // controles: pausa y salida
  useEffect(() => {
    if (mode === 'off') return undefined;
    document.documentElement.classList.add('is-cine');
    const onKey = (e) => {
      if (e.key === ' ') { e.preventDefault(); setMode((m) => (m === 'play' ? 'pause' : m === 'pause' ? (y.current = window.scrollY, 'play') : m)); }
      else if (e.key === 'Escape' || ['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp'].includes(e.key)) stop();
    };
    const onUser = () => stop();
    window.addEventListener('keydown', onKey);
    window.addEventListener('wheel', onUser, { passive: true });
    window.addEventListener('touchmove', onUser, { passive: true });
    return () => {
      document.documentElement.classList.remove('is-cine');
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('wheel', onUser);
      window.removeEventListener('touchmove', onUser);
    };
  }, [mode, stop]);

  const toggle = () => setMode((m) => (m === 'play' ? 'pause' : (y.current = window.scrollY, 'play')));

  return createPortal(
    <>
      {mode === 'off' && !reduce() && (
        <button type="button" className={`cine-fab${fab ? ' is-on' : ''}`} onClick={start} tabIndex={fab ? 0 : -1}>
          <span aria-hidden="true">▶</span> Modo cine
        </button>
      )}
      {mode !== 'off' && (
        <div className={`cine is-${mode}`}>
          <div className="cine__top" onClick={toggle} />
          <div className="cine__tap" onClick={toggle} aria-hidden="true" />
          <div className="cine__bottom">
            <button type="button" className="cine__btn" onClick={mode === 'end' ? start : toggle} aria-label={mode === 'play' ? 'Pausar' : 'Reproducir'}>
              {mode === 'play' ? '❚❚' : mode === 'end' ? '↺' : '▶'}
            </button>
            <div className="cine__info">
              <span>{mode === 'end' ? 'Fin del recorrido' : scene}</span>
              <i className="cine__bar"><b style={{ transform: `scaleX(${prog})` }} /></i>
            </div>
            {mode === 'end'
              ? <button type="button" className="cine__again" onClick={start}>Volver a ver ↺</button>
              : <span className="cine__hint">Espacio: pausa · Esc: salir</span>}
            <button type="button" className="cine__btn" onClick={stop} aria-label="Salir del modo cine">×</button>
          </div>
        </div>
      )}
    </>,
    document.body,
  );
}
