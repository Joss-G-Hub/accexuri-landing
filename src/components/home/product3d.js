// Líneas: producto en 3D con WebGL puro (sin librerías).
// kind: 'disc' (disco de freno) · 'wheel' (aro con llanta) · 'sprocket' (piñón) · 'mirror' (espejo retrovisor) · 'grips' (puños)
// La parte "de color" toma el color de la línea elegida (lima, naranja o turquesa) con transición suave.
// Gira solo, se inclina arrastrando y avanza con el scroll.

const VS = `
attribute vec3 aPos; attribute vec3 aNor;
uniform mat4 uProj, uView, uModel;
varying vec3 vNor; varying vec3 vPos; varying vec3 vLoc;
void main(){ vLoc = aPos; vec4 w = uModel * vec4(aPos,1.0); vPos = w.xyz; vNor = mat3(uModel) * aNor; gl_Position = uProj * uView * w; }`;
const FS = `
precision mediump float;
varying vec3 vNor; varying vec3 vPos; varying vec3 vLoc;
uniform vec3 uColor; uniform vec3 uEye; uniform float uPart;
const float PI = 3.14159265;
void main(){
  vec2 p = vLoc.xz; float r = length(p); float a = atan(p.y, p.x);
  int part = int(uPart + 0.5);
  if (part == 0) { // rotor del disco con perforaciones
    for (int k = 0; k < 3; k++) {
      float rr = 0.70 + float(k) * 0.085; float n = 18.0;
      float aa = (floor((a + float(k) * 0.12) / (2.0*PI) * n) + 0.5) / n * 2.0*PI - float(k) * 0.12;
      if (length(p - rr * vec2(cos(aa), sin(aa))) < 0.026) discard;
    }
  }
  if (part == 1) { float s = mod(a + PI, 2.0*PI/5.0) - PI/5.0; if (r > 0.27 && r < 0.48 && abs(s) < 0.38) discard; }
  if (part == 6) { // piñón: 6 huecos redondos
    float n = 6.0; float aa = (floor((a + PI) / (2.0*PI) * n) + 0.5) / n * 2.0*PI - PI;
    if (length(p - 0.42 * vec2(cos(aa), sin(aa))) < 0.13) discard;
  }
  vec3 n = normalize(vNor); vec3 v = normalize(uEye - vPos);
  vec3 l1 = normalize(vec3(0.5,0.9,0.6)); vec3 l2 = normalize(vec3(-0.7,0.3,-0.5));
  float d = max(dot(n,l1),0.0)*0.8 + max(dot(n,l2),0.0)*0.25 + 0.2;
  float spec = pow(max(dot(n, normalize(l1+v)),0.0), 50.0);
  float rim = pow(1.0 - max(dot(n,v),0.0), 3.0);
  vec3 base;
  if (part == 0 || part == 2) { base = vec3(0.62,0.64,0.67) * (0.88 + 0.12 * sin(r * 420.0)); spec *= 1.4; }
  else if (part == 4) { base = vec3(0.06); spec *= 0.25; }                       // goma
  else if (part == 5) { base = mix(vec3(0.05,0.07,0.1), uColor, 0.25) + vec3(0.2)*rim; spec *= 2.5; } // vidrio
  else if (part == 7) { base = vec3(0.09,0.1,0.11); spec *= 0.7; }             // plástico negro
  else { base = uColor; spec *= 0.8; }
  gl_FragColor = vec4(base*d + vec3(spec) + base*rim*0.35, 1.0);
}`;

const I = () => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
const mul = (a, b) => { const o = new Array(16).fill(0); for (let c = 0; c < 4; c += 1) for (let r = 0; r < 4; r += 1) for (let k = 0; k < 4; k += 1) o[c * 4 + r] += a[k * 4 + r] * b[c * 4 + k]; return o; };
const chain = (...ms) => ms.reduce((acc, m) => mul(acc, m), I());
const T = (x, y, z) => { const m = I(); m[12] = x; m[13] = y; m[14] = z; return m; };
const S = (x, y, z) => { const m = I(); m[0] = x; m[5] = y; m[10] = z; return m; };
const RX = (a) => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]; };
const RY = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]; };
const RZ = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]; };
const persp = (fov, asp, n, f) => { const t = 1 / Math.tan(fov / 2); return [t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, (2 * f * n) / (n - f), 0]; };

// ---------- geometrías ----------
function ring(rIn, rOut, h, seg = 220) { // anillo plano en XZ con grosor h
  const pos = [], nor = [], idx = [];
  const add = (x, y, z, nx, ny, nz) => { pos.push(x, y, z); nor.push(nx, ny, nz); };
  for (const [y, ny] of [[h / 2, 1], [-h / 2, -1]]) {
    const base = pos.length / 3;
    for (let i = 0; i <= seg; i += 1) { const a = (i / seg) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), ro = rOut(a); add(c * rIn, y, s * rIn, 0, ny, 0); add(c * ro, y, s * ro, 0, ny, 0); }
    for (let i = 0; i < seg; i += 1) { const q = base + i * 2; if (ny > 0) idx.push(q, q + 2, q + 1, q + 1, q + 2, q + 3); else idx.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); }
  }
  for (const outer of [true, false]) {
    const base = pos.length / 3;
    for (let i = 0; i <= seg; i += 1) { const a = (i / seg) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), r = outer ? rOut(a) : rIn, k = outer ? 1 : -1; add(c * r, h / 2, s * r, c * k, 0, s * k); add(c * r, -h / 2, s * r, c * k, 0, s * k); }
    for (let i = 0; i < seg; i += 1) { const q = base + i * 2; idx.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); }
  }
  return { pos, nor, idx };
}
function torus(R, rr, seg = 96, sides = 24) { // en el plano XZ
  const pos = [], nor = [], idx = [];
  for (let i = 0; i <= seg; i += 1) {
    const a = (i / seg) * Math.PI * 2;
    for (let j = 0; j <= sides; j += 1) {
      const b = (j / sides) * Math.PI * 2, cx = Math.cos(a), cz = Math.sin(a);
      const nx = Math.cos(b) * cx, ny = Math.sin(b), nz = Math.cos(b) * cz;
      pos.push(cx * R + nx * rr, ny * rr * 1.25, cz * R + nz * rr); nor.push(nx, ny, nz);
    }
  }
  for (let i = 0; i < seg; i += 1) for (let j = 0; j < sides; j += 1) { const q = i * (sides + 1) + j, w = q + sides + 1; idx.push(q, w, q + 1, w, w + 1, q + 1); }
  return { pos, nor, idx };
}
function cylinder(len, profile, seg = 32) { // a lo largo de X; profile = radios por anillo
  const pos = [], nor = [], idx = [], rings = profile.length;
  for (let i = 0; i < rings; i += 1) { const x = -len / 2 + (len * i) / (rings - 1); for (let j = 0; j <= seg; j += 1) { const a = (j / seg) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); pos.push(x, c * profile[i], s * profile[i]); nor.push(0, c, s); } }
  for (let i = 0; i < rings - 1; i += 1) for (let j = 0; j < seg; j += 1) { const q = i * (seg + 1) + j, w = q + seg + 1; idx.push(q, w, q + 1, w, w + 1, q + 1); }
  [0, rings - 1].forEach((ri, side) => { const x = -len / 2 + len * side, base = pos.length / 3, r = profile[ri], nx = side ? 1 : -1; pos.push(x, 0, 0); nor.push(nx, 0, 0); for (let j = 0; j <= seg; j += 1) { const a = (j / seg) * Math.PI * 2; pos.push(x, Math.cos(a) * r, Math.sin(a) * r); nor.push(nx, 0, 0); } for (let j = 0; j < seg; j += 1) idx.push(base, base + 1 + j + (side ? 1 : 0), base + 1 + j + (side ? 0 : 1)); });
  return { pos, nor, idx };
}
function sphere(seg = 48, rings = 32) {
  const pos = [], nor = [], idx = [];
  for (let i = 0; i <= rings; i += 1) { const v = (i / rings) * Math.PI; for (let j = 0; j <= seg; j += 1) { const u = (j / seg) * Math.PI * 2; const x = Math.sin(v) * Math.cos(u), y = Math.cos(v), z = Math.sin(v) * Math.sin(u); pos.push(x, y, z); nor.push(x, y, z); } }
  for (let i = 0; i < rings; i += 1) for (let j = 0; j < seg; j += 1) { const q = i * (seg + 1) + j, w = q + seg + 1; idx.push(q, w, q + 1, w, w + 1, q + 1); }
  return { pos, nor, idx };
}

// Cada producto: lista de [geometría, matriz local, parte] y la orientación base para mostrarlo.
function buildKind(kind, G) {
  const face = RX(Math.PI / 2); // los anillos están en XZ: así miran a la cámara
  if (kind === 'wheel') {
    const spokes = [];
    for (let k = 0; k < 5; k += 1) spokes.push([G.box, chain(face, RY((k / 5) * Math.PI * 2), T(0.36, 0, 0), S(0.5, 0.05, 0.07)), 3]);
    return { parts: [[G.tire, face, 4], [G.rim, face, 3], [G.hub, chain(face, RZ(Math.PI / 2), S(0.35, 0.5, 0.5)), 2], ...spokes], tilt: -0.3 };
  }
  if (kind === 'sprocket') {
    return { parts: [[G.sprocket, face, 6], [G.hubRing, face, 2]], tilt: -0.35 };
  }
  if (kind === 'mirror') {
    return {
      parts: [
        [G.sphere, chain(T(0, 0.35, 0), S(0.85, 0.48, 0.2)), 7],            // carcasa
        [G.sphere, chain(T(0, 0.35, 0.06), S(0.78, 0.42, 0.16)), 5],         // vidrio
        [G.sphere, chain(T(0, 0.35, -0.02), S(0.88, 0.51, 0.18)), 3],        // marco de color
        [G.bar, chain(T(-0.17, -0.47, -0.05), RZ(Math.atan2(-0.72, -0.34)), S(0.8, 1, 1)), 3], // brazo
        [G.sphere, chain(T(-0.34, -0.84, -0.05), S(0.1, 0.1, 0.1)), 2],     // rótula
      ],
      tilt: 0,
    };
  }
  if (kind === 'grips') {
    const half = (sx) => [
      [G.grip, chain(T(sx * 0.62, 0, 0), S(0.9, 1.3, 1.3)), 3],
      [G.cap, chain(T(sx * 1.08, 0, 0), S(0.12, 1.3, 1.3)), 2],
      [G.bar, chain(T(sx * 0.12, 0, 0), S(0.35, 0.8, 0.8)), 2],
    ];
    return { parts: [...half(1), ...half(-1)], tilt: 0.25 };
  }
  return { parts: [[G.rotor, face, 0], [G.carrier, face, 1]], tilt: -0.35 }; // disco
}

export function startProduct(canvas, { kind = 'disc', getColor, getProgress, reduce }) {
  const gl = canvas.getContext('webgl', { antialias: true, alpha: true, premultipliedAlpha: false });
  if (!gl) return null;
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const prog = gl.createProgram();
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);
  const U = Object.fromEntries(['uProj', 'uView', 'uModel', 'uColor', 'uEye', 'uPart'].map((n) => [n, gl.getUniformLocation(prog, n)]));
  const aPos = gl.getAttribLocation(prog, 'aPos'), aNor = gl.getAttribLocation(prog, 'aNor');
  gl.enable(gl.DEPTH_TEST);
  const upload = (g) => {
    const vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(g.pos), gl.STATIC_DRAW);
    const nb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, nb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(g.nor), gl.STATIC_DRAW);
    const ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(g.idx), gl.STATIC_DRAW);
    return { vb, nb, ib, n: g.idx.length };
  };
  const ribs = [0.1, 0.15]; for (let i = 0; i < 16; i += 1) ribs.push(i % 2 ? 0.15 : 0.165, i % 2 ? 0.15 : 0.165); ribs.push(0.15, 0.12);
  const lazy = {
    rotor: () => ring(0.58, (a) => 1 - 0.05 * Math.pow(Math.abs(Math.sin(a * 6)), 0.6), 0.06),
    carrier: () => ring(0.12, () => 0.6, 0.1, 120),
    tire: () => torus(0.86, 0.13),
    rim: () => ring(0.7, () => 0.76, 0.12, 160),
    hub: () => cylinder(1, [0.3, 0.3, 0.3], 32),
    box: () => cylinder(1, [0.6, 0.6], 4),
    sprocket: () => ring(0.2, (a) => 0.92 + 0.08 * Math.sign(Math.sin(a * 21)), 0.07, 420),
    hubRing: () => ring(0.1, () => 0.22, 0.12, 64),
    sphere: () => sphere(),
    bar: () => cylinder(1, [0.07, 0.07], 24),
    grip: () => cylinder(1, ribs, 36),
    cap: () => cylinder(1, [0.14, 0.17, 0.17, 0.14], 28),
  };
  const G = new Proxy({}, { get: (o, k) => (o[k] ||= upload(lazy[k]())) });
  const model = buildKind(kind, G);

  let raf = 0, running = true, visible = true, drag = null, rx = 0, ry = 0, spin = 0, last = performance.now();
  const cur = [...getColor()];
  const resize = () => { const dpr = Math.min(window.devicePixelRatio || 1, 2); canvas.width = Math.round(canvas.clientWidth * dpr); canvas.height = Math.round(canvas.clientHeight * dpr); gl.viewport(0, 0, canvas.width, canvas.height); };
  const down = (e) => { drag = { x: e.clientX, y: e.clientY, rx, ry }; };
  const move = (e) => { if (drag) { ry = drag.ry + (e.clientX - drag.x) * 0.006; rx = Math.max(-0.5, Math.min(0.5, drag.rx + (e.clientY - drag.y) * 0.004)); } };
  const up = () => { drag = null; };
  canvas.addEventListener('pointerdown', down); window.addEventListener('pointermove', move); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);

  const spinsFlat = kind === 'disc' || kind === 'wheel' || kind === 'sprocket';
  const draw = (now) => {
    if (!running) return;
    raf = requestAnimationFrame(draw);
    if (!visible) return;
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!reduce && !drag) spin += dt * (spinsFlat ? 0.6 : 0.35);
    const target = getColor(); for (let i = 0; i < 3; i += 1) cur[i] += (target[i] - cur[i]) * 0.08;
    const p = getProgress();
    const asp = canvas.width / canvas.height;
    const dist = asp < 1 ? 3.8 / asp : 3.3;
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniformMatrix4fv(U.uProj, false, persp(0.7, asp, 0.1, 50));
    gl.uniformMatrix4fv(U.uView, false, T(0, 0, -dist));
    gl.uniform3fv(U.uEye, [0, 0, dist]);
    gl.uniform3fv(U.uColor, cur);
    const world = spinsFlat
      ? chain(RX(model.tilt + rx + (p - 0.5) * 0.4), RY(-0.5 + ry), RZ(-(spin + p * 3)))
      : chain(RX(model.tilt + rx + (p - 0.5) * 0.3), RY(Math.sin(spin) * 0.7 + ry + p * 1.2));
    model.parts.forEach(([g, local, part]) => {
      gl.uniform1f(U.uPart, part);
      gl.uniformMatrix4fv(U.uModel, false, mul(world, local));
      gl.bindBuffer(gl.ARRAY_BUFFER, g.vb); gl.enableVertexAttribArray(aPos); gl.vertexAttribPointer(aPos, 3, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, g.nb); gl.enableVertexAttribArray(aNor); gl.vertexAttribPointer(aNor, 3, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, g.ib);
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
    window.removeEventListener('resize', resize); canvas.removeEventListener('pointerdown', down);
    window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up);
  };
}
