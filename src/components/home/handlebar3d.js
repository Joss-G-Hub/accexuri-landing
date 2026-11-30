// Capítulo "Tres niveles": manubrio en 3D con WebGL puro (sin librerías).
// Barra, abrazadera, puños con relieve, contrapesos y palancas, armados con cilindros y cajas.
// Los puños toman el color de la línea elegida (lima, naranja o turquesa) con una transición suave.
// Se gira arrastrando con el mouse o el dedo, y también se mueve con el scroll.
// Cuando lleguen los modelos 3D reales (.glb), se reemplaza esta geometría.

const VS = `
attribute vec3 aPos; attribute vec3 aNor;
uniform mat4 uProj, uView, uModel;
varying vec3 vNor; varying vec3 vPos;
void main(){ vec4 w = uModel * vec4(aPos,1.0); vPos = w.xyz; vNor = mat3(uModel) * aNor; gl_Position = uProj * uView * w; }`;
const FS = `
precision mediump float;
varying vec3 vNor; varying vec3 vPos;
uniform vec3 uColor; uniform float uShine; uniform float uGlow; uniform vec3 uEye;
void main(){
  vec3 n = normalize(vNor); vec3 v = normalize(uEye - vPos);
  vec3 l1 = normalize(vec3(0.6,0.9,0.7)); vec3 l2 = normalize(vec3(-0.8,0.2,-0.4));
  float d = max(dot(n,l1),0.0)*0.85 + max(dot(n,l2),0.0)*0.25 + 0.18;
  float s = pow(max(dot(n, normalize(l1+v)),0.0), 40.0) * uShine;
  float rim = pow(1.0 - max(dot(n,v),0.0), 3.0);
  vec3 c = uColor*d + vec3(s) + uColor*rim*(0.35+uGlow) + uColor*uGlow*0.25;
  gl_FragColor = vec4(c,1.0);
}`;

// ---------- matrices 4x4 (columna mayor) ----------
const I = () => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
const mul = (a, b) => { const o = new Array(16).fill(0); for (let c = 0; c < 4; c += 1) for (let r = 0; r < 4; r += 1) for (let k = 0; k < 4; k += 1) o[c * 4 + r] += a[k * 4 + r] * b[c * 4 + k]; return o; };
const T = (x, y, z) => { const m = I(); m[12] = x; m[13] = y; m[14] = z; return m; };
const S = (x, y, z) => { const m = I(); m[0] = x; m[5] = y; m[10] = z; return m; };
const RX = (a) => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]; };
const RY = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]; };
const RZ = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]; };
const chain = (...ms) => ms.reduce((acc, m) => mul(acc, m), I());
const persp = (fov, asp, n, f) => { const t = 1 / Math.tan(fov / 2); return [t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, (2 * f * n) / (n - f), 0]; };

// ---------- geometrías ----------
// Cilindro a lo largo del eje X, centrado. profile = radios por anillo (para el relieve de los puños).
function cylinder(len, profile, seg = 32) {
  const pos = [], nor = [], idx = [];
  const rings = profile.length;
  for (let i = 0; i < rings; i += 1) {
    const x = -len / 2 + (len * i) / (rings - 1);
    for (let j = 0; j <= seg; j += 1) {
      const a = (j / seg) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
      pos.push(x, c * profile[i], s * profile[i]); nor.push(0, c, s);
    }
  }
  for (let i = 0; i < rings - 1; i += 1) for (let j = 0; j < seg; j += 1) {
    const a = i * (seg + 1) + j, b = a + seg + 1;
    idx.push(a, b, a + 1, b, b + 1, a + 1);
  }
  [0, rings - 1].forEach((ri, side) => { // tapas
    const x = -len / 2 + len * side, base = pos.length / 3, r = profile[ri], nx = side ? 1 : -1;
    pos.push(x, 0, 0); nor.push(nx, 0, 0);
    for (let j = 0; j <= seg; j += 1) { const a = (j / seg) * Math.PI * 2; pos.push(x, Math.cos(a) * r, Math.sin(a) * r); nor.push(nx, 0, 0); }
    for (let j = 0; j < seg; j += 1) idx.push(base, base + 1 + j + (side ? 1 : 0), base + 1 + j + (side ? 0 : 1));
  });
  return { pos, nor, idx };
}
function box() {
  const pos = [], nor = [], idx = [];
  const f = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
  f.forEach((n) => {
    const [u, v] = n[0] ? [[0, 1, 0], [0, 0, 1]] : n[1] ? [[1, 0, 0], [0, 0, 1]] : [[1, 0, 0], [0, 1, 0]];
    const base = pos.length / 3;
    [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([a, b]) => {
      pos.push(n[0] * 0.5 + (u[0] * a + v[0] * b) * 0.5, n[1] * 0.5 + (u[1] * a + v[1] * b) * 0.5, n[2] * 0.5 + (u[2] * a + v[2] * b) * 0.5);
      nor.push(...n);
    });
    idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
  });
  return { pos, nor, idx };
}

export function startHandlebar(canvas, { getColor, getProgress, reduce }) {
  const gl = canvas.getContext('webgl', { antialias: true, alpha: true, premultipliedAlpha: false });
  if (!gl) return null;
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const prog = gl.createProgram();
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);
  const loc = (n) => gl.getUniformLocation(prog, n);
  const U = { proj: loc('uProj'), view: loc('uView'), model: loc('uModel'), color: loc('uColor'), shine: loc('uShine'), glow: loc('uGlow'), eye: loc('uEye') };
  const aPos = gl.getAttribLocation(prog, 'aPos'), aNor = gl.getAttribLocation(prog, 'aNor');
  gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE);

  const upload = (g) => {
    const vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(g.pos), gl.STATIC_DRAW);
    const nb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, nb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(g.nor), gl.STATIC_DRAW);
    const ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(g.idx), gl.STATIC_DRAW);
    return { vb, nb, ib, n: g.idx.length };
  };
  // perfil con relieve para los puños: anillos altos y bajos alternados
  const gripProfile = [0.1, 0.15]; for (let i = 0; i < 14; i += 1) gripProfile.push(i % 2 ? 0.148 : 0.16, i % 2 ? 0.148 : 0.16); gripProfile.push(0.15, 0.12);
  const G = {
    bar: upload(cylinder(1, [0.088, 0.088], 28)),
    grip: upload(cylinder(1, gripProfile, 36)),
    cap: upload(cylinder(1, [0.13, 0.14, 0.14, 0.12], 28)),
    box: upload(box()),
  };
  const METAL = [0.16, 0.17, 0.19], DARK = [0.07, 0.07, 0.08], CHROME = [0.55, 0.57, 0.6];

  // piezas: [geometría, matriz local, color ('line' = color de la línea), brillo, resplandor]
  const half = (sx) => {
    const sweep = chain(RY(sx * 0.17), RZ(sx * 0.05)); // el manubrio sube y se va hacia atrás
    const at = (d) => chain(sweep, T(sx * d, 0, 0));
    return [
      [G.bar, chain(at(0.62), S(1.15, 1, 1)), METAL, 0.9, 0],
      [G.grip, chain(at(1.48), S(0.58, 1, 1)), 'line', 0.35, 0.18],
      [G.cap, chain(at(1.81), S(0.08, 1, 1)), CHROME, 1.2, 0],
      // palanca: nace delante del puño y corre paralela a él
      [G.box, chain(at(1.12), T(0, -0.04, 0.2), RY(sx * 0.25), S(0.12, 0.08, 0.16)), DARK, 0.6, 0],
      [G.box, chain(at(1.38), T(0, -0.06, 0.34), RY(sx * 0.12), S(0.56, 0.045, 0.07)), CHROME, 1.1, 0],
    ];
  };
  const parts = [
    [G.box, chain(T(0, 0, 0), S(0.42, 0.24, 0.3)), DARK, 0.7, 0], // abrazadera central
    [G.box, chain(T(0, -0.2, 0), S(0.2, 0.22, 0.2)), METAL, 0.8, 0], // tija
    ...half(1), ...half(-1),
  ];

  let raf = 0, running = true, visible = true, drag = null, dragY = 0, dragX = 0, idleT = 0;
  const cur = [...getColor()];
  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(canvas.clientWidth * dpr); canvas.height = Math.round(canvas.clientHeight * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
  };
  const down = (e) => { drag = { x: e.clientX, y: e.clientY, ry: dragY, rx: dragX }; canvas.setPointerCapture?.(e.pointerId); };
  const move = (e) => { if (!drag) return; dragY = Math.max(-1.3, Math.min(1.3, drag.ry + (e.clientX - drag.x) * 0.008)); dragX = Math.max(-0.3, Math.min(0.3, drag.rx + (e.clientY - drag.y) * 0.004)); };
  const up = () => { drag = null; };
  canvas.addEventListener('pointerdown', down);
  window.addEventListener('pointermove', move);
  window.addEventListener('pointerup', up);
  window.addEventListener('pointercancel', up);

  const draw = (now) => {
    if (!running) return;
    raf = requestAnimationFrame(draw);
    if (!visible) return;
    idleT = reduce ? 0 : now / 1000;
    const target = getColor();
    for (let i = 0; i < 3; i += 1) cur[i] += (target[i] - cur[i]) * 0.08;
    const p = getProgress();
    const ry = -0.55 + p * 1.1 + dragY + Math.sin(idleT * 0.6) * 0.06;
    const rx = 0.42 + dragX + Math.sin(idleT * 0.45) * 0.03;
    const asp = canvas.width / canvas.height;
    const fit = asp < 1 ? 1.5 / asp : 1;
    const eye = [0, 0, 3.7 * fit];
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniformMatrix4fv(U.proj, false, persp(0.62, asp, 0.1, 50));
    gl.uniformMatrix4fv(U.view, false, T(-eye[0], -eye[1], -eye[2]));
    gl.uniform3fv(U.eye, eye);
    const world = chain(T(0, -0.05, 0), RX(rx), RY(ry));
    parts.forEach(([g, local, color, shine, glow]) => {
      gl.bindBuffer(gl.ARRAY_BUFFER, g.vb); gl.enableVertexAttribArray(aPos); gl.vertexAttribPointer(aPos, 3, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, g.nb); gl.enableVertexAttribArray(aNor); gl.vertexAttribPointer(aNor, 3, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, g.ib);
      gl.uniformMatrix4fv(U.model, false, mul(world, local));
      gl.uniform3fv(U.color, color === 'line' ? cur : color);
      gl.uniform1f(U.shine, shine); gl.uniform1f(U.glow, glow);
      gl.drawElements(gl.TRIANGLES, g.n, gl.UNSIGNED_SHORT, 0);
    });
  };

  resize();
  const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; }, { threshold: 0 });
  io.observe(canvas);
  window.addEventListener('resize', resize);
  raf = requestAnimationFrame(draw);

  return () => {
    running = false; cancelAnimationFrame(raf); io.disconnect();
    window.removeEventListener('resize', resize);
    canvas.removeEventListener('pointerdown', down);
    window.removeEventListener('pointermove', move);
    window.removeEventListener('pointerup', up);
    window.removeEventListener('pointercancel', up);
  };
}
