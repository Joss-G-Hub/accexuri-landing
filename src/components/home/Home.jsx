import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { HOME, LINES, ABOUT, COMPARE, PRODUCTS } from '../../data/content.js';
import { photo } from '../../data/photos.js';
import { to } from '../../lib/router.js';
import { setVar, pinProgress } from '../../lib/motion.js';
import { startCinema } from '../CinemaMode.jsx';
import { goContact } from '../../lib/contact.js';
import ContactForm from './ContactForm.jsx';
import Photo from './Photo.jsx';
import { MarkerTitle, ChromaTitle, WeldTitle, StickerTitle, SlideTitle } from './titles.jsx';
import { initDrips } from '../../lib/drips.js';
import EcuadorMap, { porCiudad } from './EcuadorMap.jsx';
import { useDistribuidores } from '../../lib/distribuidoresApi.js';
import HeadlightIntro, { introPending } from './HeadlightIntro.jsx';
import { startCityLights } from './cityLights.js';
import './home.css';

/*
  Accexuri — una sola experiencia que se recorre bajando (sin páginas ni pestañas).
  Ocho escenas, cada una con una forma distinta para no repetir bloques:
    01 La calle    → X gigante como ventana: la escena a color dentro de la X, en gris afuera
    02 Nosotros    → manifiesto que se ilumina con el scroll + productos en espejos retrovisores
    03 Líneas      → aro de magnesio y cigüeñal reales que giran y toman el color de la línea
    04 Productos   → vitrina 3D giratoria de repuestos Xuri + película horizontal con fotos
    05 Rider       → titular relleno de foto + franja diagonal de equipamiento
    06 Comunidad   → fondo neón, eventos del grupo (bloque de blog)
    07 Distribuidores → mapa de Ecuador con luces en las ciudades + lista de distribuidores
    08 Contacto    → letrero de la X en 3D que se enciende + formulario
  Al final, las luces de la calle vuelven y forman el logo de Accexuri (cierre).
  Entre escenas hay un "túnel": luces que pasan a los lados y el nombre gigante en 3D.
  Arriba, los capítulos en letra pequeña para saltar a cada escena; abajo, un tacómetro
  marca cuánto llevas recorrido. Los enlaces #/nosotros, #/productos… llevan a su escena.
*/

const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const CHAPTERS = ['street', 'about', 'levels', 'products', 'rider', 'community', 'dealers', 'contact'].map((k) => HOME[k]);
const TOTAL = String(CHAPTERS.length).padStart(2, '0');
const num = (i) => String(i + 1).padStart(2, '0');

/* Asfalto: textura de ruido generada una vez en un canvas (sin descargar imágenes). */
function makeAsphalt() {
  const c = document.createElement('canvas');
  c.width = c.height = 220;
  const g = c.getContext('2d');
  const img = g.createImageData(220, 220);
  for (let i = 0; i < img.data.length; i += 4) {
    const r = Math.random();
    const v = r > 0.985 ? 120 + Math.random() * 80 : 8 + Math.random() * 18; // granos claros sueltos
    img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
    img.data[i + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  return c.toDataURL('image/png');
}

/*
  Avance del recorrido: el capítulo activo (para el menú) y cuánto llevas de la página
  (para la aguja del tacómetro). La aguja se mueve sin volver a renderizar React.
*/
function useRide(tachRef, readRef) {
  const [active, setActive] = useState(0);
  useEffect(() => {
    let raf = 0, last = -1;
    const secs = [...document.querySelectorAll('.home [data-chapter]')];
    const update = () => {
      raf = 0;
      let i = 0;
      while (i < secs.length - 1 && secs[i + 1].getBoundingClientRect().top <= LINE) i += 1;
      if (i !== last) { last = i; setActive(i); }
      // entrada de cada escena (--e de 0 a 1) para la transición diagonal
      const vh = window.innerHeight;
      secs.forEach((el) => {
        const top = el.getBoundingClientRect().top;
        setVar(el, '--e', Math.min(1, Math.max(0, (vh - top) / (vh * 0.75))).toFixed(2));
      });
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const t = max > 0 ? Math.min(1, window.scrollY / max) : 0;
      setVar(tachRef.current, '--t', t.toFixed(3));
      if (readRef.current) readRef.current.textContent = `${Math.round(t * 100)}%`;
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    // escenas fuera de pantalla: animaciones en pausa (ahorra trabajo mientras bajas)
    const scenes = [...document.querySelectorAll('.home > section, .home > .gate')];
    const off = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle('is-off', !e.isIntersecting)), { rootMargin: '25% 0px' });
    scenes.forEach((el) => off.observe(el));
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => { cancelAnimationFrame(raf); off.disconnect(); window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll); };
  }, [tachRef, readRef]);
  return active;
}

/* Velocidad: mientras más rápido bajas, más sube --v (0 a 1). La aguja del velocímetro
   se dispara y aparecen líneas de velocidad en los bordes. */
function useSpeed() {
  useEffect(() => {
    if (reduceMotion()) return undefined;
    const fx = document.querySelector('.speedfx') || document.createElement('i');
    const els = () => document.querySelectorAll('.speedfx, .tacho');
    const put = (v) => els().forEach((el) => setVar(el, '--v', v));
    let lastY = window.scrollY, lastT = performance.now(), v = 0, raf = 0;
    const loop = (now) => {
      const dy = Math.abs(window.scrollY - lastY);
      const dt = Math.max(1, now - lastT);
      lastY = window.scrollY; lastT = now;
      const target = Math.min(1, (dy / dt) / 4); // 4 px/ms ≈ bajar muy rápido
      v += (target - v) * (target > v ? 0.35 : 0.06); // sube rápido, baja suave
      fx.classList.toggle('is-fast', v > 0.35);
      put(v.toFixed(2));
      raf = v > 0.002 ? requestAnimationFrame(loop) : 0;
      if (!raf) { put('0'); fx.classList.remove('is-fast'); }
    };
    const onScroll = () => { if (!raf) { lastT = performance.now(); raf = requestAnimationFrame(loop); } };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => { window.removeEventListener('scroll', onScroll); cancelAnimationFrame(raf); };
  }, []);
}

/* Estela de faro: al cambiar de escena, una luz cruza la pantalla con el color de la escena
   (de izquierda a derecha al bajar, al revés al subir). */
const SWEEP_COLORS = ['#DDDE00', '#EA9334', '#74CECA'];
function Sweep({ active }) {
  const prev = useRef(active);
  const [shot, setShot] = useState(null);
  useEffect(() => {
    if (prev.current === active) return undefined;
    const dir = active > prev.current ? 1 : -1;
    prev.current = active;
    if (reduceMotion()) return undefined;
    setShot({ k: Date.now(), dir, c: SWEEP_COLORS[active % 3] });
    const t = setTimeout(() => setShot(null), 900);
    return () => clearTimeout(t);
  }, [active]);
  if (!shot) return null;
  return <div className="sweep" key={shot.k} data-dir={shot.dir} style={{ '--sc': shot.c }} aria-hidden="true"><i /><i /><i /></div>;
}

const LINE = 110; // línea de referencia: justo debajo de la barra de arriba
// Lleva a la escena con ese id ('nosotros', 'productos'…). 'inicio' va arriba del todo.
export function scrollToChapter(id, instant = false) {
  const i = CHAPTERS.findIndex((c) => c.id === id);
  const el = document.querySelectorAll('.home [data-chapter]')[i];
  if (!el) return;
  const y = i <= 0 ? 0 : el.getBoundingClientRect().top + window.scrollY - (LINE - 1);
  window.scrollTo({ top: y, behavior: instant || reduceMotion() ? 'instant' : 'smooth' });
}
// Enlace a una escena: funciona aunque se haga clic dos veces seguidas en el mismo.
const go = (id) => (e) => {
  e.preventDefault();
  if (window.location.hash !== to(id)) window.history.replaceState(null, '', to(id));
  scrollToChapter(id);
};

/* Menú de capítulos, arriba. Solo se ve arriba del todo (en la portada); al bajar o subir por la página queda escondido
   y en la barra quedan el logo, el reloj, Dónde comprar y Ser distribuidor. */
function useHideOnScroll() {
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    let raf = 0;
    const check = () => { raf = 0; setHidden(window.scrollY > 200); };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(check); };
    window.addEventListener('scroll', onScroll, { passive: true });
    check();
    return () => { window.removeEventListener('scroll', onScroll); cancelAnimationFrame(raf); };
  }, []);
  return hidden;
}

function ChapterBar({ active }) {
  const hidden = useHideOnScroll();
  return (
    <nav className={`chbar${hidden ? ' is-hidden' : ''}`} aria-label="Capítulos del inicio">
      <ol>
        {CHAPTERS.map((c, i) => (
          <li key={c.label}>
            <button type="button" aria-current={i === active ? 'step' : undefined} onClick={go(c.id)}>
              <b>{num(i)}</b> <span>{c.label}</span>
            </button>
          </li>
        ))}
      </ol>
    </nav>
  );
}

/* Tacómetro 3D: la aguja sube según cuánto llevas recorrido de la página */
function Tacho({ active, tachRef, readRef }) {
  const ticks = Array.from({ length: 11 }, (_, i) => i); // 0..10, como las rpm x1000
  const R = 62;
  return (
    <div className="tacho" ref={tachRef} aria-hidden="true">
      {/* porcentaje afuera, a la izquierda del reloj */}
      <span className="tacho__read" ref={readRef}>0%</span>
      <div className="tacho__body">
        <svg viewBox="-80 -80 160 160" className="tacho__face">
          <defs>
            <radialGradient id="tachoFace" cx="50%" cy="40%" r="60%">
              <stop offset="0" stopColor="#2a2f37" />
              <stop offset="1" stopColor="#07080a" />
            </radialGradient>
          </defs>
          <circle r="76" fill="url(#tachoFace)" stroke="#3a3f46" strokeWidth="3" />
          {ticks.map((i) => {
            const a = (-120 + (i / 10) * 240) * (Math.PI / 180);
            const big = i % 2 === 0;
            const r1 = big ? R - 12 : R - 6;
            const red = i >= 8;
            return (
              <g key={i}>
                <line x1={Math.sin(a) * r1} y1={-Math.cos(a) * r1} x2={Math.sin(a) * R} y2={-Math.cos(a) * R} stroke={red ? '#EA9334' : '#fff'} strokeWidth={big ? 3 : 1.5} />
                {big && <text x={Math.sin(a) * (R - 22)} y={-Math.cos(a) * (R - 22) + 4} textAnchor="middle" className="tacho__num">{i}</text>}
              </g>
            );
          })}
          <path d={`M ${Math.sin(-2.094) * (R + 6)} ${-Math.cos(-2.094) * (R + 6)} A ${R + 6} ${R + 6} 0 1 1 ${Math.sin(2.094) * (R + 6)} ${-Math.cos(2.094) * (R + 6)}`} fill="none" stroke="rgba(221,222,0,.18)" strokeWidth="3" />
          <path className="tacho__arc" pathLength="1" d={`M ${Math.sin(-2.094) * (R + 6)} ${-Math.cos(-2.094) * (R + 6)} A ${R + 6} ${R + 6} 0 1 1 ${Math.sin(2.094) * (R + 6)} ${-Math.cos(2.094) * (R + 6)}`} fill="none" stroke="#DDDE00" strokeWidth="3" />
        </svg>
        <span className="tacho__needle" />
        <span className="tacho__hub" />
      </div>
      <span className="tacho__label" key={active}>{CHAPTERS[active].label}</span>
    </div>
  );
}

/* Túnel entre capítulos: luces que pasan a los lados y el nombre del capítulo gigante en 3D */
const STREAKS = Array.from({ length: 26 }, (_, i) => ({
  y: (i * 37) % 100,
  l: 12 + ((i * 53) % 30),
  d: i % 2 ? 1 : -1,
  c: ['#DDDE00', '#FFFFFF', '#DDDE00', '#EA9334', '#74CECA'][i % 5],
  s: 0.6 + ((i * 29) % 10) / 10,
}));
// Número pseudoaleatorio fijo (siempre el mismo para cada letra) para variar los efectos.
const rnd = (i, k) => { const x = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return (x - Math.floor(x)) * 2 - 1; };

function Gate({ c, n }) {
  const letters = [...c.label];
  // al aparecer en pantalla, las letras entran de una vez (y se vuelven a armar si regresas)
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) el.classList.add('is-in');
      else el.classList.remove('is-in');
    }, { rootMargin: '-30% 0px -30% 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const word = (cls = '') => (
    <span className={`gate__w ${cls}`}>
      {letters.map((ch, i) => (
        <span key={i} className="gate__l" style={{ '--i': i, '--r1': rnd(i, 1).toFixed(3), '--r2': rnd(i, 2).toFixed(3), '--r3': rnd(i, 3).toFixed(3) }}>{ch}</span>
      ))}
    </span>
  );
  return (
    <section ref={ref} className={`gate gate--${c.fx}`} data-progress aria-hidden="true" style={{ '--sky': c.sky, '--n': letters.length }}>
      <div className="gate__streaks">
        {STREAKS.map((st, i) => (
          <span key={i} style={{ '--y': `${st.y}%`, '--l': `${st.l}vw`, '--dir': st.d, '--c': st.c, '--s': st.s }} />
        ))}
      </div>
      <div className="gate__word">
        {c.fx === 'tricolor'
          ? <>{word('gate__w--a')}{word('gate__w--b')}{word('gate__w--c')}{word('gate__w--main')}</>
          : word('gate__w--main')}
      </div>
      <p className="gate__label">{num(n)} / {TOTAL}</p>
    </section>
  );
}

/* La calle (portada): el banner de Accexuri armado por capas. Fondo de humo (luces en neón), la X de la
   marca translúcida girando detrás, la modelo en la moto y dos puños cruzados formando otra X.
   Al bajar, el fondo se aleja, la modelo sube un poco y, al final, una X neón gigante sale del centro
   girando y barre la pantalla para pasar a la siguiente parte. */
// la X de la marca (la misma de public/marca/isotipo-x.svg y del logo)
const XBOX = '696.71 433.70 15.48 8.24';
const XPATH = 'M711.89 434H707.88L704.83 436.13L702.64 437.66L697.01 441.64H701.18ZM699.79 434L702.44 436.89L704.3 435.62L703.69 434.95H705.3L706.71 434ZM709.38 441.64L706.74 438.67L704.87 439.97L705.49 440.66H703.88L702.47 441.64Z';
// Momento del día según la hora de quien visita: la portada cambia de ambiente
// (mañana con luz azul fría, tarde con reflejo naranja, noche neón) sin perder el neón.
const momentOf = (h) => (h >= 6 && h < 12 ? 'manana' : h >= 12 && h < 19 ? 'tarde' : 'noche');
function useClock() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(t);
  }, []);
  return now;
}

// Mouse en la portada (efecto "velocidad + glitch"): pasa a CSS dónde está el cursor (--mx, --my, de -1 a 1)
// y qué tan rápido se mueve (--sp, de 0 a 1). Con eso, en home.css, la modelo se separa en sombras neón,
// salen rayas de velocidad a los lados y los puños vibran. Solo con mouse y si no se pidió reducir movimiento.
function useStreetMouse(ref) {
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let px = 0, py = 0, pt = 0, sp = 0, raf = 0;
    const tick = () => {
      sp *= 0.9;
      el.style.setProperty('--sp', sp.toFixed(3));
      raf = sp > 0.01 ? requestAnimationFrame(tick) : 0;
      if (!raf) el.style.setProperty('--sp', '0');
    };
    const move = (e) => {
      if (e.pointerType !== 'mouse') return;
      const r = el.getBoundingClientRect(), now = performance.now();
      const v = Math.min(1, (Math.hypot(e.clientX - px, e.clientY - py) / Math.max(16, now - pt)) * 0.9);
      px = e.clientX; py = e.clientY; pt = now; sp = Math.max(sp, v);
      el.style.setProperty('--mx', (((e.clientX - r.left) / r.width - 0.5) * 2).toFixed(3));
      el.style.setProperty('--my', ((Math.min(e.clientY, window.innerHeight) / window.innerHeight - 0.5) * 2).toFixed(3));
      if (!raf) raf = requestAnimationFrame(tick);
    };
    const leave = () => { el.style.setProperty('--mx', '0'); el.style.setProperty('--my', '0'); };
    el.addEventListener('pointermove', move, { passive: true });
    el.addEventListener('pointerleave', leave);
    return () => { el.removeEventListener('pointermove', move); el.removeEventListener('pointerleave', leave); cancelAnimationFrame(raf); };
  }, [ref]);
}

function Street() {
  const d = HOME.street;
  const now = useClock();
  const ref = useRef(null);
  useStreetMouse(ref);
  const hhmm = now.toLocaleTimeString('es-EC', { hour: '2-digit', minute: '2-digit', hour12: false });
  return (
    <section ref={ref} className="ch ch-street" data-pin data-chapter={d.label} data-time={momentOf(now.getHours())}>
      <div className="ch-street__sticky">
        <div className="bn" aria-hidden="true">
          <img className="bn__bg" src={d.banner.fondo} alt="" loading="eager" fetchPriority="high" decoding="async" />
          <img className="bn__x" src={d.banner.x} alt="" loading="eager" decoding="async" />
          <img className="bn__model" src={d.banner.modelo} alt="" loading="eager" fetchPriority="high" decoding="async" />
          {/* rayas de velocidad: aparecen a los lados cuando el mouse se mueve rápido */}
          <span className="bn__speed" />
          {/* puños cruzados en X (dorado y rojo) y el verde debajo */}
          <div className="bn__cross">
            <img className="bn__pu bn__pu--1" src={d.banner.punos[0]} alt="" decoding="async" />
            <img className="bn__pu bn__pu--2" src={d.banner.punos[1]} alt="" decoding="async" />
            <img className="bn__pu bn__pu--3" src={d.banner.punos[2]} alt="" decoding="async" />
          </div>
          <span className="xh__rec"><b /> Grabando · La calle · {hhmm}</span>
        </div>
        <div className="ch-street__copy">
          <h1 className="ch-street__title">
            {d.title.map((l, i) => <span className="ln" key={i} style={{ '--d': `${2.1 + i * 0.12}s` }}><span>{l}</span></span>)}
          </h1>
          <div className="ch-street__cta">
            <a className="btn btn--neon btn--lg" href={to(d.primary.to)} onClick={go(d.primary.to)}>{d.primary.label}</a>
            <a className="ch-link" href={to(d.secondary.to)} onClick={go(d.secondary.to)}>{d.secondary.label} <span aria-hidden="true">→</span></a>
          </div>
        </div>
        {/* sello giratorio: abre el modo cine */}
        <button type="button" className="ch-cine" onClick={startCinema} aria-label="Ver como película">
          <svg viewBox="0 0 120 120" aria-hidden="true">
            <defs><path id="cine-ring" d="M60 60 m-48 0 a48 48 0 1 1 96 0 a48 48 0 1 1 -96 0" /></defs>
            <text><textPath href="#cine-ring">VER COMO PELÍCULA · VER COMO PELÍCULA · </textPath></text>
          </svg>
          <span aria-hidden="true">▶</span>
        </button>
        <div className="ch-street__scroll" aria-hidden="true"><i /></div>
        {/* salida: X neón gigante que barre la pantalla; detrás, una X oscura que la cierra */}
        <svg className="bn__sweep" viewBox={XBOX} aria-hidden="true"><path d={XPATH} /></svg>
        <svg className="bn__sweep bn__sweep--dark" viewBox={XBOX} aria-hidden="true"><path d={XPATH} /></svg>
      </div>
    </section>
  );
}

/* Retrovisor: marco cromado, vidrio con reflejos de la calle que pasan y el producto adentro.
   Se inclina siguiendo el mouse. */
function Mirror({ m, i }) {
  const ref = useRef(null);
  const onMove = (e) => {
    const r = ref.current.getBoundingClientRect();
    ref.current.style.setProperty('--tx', ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
    ref.current.style.setProperty('--ty', ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
  };
  const onLeave = () => { ref.current.style.setProperty('--tx', 0); ref.current.style.setProperty('--ty', 0); };
  return (
    <figure className={`mirror mirror--${i}`} data-speed={[undefined, -0.12, 0.1][i]}>
      <div className="mirror__tilt" ref={ref} onPointerMove={onMove} onPointerLeave={onLeave}>
        <div className="mirror__frame">
          <div className="mirror__glass">
            <span className="mirror__street" aria-hidden="true" />
            <Photo p={m.photo} alt={m.alt} className="mirror__img" />
            <span className="mirror__shine" aria-hidden="true" />
          </div>
        </div>
        <span className="mirror__label">{m.label}</span>
        <span className="mirror__arm" aria-hidden="true"><i /></span>
      </div>
    </figure>
  );
}

/* Misión / Visión: tarjetas que giran al tocarlas o al pasar el mouse */
// Tarjetas de misión y visión: se dan la vuelta solas al bajar (cuando llegan a la mitad
// de la pantalla; la segunda un poco después) y vuelven al subir. Tocarlas también las gira.
function FlipCard({ k, title, text, n, i = 0 }) {
  const ref = useRef(null);
  const [auto, setAuto] = useState(false);
  const [manual, setManual] = useState(false);
  useEffect(() => {
    let raf = 0;
    const check = () => {
      raf = 0;
      if (!ref.current) return;
      const r = ref.current.getBoundingClientRect();
      setAuto(r.top + r.height / 2 < window.innerHeight * (0.62 - i * 0.1));
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(check); };
    check();
    window.addEventListener('scroll', on, { passive: true });
    return () => { window.removeEventListener('scroll', on); cancelAnimationFrame(raf); };
  }, [i]);
  const open = auto !== manual;
  return (
    <button type="button" ref={ref} className={`flip flip--${k}`} aria-pressed={open} onClick={() => setManual((v) => !v)}>
      <span className="flip__inner">
        <span className="flip__front">
          <small>{n}</small>
          <b>{title}</b>
          <span className="flip__hint">Sigue bajando <i aria-hidden="true">↻</i></span>
          <img src="marca/isotipo-x.svg" alt="" aria-hidden="true" />
        </span>
        <span className="flip__back">
          <small>{title}</small>
          <span>{text}</span>
        </span>
      </span>
    </button>
  );
}

/* Nosotros */
function About() {
  const d = HOME.about;
  return (
    <section className="ch ch-bike" data-progress data-chapter={d.label}>
      <div className="ch-bike__grid">
        <MarkerTitle lines={d.title} className="ch-bike__title" />
        <div className="ch-bike__mirrors">
          {d.mirrors.map((m, i) => <Mirror m={m} i={i} key={m.alt} />)}
        </div>
        <div className="ch-bike__side">
          <ol className="ch-bike__pillars">
            {d.pillars.map((p, i) => <li key={p} style={{ '--i': i }}>{p}</li>)}
          </ol>
        </div>
        <div className="ch-bike__mv">
          <FlipCard k="mision" n="01" title="Misión" text={ABOUT.mission} />
          <FlipCard k="vision" n="02" title="Visión" text={ABOUT.vision} i={1} />
        </div>
      </div>
    </section>
  );
}

/* Líneas: escena fija que avanza con el scroll, como un video. Al bajar pasan
   Estándar → PRO → XTREME; cada línea muestra dos repuestos reales distintos
   (Xuri Premium / Racing). Las barras de abajo se llenan con el scroll y las
   pestañas llevan a esa parte del recorrido. */
const DEPTH = [6, 5, 4, 3, 2, 1];
const LINE_PRODUCTS = {
  estandar: [
    { key: 'bateria', label: 'Batería gel', kind: 'float' },
    { key: 'bobinaBujia', label: 'Bobina de bujía', kind: 'float' },
  ],
  pro: [
    { key: 'motorArranque', label: 'Motor de arranque', kind: 'float' },
    { key: 'aroMagnesio', label: 'Aro de magnesio', kind: 'wheel' },
  ],
  xtreme: [
    { key: 'ciguenal', label: 'Cigüeñal CG150', kind: 'crank' },
    { key: 'cilindro', label: 'Cilindro 200NS', kind: 'float' },
  ],
};

function Levels() {
  const d = HOME.levels;
  const [line, setLine] = useState(0);
  const sec = useRef(null);
  const duo = useRef(null);
  const bars = useRef(null);

  useEffect(() => {
    const el = sec.current;
    let raf = 0;
    const update = () => {
      raf = 0;
      const p = pinProgress(el);
      for (let i = 0; i < 3; i += 1) setVar(bars.current, `--b${i}`, Math.min(1, Math.max(0, p * 3 - i)).toFixed(3));
      setLine(Math.min(2, Math.floor(p * 3)));
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', on, { passive: true });
    window.addEventListener('resize', on);
    return () => { window.removeEventListener('scroll', on); window.removeEventListener('resize', on); cancelAnimationFrame(raf); };
  }, []);

  const go = (i) => {
    const r = sec.current.getBoundingClientRect();
    const cs = getComputedStyle(sec.current);
    const pt = parseFloat(cs.paddingTop) || 0;
    const room = r.height - pt - (parseFloat(cs.paddingBottom) || 0) - window.innerHeight;
    const y = window.scrollY + r.top + pt + room * (i / 3 + 0.06);
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: y, behavior: reduce ? 'instant' : 'smooth' });
  };
  const onMove = (e) => {
    const r = duo.current.getBoundingClientRect();
    duo.current.style.setProperty('--tx', ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
    duo.current.style.setProperty('--ty', ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
  };
  const onLeave = () => { duo.current.style.setProperty('--tx', 0); duo.current.style.setProperty('--ty', 0); };
  const it = LINES.items[line];

  return (
    <section className="ch ch-levels" ref={sec} data-line={it.key} data-chapter={d.label}>
      <div className="ch-levels__sticky">
        <div className="ch-levels__ghost" aria-hidden="true" key={`g-${it.key}`}>{it.name}</div>
        <header className="ch-levels__head">
          <ChromaTitle text={d.title} className="ch-h" />
          <p className="ch-levels__desc" key={`d-${it.key}`}>
            <b>Línea {it.name}</b>
            {it.text}
          </p>
        </header>
        <div className="ch-levels__stage">
          <div className="ch-levels__duo" ref={duo} onPointerMove={onMove} onPointerLeave={onLeave}>
            {LINE_PRODUCTS[it.key].map((pr, i) => (
              <figure key={`${it.key}-${pr.key}`} className={`lp lp--${pr.kind}`} style={{ '--d': `${i * 0.12}s` }}>
                <span className="lp__glow" aria-hidden="true" />
                <span className="lp__ring" aria-hidden="true" />
                <span className="lp__in">
                  {/* efecto 3D: varias copias de la foto, cada una un poco más atrás y más oscura,
                      forman el "grosor" de la pieza cuando gira */}
                  <span className="lp__rot">
                    {DEPTH.map((z) => (
                      <Photo key={z} p={photo(pr.key)} className="lp__img lp__layer" style={{ '--z': z }} aria-hidden="true" />
                    ))}
                    <Photo p={photo(pr.key)} alt={pr.label} className="lp__img" />
                  </span>
                </span>
              </figure>
            ))}
          </div>
          <ul className="ch-levels__facts" key={`f-${it.key}`}>
            {COMPARE.rows.filter((r) => r.type !== 'level').map((r, i) => (
              <li key={r.label} style={{ '--i': i }}><small>{r.label}</small><b>{r.values[line]}</b></li>
            ))}
          </ul>
        </div>
        <div className="ch-levels__pick">
          <div className="ch-levels__tabs" role="tablist" aria-label="Líneas de producto">
            {LINES.items.map((l, i) => (
              <button key={l.key} type="button" role="tab" aria-selected={i === line} data-k={l.key} onClick={() => go(i)}>
                {l.name}
              </button>
            ))}
          </div>
          <dl className="ch-levels__meter">
            {COMPARE.rows.filter((r) => r.type === 'level').map((r) => (
              <div key={r.label}>
                <dt>{r.label}</dt>
                <dd style={{ '--v': r.values[line] }} aria-label={`${r.values[line]} de 3`}><i /><i /><i /></dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="ch-levels__bars" ref={bars} aria-hidden="true">
          {LINES.items.map((l, i) => <span key={l.key} data-k={l.key}><i style={{ transform: `scaleX(var(--b${i}, 0))` }} /></span>)}
          <small>Sigue bajando</small>
        </div>
      </div>
    </section>
  );
}

/* Ficha de producto: se abre al tocar un repuesto de la vitrina */
function ProductCard({ it, onClose }) {
  const box = useRef(null);
  // Se cierra sola a los 3 segundos (o antes con la X, Esc o tocando afuera).
  // Mientras está abierta la página no se mueve: ni rueda, ni touch, ni teclas de avance.
  useEffect(() => {
    const t = setTimeout(onClose, 3000);
    const block = (e) => { if (!box.current?.contains(e.target) || e.type !== 'touchmove') e.preventDefault(); };
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      else if ([' ', 'PageDown', 'PageUp', 'ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key)) e.preventDefault();
    };
    const root = document.documentElement;
    const prev = root.style.overflow;
    root.style.overflow = 'hidden';
    window.addEventListener('wheel', block, { passive: false });
    window.addEventListener('touchmove', block, { passive: false });
    window.addEventListener('keydown', onKey);
    box.current?.querySelector('button')?.focus();
    return () => {
      clearTimeout(t);
      root.style.overflow = prev;
      window.removeEventListener('wheel', block);
      window.removeEventListener('touchmove', block);
      window.removeEventListener('keydown', onKey);
    };
  }, [onClose]);
  const racing = it.line.includes('Racing');
  return (
    <div className="pcard" role="dialog" aria-modal="true" aria-label={it.title} onClick={onClose}>
      <div className={`pcard__box${racing ? ' is-racing' : ''}`} ref={box} onClick={(e) => e.stopPropagation()}>
        <button type="button" className="pcard__x" onClick={onClose} aria-label="Cerrar">×</button>
        <span className="pcard__timer" aria-hidden="true" />
        <div className="pcard__img"><Photo p={it.photo} alt={it.title} /></div>
        <div className="pcard__txt">
          <small>{it.line}</small>
          <h3>{it.title}</h3>
          <p>{it.text}</p>
          {/* cierra la ficha y lleva al formulario con el producto ya escrito en el mensaje */}
          <a className="btn btn--neon" href={to('contacto')} onClick={(e) => { e.preventDefault(); onClose(); setTimeout(() => goContact({ mensaje: `Hola, me interesa el producto ${it.title} (${it.line}). ¿Me pueden dar precio y disponibilidad?` }), 60); }}>Lo quiero →</a>
        </div>
      </div>
    </div>
  );
}

/* Productos: vitrina 3D que gira mientras bajas */
function ProductsScene() {
  const d = HOME.products;
  const items = PRODUCTS.items;
  const [pick, setPick] = useState(null);
  const close = useCallback(() => setPick(null), []);
  return (
    <section className="ch ch-products" data-pin data-chapter={d.label}>
      <div className="ch-products__sticky">
        <header className="ch-products__head">
          <WeldTitle text={d.title} className="ch-h" />
        </header>
        <div className="ring" style={{ '--n': items.length }}>
          <div className="ring__spin">
            {items.map((it, i) => (
              <figure className="ring__item" key={it.title} style={{ '--i': i }}>
                <button type="button" className="ring__btn" onClick={() => setPick(it)} aria-label={`Ver ficha: ${it.title}`}>
                  <Photo p={it.photo} alt={it.title} />
                </button>
                <figcaption><b>{it.title}</b><small>{it.line}</small></figcaption>
              </figure>
            ))}
          </div>
          <span className="ring__floor" aria-hidden="true" />
        </div>
      </div>
      {/* la ficha se dibuja fuera de la escena (en <body>) para que el fundido de la escena no la opaque */}
      {pick && createPortal(<ProductCard it={pick} onClose={close} />, document.body)}
    </section>
  );
}

/* Película: fotos grandes que pasan de lado mientras bajas (la sección se queda fija) */
/* Avenida: puente entre Productos y la película. Una moto sin piloto cruza la avenida mientras bajas
   (ruedas, línea de la pista y edificios se mueven con --p). La frase y las tres palabras se prenden
   en orden. Cielo, ventanas, postes y faro cambian con la hora, igual que la portada. */
// La moto cruza sola (~4 s, mueve --p de 0 a 1).
// Bajando: al asomarse la escena, la página se centra sola en ella y se queda quieta hasta que la moto sale;
// después se puede seguir bajando. Subiendo: la moto cruza sin detener la página.
// Si sales de la escena y vuelves a entrar, se repite. Con "reducir movimiento" queda quieta y no se detiene nada.
function useRideAuto(ref, ms = 4200) { // ms: lo que tarda la moto en cruzar y alejarse
  useEffect(() => {
    const el = ref.current;
    const scene = el && el.firstElementChild;
    if (!scene) return undefined;
    if (reduceMotion()) { el.style.setProperty('--p', '.5'); el.classList.add('is-end'); return undefined; }
    let raf = 0, t0 = 0, played = false, locked = false, target = 0, lastY = window.scrollY, wait = 0;
    // Recorrido de la moto (en % de la foto): cruza hasta el centro de la calle y luego se aleja hacia la esquina
    // de la derecha haciéndose pequeña, siempre sobre el asfalto. Sale por la esquina todavía visible.
    const lerp = (a, b, k) => a + (b - a) * k;
    let vl = 0, vr = 100; // parte de la foto que se ve en pantalla (en %): la moto entra y sale por los bordes visibles
    const measure = () => {
      const cam = el.querySelector('.ride__cam');
      if (!cam) return;
      const c = cam.getBoundingClientRect();
      vl = Math.max(0, (-c.left / c.width) * 100);
      vr = Math.min(100, ((window.innerWidth - c.left) / c.width) * 100);
      el.style.setProperty('--vr', `${(vr - 3).toFixed(2)}%`); // esquina visible hacia donde se pierde la calle
    };
    const place = (t) => {
      // un solo movimiento continuo (sin pararse): avanza de izquierda a derecha y, desde la mitad,
      // se va haciendo un poco más pequeña mientras sube por la calle hacia la esquina.
      const k = Math.min(1, t / 0.97);
      const x = k * 0.92 + k * k * 0.08;                                              // velocidad casi constante
      const q = Math.max(0, Math.min(1, (k - 0.3) / 0.7)), qs = q * q * (3 - 2 * q); // alejamiento suave
      el.style.setProperty('--bx', `${lerp(vl - 15, vr + 14, x).toFixed(2)}%`);
      el.style.setProperty('--by', `${lerp(17, 27, k).toFixed(2)}%`);
      el.style.setProperty('--bs', lerp(1.05, 0.55, qs).toFixed(3));               // se achica moderadamente
      el.style.setProperty('--q', q.toFixed(3));
      el.style.setProperty('--p', t.toFixed(4));
    };
    const stop = (e) => { if (locked) e.preventDefault(); };
    const KEYS = ['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', ' ', 'Home', 'End'];
    const stopKeys = (e) => { if (locked && KEYS.includes(e.key)) e.preventDefault(); };
    const lock = (on) => {
      locked = on;
      const m = on ? 'addEventListener' : 'removeEventListener';
      window[m]('wheel', stop, { passive: false });
      window[m]('touchmove', stop, { passive: false });
      window[m]('keydown', stopKeys);
    };
    const run = () => {
      t0 = 0;
      measure();
      const step = (now) => {
        if (!t0) t0 = now;
        const t = Math.min(1, (now - t0) / ms);
        place(t);
        el.classList.toggle('is-end', t > 0.88); // la moto salió por la esquina: aparecen los puños en X
        if (t < 1) raf = requestAnimationFrame(step); else { raf = 0; lock(false); }
      };
      raf = requestAnimationFrame(step);
    };
    // Solo se detiene la página cuando la PERSONA va bajando (rueda, dedo, teclas o barra).
    // Si la página baja sola por un botón ("Quiero ser distribuidor", menú…), la moto no la detiene.
    let lastInput = 0;
    const mark = () => { lastInput = performance.now(); };
    const markBar = (e) => { if (e.target === document.documentElement) mark(); }; // arrastrar la barra de desplazamiento
    const INPUT = ['wheel', 'touchmove', 'keydown'];
    INPUT.forEach((n) => window.addEventListener(n, mark, { passive: true }));
    window.addEventListener('pointerdown', markBar, { passive: true });
    const userScrolling = () => performance.now() - lastInput < 1000;
    const onScroll = () => {
      const y = window.scrollY, down = y > lastY;
      lastY = y;
      if (locked) { if (!wait && Math.abs(y - target) > 2) window.scrollTo({ top: target, behavior: 'instant' }); return; } // la barra tampoco mueve la página
      const vh = window.innerHeight, fade = (el.offsetHeight - vh) / 2; // la escena va en el medio, entre los fundidos
      const b = scene.getBoundingClientRect(), r = { top: b.top + fade, bottom: b.bottom - fade };
      if (r.bottom < 0 || r.top > vh) { if (played && !raf) { played = false; place(0); el.classList.remove('is-end'); } return; } // salió: se puede repetir
      if (played) return;
      if (down && userScrolling() && r.top < vh * 0.6 && r.top > 0) { // bajando: centrar la escena y detener la página mientras pasa la moto
        played = true;
        target = Math.round(y + r.top);
        lock(true);
        window.scrollTo({ top: target, behavior: 'smooth' });
        wait = window.setTimeout(() => { wait = 0; window.scrollTo({ top: target, behavior: 'instant' }); run(); }, 700);
      } else if (r.top <= vh * 0.4 && r.bottom >= vh * 0.6) { // ya está en pantalla (subiendo o al cargar): solo la animación
        played = true;
        run();
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => {
      window.removeEventListener('scroll', onScroll); lock(false); clearTimeout(wait); cancelAnimationFrame(raf);
      INPUT.forEach((n) => window.removeEventListener(n, mark));
      window.removeEventListener('pointerdown', markBar);
    };
  }, [ref, ms]);
}

function RideScene() {
  const d = HOME.ride;
  const ref = useRef(null);
  useRideAuto(ref);
  return (
    <section className="ride" ref={ref} aria-label={d.title.join(' ')}>
      <div className="ride__sticky">
        {/* calle real de noche; todo lo de encima va pegado a la foto */}
        <div className="ride__cam" aria-hidden="true">
          <img className="ride__street" src={d.street} alt="" loading="lazy" decoding="async" />
          <span className="ride__neon" />
          {/* moto real (recortada) que entra por la izquierda y sale por la derecha */}
          <div className="ride__bike">
            <span className="ride__trail" />
            <span className="ride__glow" /> {/* haz de luz fino que deja la moto */}
            <span className="ride__smoke" /><span className="ride__smoke" />
            <span className="ride__beam" />
            <span className="ride__shadow" />
            <img className="ride__moto" src={d.moto} alt="" loading="lazy" decoding="async" />
            <img className="ride__refl" src={d.moto} alt="" loading="lazy" decoding="async" />
            <span className="ride__wheel" style={{ left: '15.6%', top: '70.9%' }} />
            <span className="ride__wheel" style={{ left: '84.5%', top: '71.9%' }} />
            <span className="ride__hl" />
          </div>
          <span className="ride__streak" />
          <span className="ride__zoom" /> {/* líneas de velocidad hacia la esquina mientras la moto se aleja */}
          <span className="ride__dim" /> {/* al final el fondo se oscurece y los puños quedan de protagonistas */}
          <span className="ride__flash" />
          {/* al salir la moto: el dorado y el rojo se cruzan en X grande y el verde cae debajo */}
          {d.grips.map((g, i) => (
            <span className={`ride__grip ride__grip--${i + 1}`} key={g}>
              <img src={g} alt="" loading="lazy" decoding="async" />
              <img className="ride__grip-r" src={g} alt="" loading="lazy" decoding="async" />
            </span>
          ))}
        </div>
        <span className="ride__rain" aria-hidden="true" />
        <span className="ride__vig" aria-hidden="true" />
        <h3 className="ride__title">
          <span className="ride__t1">{d.title[0]}</span>
          <em className="ride__t2">{d.title[1]}</em>
        </h3>
        <p className="ride__words">
          {d.words.map((w, i) => <b key={w} style={{ '--k': i }}>{w}</b>)}
        </p>
      </div>
    </section>
  );
}

function Film() {
  const d = HOME.film;
  return (
    <section className="film" data-pin aria-label={d.title}>
      <div className="film__sticky">
        <h3 className="film__title" data-text={d.title}>{d.title}</h3>
        <div className="film__track" style={{ '--n': d.items.length }}>
          {d.items.map((it, i) => (
            <figure className={`film__frame${it.cutout ? ' film__frame--cutout' : ''}`} key={it.title} style={{ '--i': i, '--z': it.zoom || 1.25 }}>
              <Photo p={it.photo} alt={it.title} />
              <figcaption>
                <small>{String(i + 1).padStart(2, '0')} / {String(d.items.length).padStart(2, '0')}</small>
                <b>{it.title}</b>
              </figcaption>
            </figure>
          ))}
        </div>
        <span className="film__bar" aria-hidden="true"><i /></span>
      </div>
    </section>
  );
}

/* Cierre: las luces de la calle vuelven y, al bajar, forman el logo de Accexuri */
function Finale() {
  const d = HOME.finale;
  const sec = useRef(null);
  const cv = useRef(null);
  useEffect(() => startCityLights(cv.current, {
    src: 'marca/logo-accexuri-negativo.svg',
    reduce: reduceMotion(),
    assemble: 'scroll',
    sampleWidth: 520,
    density: 2,
    reflect: false,
    spin: 0.4,
    layout: (w, h) => ({ cx: w / 2, cy: h * 0.42, scale: Math.min(w * 0.82, 1100) }),
    getScroll: () => {
      if (!sec.current) return 0;
      const r = sec.current.getBoundingClientRect();
      const room = r.height - window.innerHeight;
      return room > 0 ? -r.top / room : 1;
    },
  }), []);
  return (
    <section className="finale" ref={sec} data-pin aria-label="Accexuri">
      <div className="finale__sticky">
        <canvas className="finale__canvas" ref={cv} aria-hidden="true" />
        <h2 className="sr-only">Accexuri — Accessories world</h2>
        <div className="finale__end">
          <p className="finale__line">{d.line}</p>
          <button type="button" className="btn btn--neon btn--lg finale__again" onClick={() => { window.history.replaceState(null, '', to('inicio')); scrollToChapter('inicio'); }}>
            {d.button} <span aria-hidden="true">↑</span>
          </button>
        </div>
      </div>
    </section>
  );
}

/* Rider */
/* Rider: mural de calle. La escena se queda fija sobre una pared de ladrillo gris asfalto con
   franjas de pintura a 35° (manual: neón + negro + blanco + gris asfalto; turquesa solo de acento).
   Al bajar, cada producto se pega como un sticker troquelado; los anteriores quedan pegados en
   la pared, más pequeños, como en un mural que se va llenando. */
// los stickers ya vistos se apilan ordenados en una fila abajo a la izquierda, uno sobre otro
const STICKS = Array.from({ length: 7 }, (_, i) => ({ x: 8 + i * 6.2, y: 80, r: i % 2 ? 5 : -5 }));
function RiderDay() {
  const d = HOME.rider;
  const pin = useRef(null);
  const [k, setK] = useState(0);
  useEffect(() => {
    let raf = 0;
    let on = false;
    const tick = () => {
      raf = 0;
      const q = pinProgress(pin.current);
      setVar(pin.current, '--q', q.toFixed(4));
      setK(Math.min(d.items.length - 1, Math.floor(q * d.items.length)));
    };
    const onScroll = () => { if (on && !raf) raf = requestAnimationFrame(tick); };
    const io = new IntersectionObserver(([e]) => { on = e.isIntersecting; onScroll(); });
    io.observe(pin.current);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => { io.disconnect(); on = false; cancelAnimationFrame(raf); window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll); };
  }, [d.items.length]);
  const it = d.items[k];
  return (
    <section className="ch ch-rider" data-progress data-chapter={d.label}>
      <h2 className="ch-rider__title" style={{ '--photo': `url(${new URL(d.photo, document.baseURI).href})` }}>
        {d.title.map((l, i) => <span key={i}>{l}</span>)}
      </h2>
      <div className="ch-rider__pin" ref={pin}>
        <div className="ch-rider__stick">
          <div className="mural" aria-label="Equipamiento rider" style={{ '--k': k }}>
            <span className="mural__band mural__band--black" aria-hidden="true" />
            <span className="mural__band mural__band--neon" aria-hidden="true" />
            <span className="mural__band mural__band--tur" aria-hidden="true" />
            <i className="mural__drip" style={{ left: '61%', '--h': '70px' }} aria-hidden="true" />
            <i className="mural__drip" style={{ left: '67%', '--h': '110px', '--dl': '.3s' }} aria-hidden="true" />
            <p className="mural__word" aria-hidden="true"><small>Kit rider</small>La calle te mira<span>.</span></p>
            {/* stickers ya pegados: quedan en la pared */}
            {d.items.slice(0, k).map((x, i) => {
              const p = STICKS[i % STICKS.length];
              return <img key={x.name} className="mural__old" src={x.src} alt="" aria-hidden="true" style={{ left: `${p.x}%`, top: `${p.y}%`, '--r': `${p.r}deg`, zIndex: i + 1 }} />;
            })}
            <figure className="mural__stk" key={`s${k}`}>
              <img src={it.src} alt={it.name} />
            </figure>
            <p className="mural__lbl" key={`l${k}`}>{it.name}</p>
            <p className="mural__cnt">{String(k + 1).padStart(2, '0')} / {String(d.items.length).padStart(2, '0')}</p>
          </div>
        </div>
      </div>
    </section>
  );
}

// Si la foto de un evento no carga, la tarjeta se muestra como afiche (sin ícono de imagen rota).
const noImg = (img) => {
  const card = img.parentElement;
  card.classList.add('ev--noimg');
  card.style.setProperty('--x-logo', `url(${new URL('marca/isotipo-x.svg', document.baseURI).href})`);
};

/* Comunidad */
function Community() {
  const d = HOME.community;
  const [first, ...rest] = d.events;
  return (
    <section className="ch ch-community" data-progress data-chapter={d.label}>
      <div className="ch-community__head">
        <StickerTitle text={d.title} className="ch-h" />
      </div>
      <div className="ch-community__grid">
        <a className="ev ev--big" href={first.href} target="_blank" rel="noopener noreferrer">
          <Photo p={first.photo} onMissing={noImg} />
          <span className="ev__meta"><b>{first.title}</b><small>{first.place} · Ver nota ↗</small></span>
        </a>
        {rest.map((e, i) => (
          <a className="ev" key={e.href} href={e.href} target="_blank" rel="noopener noreferrer">
            <Photo p={e.photo} onMissing={noImg} />
            <span className="ev__meta"><b>{e.title}</b><small>{e.place} · Ver nota ↗</small></span>
          </a>
        ))}
      </div>
    </section>
  );
}

/* Contacto */
/* Distribuidores: cuántos hay y dónde (mapa del Ecuador con puntos neón).
   "Encuentra el tuyo" abre la página Dónde comprar (#/donde-comprar); "Quiero ser distribuidor"
   baja al formulario con el perfil ya elegido. */
const SER_DISTRIBUIDOR = {
  perfil: 'Distribuidor',
  mensaje: 'Hola, me interesa ser distribuidor de Accexuri en mi ciudad. ¿Me pueden enviar información sobre precios y condiciones?',
};
function DealersScene() {
  const d = HOME.dealers;
  const activos = useDistribuidores().filter((x) => x.activo); // de la API (o la lista local si no responde)
  const ciudades = porCiudad(activos).size;
  const provincias = new Set(activos.map((x) => x.provincia)).size;
  return (
    <section className="ch ch-dealers" data-progress data-chapter={d.label}>
      <div className="ch-dealers__copy">
        <h2 className="tt ch-dealers__title"><span>{d.title[0]}</span> <em>{d.title[1]}</em></h2>
        <p className="ch-dealers__count"><b>{activos.length}</b><span>{d.count}</span></p>
        <ul className="ch-dealers__stats">
          <li><b>{ciudades}</b><small>Ciudades</small></li>
          <li><b>{provincias}</b><small>Provincias</small></li>
        </ul>
        <div className="ch-dealers__cta">
          <a className="ch-dealers__go" href={to('donde-comprar')}>{d.cta} <span aria-hidden="true">→</span></a>
          <a className="ch-dealers__join" href={to('contacto')} onClick={(e) => { e.preventDefault(); goContact(SER_DISTRIBUIDOR); }}>{d.join}</a>
        </div>
      </div>
      <div className="ch-dealers__map"><EcuadorMap lista={activos} /></div>
    </section>
  );
}

function ContactScene() {
  const d = HOME.contact;
  const sign = useRef(null);
  useEffect(() => {
    const el = sign.current;
    const io = new IntersectionObserver(([en]) => {
      if (en.isIntersecting) { el.dataset.on = '1'; io.disconnect(); }
    }, { threshold: 0.45 });
    io.observe(el);
    const move = (e) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty('--rx', `${((e.clientY - (r.top + r.height / 2)) / window.innerHeight) * -18}deg`);
      el.style.setProperty('--ry', `${((e.clientX - (r.left + r.width / 2)) / window.innerWidth) * 30}deg`);
    };
    if (!reduceMotion()) window.addEventListener('pointermove', move, { passive: true });
    return () => { io.disconnect(); window.removeEventListener('pointermove', move); };
  }, []);
  return (
    <section className="ch ch-join" data-progress data-chapter={d.label}>
      <div className="ch-join__left">
        <div className="ch-join__sign" ref={sign} aria-hidden="true">
          <div className="xsign">
            {Array.from({ length: 12 }, (_, i) => <img key={i} src="marca/isotipo-x.svg" alt="" style={{ '--z': i }} />)}
          </div>
        </div>
        <div className="ch-join__copy">
          <SlideTitle lines={d.title} className="ch-join__title" />
          <p>{d.text}</p>
        </div>
      </div>
      <ContactForm />
    </section>
  );
}

export default function Home({ target }) {
  const tachRef = useRef(null);
  const readRef = useRef(null);
  const active = useRide(tachRef, readRef);
  useSpeed();
  useEffect(() => initDrips(), []); // gotas de pintura en las palabras resaltadas (src/lib/drips.js)
  const [asphalt] = useState(makeAsphalt);
  // "lit": la portada empieza su animación cuando termina la intro del faro.
  const [lit, setLit] = useState(() => !(target === 'inicio' && introPending()));
  const [introOn, setIntroOn] = useState(() => !lit);
  const first = useRef(true);
  // sin intro (o cuando termina), la barra de arriba vuelve a verse
  useEffect(() => { if (!introOn) document.documentElement.classList.remove('is-intro'); }, [introOn]);

  // Si se entra con un enlace a una escena (#/productos…), baja hasta ella.
  useEffect(() => {
    if (target === 'inicio' && first.current) { first.current = false; return undefined; }
    const isFirst = first.current; // al entrar con el enlace, salta directo; después, baja suave
    first.current = false;
    const t = setTimeout(() => scrollToChapter(target, isFirst), isFirst ? 120 : 0);
    return () => clearTimeout(t);
  }, [target]);

  return (
    <div className={`home${lit ? ' is-lit' : ''}`} style={{ '--asphalt': `url(${asphalt})` }}>
      {introOn && <HeadlightIntro onLit={() => setLit(true)} onDone={() => setIntroOn(false)} />}
      <ChapterBar active={active} />
      <Sweep active={active} />
      <div className="speedfx" aria-hidden="true" />
      <Tacho active={active} tachRef={tachRef} readRef={readRef} />
      <Street />
      <Gate c={HOME.about} n={1} />
      <About />
      <Gate c={HOME.levels} n={2} />
      <Levels />
      <Gate c={HOME.products} n={3} />
      <ProductsScene />
      <RideScene />
      <Film />
      <Gate c={HOME.rider} n={4} />
      <RiderDay />
      <Gate c={HOME.community} n={5} />
      <Community />
      <DealersScene />
      <Gate c={HOME.contact} n={6} />
      <ContactScene />
      <Finale />
      <div className="grain" aria-hidden="true" />
    </div>
  );
}
