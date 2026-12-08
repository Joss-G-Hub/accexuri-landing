/*
  Pintura que chorrea (gotas R2): a las palabras resaltadas les salen gotas finas desde la pata
  de algunas letras, unidas a la letra como pintura de verdad, con un brillo en la punta;
  de vez en cuando cae una gotita.
  Palabras: portada "UN PRIVILEGIO.", Productos "CIUDAD.", Contacto "TU ESTILO."
  Cómo funciona: se dibuja la palabra en un canvas para encontrar dónde terminan las patas de
  las letras; ahí se ponen las gotas (SVG). Un filtro "goo" redondea la unión de la gota con la letra.
  Las animaciones están en home.css (bloque "Pintura que chorrea").
*/
const NS = 'http://www.w3.org/2000/svg';
const TARGETS = [
  { sel: '.ch-street__title .ln:last-child > span', d0: 2.6 }, // portada: espera a que entre el título
  { sel: '.tt-weld__w.is-hot', d0: 1.3 },                       // Productos: "ciudad."
  { sel: '.tt-slide__l--1 > span', d0: 1.3 },                   // Contacto: "tu estilo."
];
// R2: pocas gotas y finas
const CFG = { pick: 0.3, L: [12, 26], longL: [34, 46], w: [0.22, 0.3], max: 0.06 }; // w y max: grosor de la gota

const el = (n, a) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); return e; };
const rnd = (s) => () => { s = (s * 9301 + 49297) % 233280; return s / 233280; }; // siempre las mismas gotas

function defs() {
  if (document.getElementById('drip-goo')) return;
  const s = el('svg', { width: 0, height: 0, 'aria-hidden': 'true' });
  s.style.position = 'absolute';
  s.innerHTML = '<filter id="drip-goo" filterUnits="userSpaceOnUse" x="-200" y="-300" width="4000" height="1200">'
    + '<feGaussianBlur in="SourceGraphic" stdDeviation="2.4" result="b"/>'
    + '<feColorMatrix in="b" values="1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 24 -10"/></filter>';
  document.body.appendChild(s);
}

// columnas donde terminan las patas de las letras (justo encima de la línea base)
function stems(text, fs, font, ls, base) {
  const c = document.createElement('canvas');
  const W = Math.ceil(fs * text.length * 0.8);
  c.width = W; c.height = Math.ceil(base + 10);
  const ctx = c.getContext('2d');
  ctx.font = font;
  if ('letterSpacing' in ctx) ctx.letterSpacing = ls;
  ctx.fillText(text, 0, base);
  const row = ctx.getImageData(0, Math.round(base - 3), W, 1).data;
  const runs = [];
  let s = -1;
  for (let x = 0; x < W; x++) {
    const on = row[x * 4 + 3] > 128;
    if (on && s < 0) s = x;
    if (!on && s >= 0) { runs.push([s, x]); s = -1; }
  }
  return runs.filter((r) => r[1] - r[0] > fs * 0.06);
}

function build(word, d0, seed, still) {
  word.querySelector(':scope > .drips')?.remove();
  const cs = getComputedStyle(word);
  const fs = parseFloat(cs.fontSize);
  const k = Math.min(1, fs / 110); // en pantallas chicas, gotas más cortas
  let text = word.textContent;
  if (cs.textTransform === 'uppercase') text = text.toUpperCase();
  // línea base: un marcador invisible al final de la palabra
  const mark = document.createElement('i');
  mark.style.cssText = 'display:inline-block;width:0;height:0';
  word.appendChild(mark);
  const base = mark.offsetTop;
  mark.remove();
  const W = word.offsetWidth;
  const svg = el('svg', { class: `drips${still ? ' is-still' : ''}`, width: W, height: base + 140, viewBox: `0 0 ${W} ${base + 140}`, 'aria-hidden': 'true' });
  svg.style.setProperty('--d0', `${d0}s`);
  const clip = el('clipPath', { id: `drip-clip-${seed}` });
  clip.appendChild(el('rect', { x: -20, y: base - 5, width: W + 40, height: 200 }));
  svg.appendChild(clip);
  const g = el('g', { filter: 'url(#drip-goo)', 'clip-path': `url(#drip-clip-${seed})` });
  const R = rnd(17 + seed * 13);
  const tips = [];
  let long = 0;
  stems(text, fs, `${cs.fontWeight} ${fs}px ${cs.fontFamily}`, cs.letterSpacing, base).forEach((r, j) => {
    if (R() > CFG.pick) return;
    const rw = r[1] - r[0];
    const w = Math.max(3, Math.min(rw * (CFG.w[0] + R() * (CFG.w[1] - CFG.w[0])), fs * CFG.max));
    const x = r[0] + rw / 2 + (R() - 0.5) * (rw - w) * 0.6;
    let L = (CFG.L[0] + R() * (CFG.L[1] - CFG.L[0])) * k;
    if (!long && R() < 0.35) { long = 1; L = (CFG.longL[0] + R() * (CFG.longL[1] - CFG.longL[0])) * k; }
    const d = 0.1 + j * 0.06 + R() * 0.4;
    const dur = 1.4 + R() * 1.2;
    const st = `--L:${L.toFixed(1)}px;--d:${d.toFixed(2)}s;--t:${dur.toFixed(2)}s`;
    // base ancha pegada a la pata de la letra: hace la unión curva entre letra y gota
    const e = el('ellipse', { cx: x, cy: base - 1, rx: Math.max(w * 0.6, Math.min(rw / 2 - 1, w * 1.25)), ry: 3.5, class: 'de' });
    e.setAttribute('style', st);
    g.appendChild(e);
    const rc = el('rect', { x: x - w / 2, y: base - 6, width: w, height: L + 6, rx: w / 2, class: 'dr' });
    rc.setAttribute('style', st);
    g.appendChild(rc);
    const b = el('circle', { cx: x, cy: base, r: w * 0.9, class: 'db' });
    b.setAttribute('style', st);
    g.appendChild(b);
    tips.push({ x, w, st, d, dur });
  });
  svg.appendChild(g);
  tips.forEach((o, j) => {
    const h = el('ellipse', { cx: o.x - o.w * 0.22, cy: base - o.w * 0.25, rx: o.w * 0.16, ry: o.w * 0.26, class: 'dg' });
    h.setAttribute('style', o.st);
    svg.appendChild(h);
    if (j === 1) { // una gotita que cae de vez en cuando
      const f = el('circle', { cx: o.x, cy: base, r: o.w * 0.5, class: 'df' });
      f.setAttribute('style', `${o.st};--fd:${(o.d + o.dur + 1 + R() * 2).toFixed(2)}s`);
      svg.appendChild(f);
    }
  });
  word.appendChild(svg);
}

// Pone las gotas en las 3 palabras. Si cambia el tamaño de la pantalla, las vuelve a calcular ya quietas.
export function initDrips() {
  if (!document.fonts) return () => {};
  let first = true;
  let raf = 0;
  const run = () => {
    defs();
    let seed = 0;
    TARGETS.forEach(({ sel, d0 }) => document.querySelectorAll(sel).forEach((w) => build(w, d0, seed++, !first)));
    first = false;
  };
  document.fonts.ready.then(run);
  const onResize = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => setTimeout(run, 150)); };
  window.addEventListener('resize', onResize);
  return () => { window.removeEventListener('resize', onResize); cancelAnimationFrame(raf); };
}
