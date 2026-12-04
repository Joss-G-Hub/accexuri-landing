import { useEffect } from 'react';

/*
  Motor de movimiento (parallax y animaciones ligadas al scroll).
  Se activa con atributos/clases en el HTML, sin librerías externas:

  data-speed="0.2"   Parallax: el elemento se mueve más lento (+) o más rápido (−) que el scroll.
                     Escribe la variable CSS --py.
  data-progress      Progreso de la sección mientras cruza la pantalla, de 0 (entrando por abajo)
                     a 1 (saliendo por arriba). Escribe --p. El CSS lo usa para escalar, girar, etc.
  data-pin           Para secciones "fijadas" (contenido position: sticky). Progreso de 0 a 1
                     mientras la sección está fija. Escribe --p. Se usa para el scroll horizontal.
  data-count="120"   Número que cuenta desde 0 hasta el valor al aparecer en pantalla.
  .reveal            Aparece deslizándose al entrar en pantalla (añade .is-in).
  .words             Divide el texto en palabras para animarlas una por una.

  Además escribe --page-p (progreso de toda la página) en la barra superior .progress.
  Respeta la opción del sistema "reducir movimiento".
*/

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

function splitWords(el) {
  if (el.dataset.splitDone) return;
  const walk = (node) => {
    [...node.childNodes].forEach((child) => {
      if (child.nodeType === 3) {
        const parts = child.textContent.split(/(\s+)/);
        const frag = document.createDocumentFragment();
        parts.forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
          const w = document.createElement('span');
          w.className = 'w';
          const inner = document.createElement('span');
          inner.className = 'w__i';
          inner.textContent = part;
          w.appendChild(inner);
          frag.appendChild(w);
        });
        child.replaceWith(frag);
      } else if (child.nodeType === 1 && !child.classList.contains('w')) {
        walk(child);
      }
    });
  };
  walk(el);
  el.querySelectorAll('.w__i').forEach((w, i) => w.style.setProperty('--i', i));
  el.dataset.splitDone = '1';
}

function countUp(el) {
  const target = parseFloat(el.dataset.count);
  const dur = 1400;
  const t0 = performance.now();
  const step = (t) => {
    const k = clamp((t - t0) / dur);
    const eased = 1 - Math.pow(1 - k, 3);
    el.textContent = Math.round(target * eased).toLocaleString('es');
    if (k < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

// Escribe una variable CSS solo si cambió. Cada escritura obliga al navegador a recalcular
// los estilos de ese elemento y todo lo que tiene dentro, así que evitar las repetidas
// es lo que mantiene el scroll fluido.
const lastVar = new WeakMap();
export function setVar(el, name, value) {
  if (!el) return;
  let m = lastVar.get(el);
  if (!m) { m = {}; lastVar.set(el, m); }
  const v = String(value);
  if (m[name] === v) return;
  m[name] = v;
  el.style.setProperty(name, v);
}

// Avance (0 a 1) de una escena fija: cuenta solo el tramo en que su contenido está pegado
// a la pantalla, sin el margen de arriba y abajo que se usa para el fundido entre partes.
export function pinProgress(el) {
  if (!el) return 0; // la escena ya se desmontó (p. ej. al ir a la 404)
  const r = el.getBoundingClientRect();
  const cs = getComputedStyle(el);
  const pt = parseFloat(cs.paddingTop) || 0;
  const pb = parseFloat(cs.paddingBottom) || 0;
  const room = r.height - pt - pb - window.innerHeight;
  return room > 0 ? Math.min(1, Math.max(0, -(r.top + pt) / room)) : 0;
}

export function useMotion(key) {
  useEffect(() => {
    const root = document.documentElement;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    document.querySelectorAll('.words').forEach(splitWords);
    const reveals = [...document.querySelectorAll('.reveal, .reveal-img, .words')];
    const counters = [...document.querySelectorAll('[data-count]')];

    if (reduce) {
      reveals.forEach((el) => el.classList.add('is-in'));
      counters.forEach((el) => { el.textContent = el.dataset.count; });
      return undefined;
    }

    // Aparición al entrar en pantalla
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.classList.add('is-in');
        if (e.target.dataset.count) countUp(e.target);
        io.unobserve(e.target);
      }),
      { threshold: 0.15, rootMargin: '0px 0px -6% 0px' }
    );
    reveals.forEach((el) => io.observe(el));
    counters.forEach((el) => { el.textContent = '0'; io.observe(el); });

    // Capas ligadas al scroll
    const speed = [...document.querySelectorAll('[data-speed]')];
    const prog = [...document.querySelectorAll('[data-progress]')];
    const pins = [...document.querySelectorAll('[data-pin]')];
    const bar = document.querySelector('.progress'); // barra de progreso de arriba
    let raf = 0;

    const update = () => {
      raf = 0;
      const vh = window.innerHeight;
      const max = document.documentElement.scrollHeight - vh;
      setVar(bar, '--page-p', max > 0 ? (window.scrollY / max).toFixed(3) : '0');

      for (const el of speed) {
        const box = (el.parentElement || el).getBoundingClientRect();
        if (box.bottom < -300 || box.top > vh + 300) continue;
        const offset = box.top + box.height / 2 - vh / 2;
        setVar(el, '--py', `${(-offset * parseFloat(el.dataset.speed)).toFixed(1)}px`);
      }
      for (const el of prog) {
        const r = el.getBoundingClientRect();
        if (r.bottom < -100 || r.top > vh + 100) continue;
        setVar(el, '--p', clamp((vh - r.top) / (vh + r.height)).toFixed(3));
      }
      for (const el of pins) {
        const r = el.getBoundingClientRect();
        if (r.bottom < -100 || r.top > vh + 100) continue;
        setVar(el, '--p', pinProgress(el).toFixed(4));
      }
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };

    const fine = window.matchMedia('(pointer: fine)').matches;

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    root.classList.toggle('has-fine-pointer', fine);

    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [key]);
}
