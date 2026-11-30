import { useEffect, useRef } from 'react';

/*
  Cursor propio (solo computadora con mouse y sin "reducir movimiento"):
  un punto neón que sigue al mouse exacto y un aro que lo sigue con un poco de retraso.
  Sobre enlaces, botones y productos el aro crece; al hacer clic se encoge.
  En campos de texto vuelve el cursor normal para poder escribir.
*/
const HOVER = 'a, button, [role="tab"], .ring__item, .ev, .flip, canvas, .mirror__tilt';
const TEXT = 'input, textarea, select';

export default function Cursor() {
  const dot = useRef(null);
  const ring = useRef(null);
  useEffect(() => {
    const fine = window.matchMedia('(pointer: fine)').matches;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!fine || reduce) return undefined;
    document.documentElement.classList.add('has-cursor');
    let x = -100, y = -100, rx = -100, ry = -100, raf = 0;
    const tick = () => {
      rx += (x - rx) * 0.18; ry += (y - ry) * 0.18;
      ring.current.style.transform = `translate(${rx}px, ${ry}px)`;
      raf = requestAnimationFrame(tick);
    };
    const move = (e) => {
      x = e.clientX; y = e.clientY;
      dot.current.style.transform = `translate(${x}px, ${y}px)`;
      const t = e.target;
      const root = document.documentElement;
      root.classList.toggle('cursor-hover', !!t.closest?.(HOVER));
      root.classList.toggle('cursor-text', !!t.closest?.(TEXT));
      root.classList.remove('cursor-out');
    };
    const downF = () => document.documentElement.classList.add('cursor-down');
    const upF = () => document.documentElement.classList.remove('cursor-down');
    const out = () => document.documentElement.classList.add('cursor-out');
    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('pointerdown', downF);
    window.addEventListener('pointerup', upF);
    document.addEventListener('pointerleave', out);
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      document.documentElement.classList.remove('has-cursor', 'cursor-hover', 'cursor-text', 'cursor-down', 'cursor-out');
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerdown', downF);
      window.removeEventListener('pointerup', upF);
      document.removeEventListener('pointerleave', out);
    };
  }, []);
  return (
    <>
      <span className="cur-ring" ref={ring} aria-hidden="true" />
      <span className="cur-dot" ref={dot} aria-hidden="true" />
    </>
  );
}
