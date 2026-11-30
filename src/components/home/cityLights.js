// Portada: "luces de la ciudad".
// Puntos de luz neón viajan por carriles inclinados a 35° (como las luces de los autos
// en una foto de larga exposición) y se juntan para formar la X de Accexuri, que gira
// en 3D con el mouse. Al bajar, la X se desarma en estelas y se va.
// Canvas 2D + proyección en perspectiva hecha a mano: sin librerías.

const TAU = Math.PI * 2;
const ANG = (35 * Math.PI) / 180; // ángulo del manual
const COLORS = ['#DDDE00', '#DDDE00', '#DDDE00', '#F4F59A', '#FFFFFF', '#74CECA'];

// Toma puntos dentro de la silueta del logo (dibujando el SVG en un canvas oculto).
function sampleShape(img, count, W = 220) {
  const H = Math.round((W * img.naturalHeight) / img.naturalWidth) || 118;
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.drawImage(img, 0, 0, W, H);
  const data = g.getImageData(0, 0, W, H).data;
  const inside = [];
  for (let y = 0; y < H; y += 1) {
    for (let x = 0; x < W; x += 1) {
      if (data[(y * W + x) * 4 + 3] > 120) inside.push([x / W - 0.5, (y / H - 0.5) * (H / W)]);
    }
  }
  const pts = [];
  for (let i = 0; i < count; i += 1) {
    const p = inside[Math.floor(Math.random() * inside.length)] || [0, 0];
    pts.push([p[0] + (Math.random() - 0.5) * 0.004, p[1] + (Math.random() - 0.5) * 0.004]);
  }
  return pts;
}

/*
  Opciones:
    assemble: 'none'   → las luces solo circulan por los carriles, como tráfico (portada).
              'time'   → las luces llegan solas al cargar y forman el logo; el scroll las desarma.
              'scroll' → las luces llegan a medida que bajas y se quedan formando el logo (cierre).
    layout(w, h) → { cx, cy, scale } dónde y de qué tamaño se dibuja el logo.
*/
const heroLayout = (w, h) => (w < 700
  ? { cx: w * 0.5, cy: h * 0.24, scale: w * 0.6 }
  : { cx: w * 0.75, cy: h * 0.44, scale: Math.min(w * 0.36, h * 0.8) });

export function startCityLights(canvas, {
  src, getScroll, reduce, assemble = 'time', layout = heroLayout, sampleWidth = 220, density = 1, reflect = true, spin = 1,
}) {
  const ctx = canvas.getContext('2d');
  let w = 0, h = 0, dpr = 1, raf = 0, running = true, visible = true;
  let particles = [];
  let lastP = -1, dirty = true;
  let mx = 0, my = 0, tmx = 0, tmy = 0;
  const t0 = performance.now();

  const resize = () => {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = canvas.clientWidth; h = canvas.clientHeight;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  const build = (img) => {
    const n = Math.round((w < 700 ? 1300 : 2600) * density);
    const shape = sampleShape(img, n, sampleWidth);
    particles = shape.map(([sx, sy], i) => {
      const lane = (Math.random() - 0.5) * 2.4; // carril perpendicular a la dirección de 35°
      return {
        sx, sy, sz: (Math.random() - 0.5) * 0.08, // destino en la X (unidades de forma)
        lane,
        along: Math.random() * 3 - 1.5, // posición a lo largo del carril
        speed: 0.35 + Math.random() * 0.9,
        delay: Math.random() * 0.9 + (i % 7) * 0.03,
        size: 0.6 + Math.random() * 1.5,
        color: COLORS[i % COLORS.length],
        tw: Math.random() * TAU,
      };
    });
  };

  const onMove = (e) => { tmx = e.clientX / window.innerWidth - 0.5; tmy = e.clientY / window.innerHeight - 0.5; };

  const frame = (now) => {
    if (!running) return;
    raf = requestAnimationFrame(frame);
    if (!visible || !particles.length) return;
    const t = (now - t0) / 1000;
    const p = Math.min(1, Math.max(0, getScroll())); // 0 arriba, 1 cuando la portada ya salió
    mx += (tmx - mx) * 0.05; my += (tmy - my) * 0.05;

    // con "reducir movimiento" solo se redibuja si cambia el scroll o el tamaño
    if (reduce && Math.abs(p - lastP) < 0.002 && !dirty) return;
    lastP = p; dirty = false;
    // estelas: en vez de borrar todo, se desvanece lo anterior (deja ver la foto de fondo)
    if (reduce) ctx.clearRect(0, 0, w, h);
    else {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = 'rgba(0,0,0,0.24)';
      ctx.fillRect(0, 0, w, h);
    }
    ctx.globalCompositeOperation = 'lighter';

    const { cx, cy, scale } = layout(w, h);
    const rotY = (mx * 0.9 + Math.sin(t * 0.35) * 0.12) * spin + (assemble === 'time' ? p * 1.4 : (1 - p) * 1.2);
    const rotX = -my * 0.4;
    const cosY = Math.cos(rotY), sinY = Math.sin(rotY), cosX = Math.cos(rotX), sinX = Math.sin(rotX);
    const dirX = Math.cos(-ANG), dirY = Math.sin(-ANG); // dirección de los carriles
    const nX = -dirY, nY = dirX;
    const diag = Math.hypot(w, h);
    const floor = !reflect || w < 700 ? Infinity : h * 0.8; // línea del piso para el reflejo (en celular no hay espacio)

    for (let i = 0; i < particles.length; i += 1) {
      const q = particles[i];
      // 1) llegada: de los carriles a la X (0 → 1 en ~2.2 s)
      const k = assemble === 'none' ? 0 : reduce ? 1 : assemble === 'scroll'
        ? Math.min(1, Math.max(0, (p * 1.5 - q.delay * 0.45) / 0.55))
        : Math.min(1, Math.max(0, (t - q.delay) / 1.6));
      const e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
      // posición en el carril (se mueve a lo largo de 35°)
      const a = ((q.along + t * q.speed * 0.25) % 3) - 1.5;
      const lx = cx + (dirX * a + nX * q.lane * 0.5) * diag * 0.55;
      const ly = cy + (dirY * a + nY * q.lane * 0.5) * diag * 0.55;
      // posición en la X, girada en 3D
      let x3 = q.sx * cosY + q.sz * sinY, z3 = -q.sx * sinY + q.sz * cosY;
      let y3 = q.sy * cosX - z3 * sinX; z3 = q.sy * sinX + z3 * cosX;
      const persp = 1.6 / (1.6 + z3);
      const tx = cx + x3 * scale * persp, ty = cy + y3 * scale * persp;
      // 2) salida con el scroll: se desarma en estelas a 35°
      const out = assemble === 'scroll' ? 0 : Math.max(0, p - 0.08) * 1.5;
      const spread = out * out * diag * (0.4 + q.speed);
      const x = lx + (tx - lx) * e + dirX * spread + nX * q.lane * out * 120;
      const y = ly + (ty - ly) * e + dirY * spread + nY * q.lane * out * 120;
      const twinkle = 0.65 + 0.35 * Math.sin(t * 3 + q.tw);
      const alpha = (1 - Math.min(1, out)) * twinkle * (0.35 + 0.65 * e) * persp * (assemble === 'none' ? 0.45 : 1);
      if (alpha <= 0.01) continue;
      ctx.globalAlpha = Math.min(1, alpha);
      ctx.fillStyle = q.color;
      const s = q.size * persp * (1 + (1 - e) * 1.2);
      if (e < 0.98 || out > 0) {
        // estela alargada en la dirección del movimiento
        ctx.save(); ctx.translate(x, y); ctx.rotate(-ANG);
        const len = assemble === 'none' ? 5 : 9; // en la portada las estelas son más cortas y suaves
        ctx.fillRect(-s * (1 + (1 - e) * len + out * 18), -s * 0.5, s * (2 + (1 - e) * len + out * 18), s);
        ctx.restore();
      } else {
        ctx.fillRect(x - s / 2, y - s / 2, s, s);
      }
      // reflejo en el asfalto mojado: copia tenue, aplastada y estirada debajo del "piso"
      if (y < floor && e > 0.6) {
        const ry = floor + (floor - y) * 0.32;
        if (ry < h) {
          ctx.globalAlpha = Math.min(1, alpha) * 0.16 * (1 - (ry - floor) / (h - floor + 1));
          ctx.fillRect(x - s * 0.5 + Math.sin(t * 2 + q.tw) * 1.5, ry, s, s * 3.5);
        }
      }
    }
    ctx.globalAlpha = 1;
  };

  const img = new Image();
  img.onload = () => { resize(); build(img); raf = requestAnimationFrame(frame); };
  img.src = src;

  const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; }, { threshold: 0 });
  io.observe(canvas);
  // en celular la barra del navegador cambia el alto al hacer scroll: solo se rearma si cambia el ancho
  const onResize = () => { const pw = w; resize(); dirty = true; if (img.complete && Math.abs(pw - w) > 40) build(img); };
  window.addEventListener('resize', onResize);
  window.addEventListener('pointermove', onMove, { passive: true });

  return () => {
    running = false;
    cancelAnimationFrame(raf);
    io.disconnect();
    window.removeEventListener('resize', onResize);
    window.removeEventListener('pointermove', onMove);
  };
}
