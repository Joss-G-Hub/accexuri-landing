import { useEffect, useRef, useState } from 'react';

/*
  Títulos de cada escena. Cada uno tiene su propio estilo y su propia entrada,
  para que ninguno se repita:
    MarkerTitle   → Nosotros: palabras que suben + marcador neón que subraya "quién eres."
    ChromaTitle   → Líneas: entra en diagonal y debajo crecen tres barras (lima, naranja, turquesa)
    WeldTitle     → Productos: las palabras suben como pistones, "ciudad" brilla en neón
                    y las dos líneas se separan al bajar (con --p de la escena fija)
    StickerTitle  → Comunidad: palabras como stickers que se estampan
    SlideTitle    → Contacto: las dos líneas llegan de lados opuestos, inclinadas a 35°, y la segunda se enciende
  Se activan una sola vez, cuando el título entra en pantalla (data-in="1").
*/
const reduce = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function useInView(threshold = 0.35) {
  const ref = useRef(null);
  const [inView, setIn] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    if (reduce()) { setIn(true); return undefined; }
    const io = new IntersectionObserver(([en]) => { if (en.isIntersecting) { setIn(true); io.disconnect(); } }, { threshold });
    // se observa el contenedor: el título empieza recortado (clip-path) y por sí solo nunca "se ve"
    io.observe(el.parentElement || el);
    return () => io.disconnect();
  }, [threshold]);
  return [ref, inView];
}

const words = (t) => t.split(' ');

export function MarkerTitle({ lines, className = '' }) {
  const [ref, inV] = useInView();
  let n = 0;
  return (
    <h2 ref={ref} className={`tt tt-marker ${className}`} data-in={inV ? '1' : undefined} aria-label={lines.join(' ')}>
      {lines.map((l, li) => (
        <span key={l} className={`tt-marker__l tt-marker__l--${li}`} aria-hidden="true">
          {words(l).map((w) => <span key={w + n} className="tt-w" style={{ '--i': n++ }}><span>{w}</span></span>)}
        </span>
      ))}
    </h2>
  );
}

export function ChromaTitle({ text, className = '' }) {
  const [ref, inV] = useInView();
  return (
    <h2 ref={ref} className={`tt tt-chroma ${className}`} data-in={inV ? '1' : undefined} data-text={text}>
      <span>{text}</span>
    </h2>
  );
}

export function WeldTitle({ text, className = '' }) {
  const [ref, inV] = useInView();
  // "Accesorios que mueven la ciudad." → dos líneas; la última palabra va resaltada
  const all = words(text);
  const cut = Math.ceil(all.length / 2) - 1;
  const lines = [all.slice(0, cut), all.slice(cut)];
  let n = 0;
  return (
    <h2 ref={ref} className={`tt tt-weld ${className}`} data-in={inV ? '1' : undefined} aria-label={text}>
      {lines.map((ln, li) => (
        <span className={`tt-weld__l tt-weld__l--${li}`} key={li} aria-hidden="true">
          {ln.map((w, wi) => {
            const i = n++;
            const hot = li === 1 && wi === ln.length - 1;
            return (
              <span className="tt-weld__m" key={wi}>
                <span className={`tt-weld__w${hot ? ' is-hot' : ''}`} style={{ '--i': i }}>{w}</span>
              </span>
            );
          })}
        </span>
      ))}
    </h2>
  );
}

const ROT = [-6, 4, -3, 7, -5, 3];

export function StickerTitle({ text, className = '' }) {
  const [ref, inV] = useInView();
  return (
    <h2 ref={ref} className={`tt tt-sticker ${className}`} data-in={inV ? '1' : undefined} aria-label={text}>
      {words(text).map((w, i) => (
        <span key={i} className="tt-sticker__w" style={{ '--i': i, '--r': `${ROT[i % ROT.length]}deg` }} aria-hidden="true">{w}</span>
      ))}
    </h2>
  );
}

export function SlideTitle({ lines, className = '' }) {
  const [ref, inV] = useInView(0.5);
  return (
    <h2 ref={ref} className={`tt tt-slide ${className}`} data-in={inV ? '1' : undefined} aria-label={lines.join(' ')}>
      {lines.map((l, i) => <span key={i} className={`tt-slide__l tt-slide__l--${i}`} aria-hidden="true"><span>{l}</span></span>)}
    </h2>
  );
}
