// Líneas: disco de freno en 3D con WebGL puro (sin librerías).
// Rotor metálico con borde ondulado y perforaciones; el centro (portadisco) toma el color
// de la línea elegida (lima, naranja o turquesa) con una transición suave.
// Gira solo, se inclina con el mouse / dedo y avanza con el scroll.

const VS = `
attribute vec3 aPos; attribute vec3 aNor;
uniform mat4 uProj, uView, uModel;
varying vec3 vNor; varying vec3 vPos; varying vec2 vLoc;
void main(){ vLoc = aPos.xz; vec4 w = uModel * vec4(aPos,1.0); vPos = w.xyz; vNor = mat3(uModel) * aNor; gl_Position = uProj * uView * w; }`;
const FS = `
precision mediump float;
varying vec3 vNor; varying vec3 vPos; varying vec2 vLoc;
uniform vec3 uColor; uniform vec3 uEye; uniform float uPart; // 0 rotor, 1 portadisco
const float PI = 3.14159265;
void main(){
  float r = length(vLoc); float a = atan(vLoc.y, vLoc.x);
  if (uPart < 0.5) {
    // perforaciones: 3 filas en espiral
    for (int k = 0; k < 3; k++) {
      float rr = 0.70 + float(k) * 0.085;
      float n = 18.0;
      float aa = (floor((a + float(k) * 0.12) / (2.0*PI) * n) + 0.5) / n * 2.0*PI - float(k) * 0.12;
      vec2 c = rr * vec2(cos(aa), sin(aa));
      if (length(vLoc - c) < 0.026) discard;
    }
  } else {
    // ventanas del portadisco (5 huecos)
    float s = mod(a + PI, 2.0*PI/5.0) - PI/5.0;
    if (r > 0.27 && r < 0.48 && abs(s) < 0.38) discard;
  }
  vec3 n = normalize(vNor); vec3 v = normalize(uEye - vPos);
  vec3 l1 = normalize(vec3(0.5,0.9,0.6)); vec3 l2 = normalize(vec3(-0.7,0.3,-0.5));
  float d = max(dot(n,l1),0.0)*0.8 + max(dot(n,l2),0.0)*0.25 + 0.2;
  float spec = pow(max(dot(n, normalize(l1+v)),0.0), 50.0);
  vec3 base;
  if (uPart < 0.5) {
    float brushed = 0.88 + 0.12 * sin(r * 420.0);       // pulido circular
    base = vec3(0.62, 0.64, 0.67) * brushed;
    spec *= 1.4;
  } else {
    base = uColor; spec *= 0.8;
  }
  float rim = pow(1.0 - max(dot(n,v),0.0), 3.0);
  gl_FragColor = vec4(base*d + vec3(spec) + base*rim*0.35, 1.0);
}`;

const I = () => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
const mul = (a, b) => { const o = new Array(16).fill(0); for (let c = 0; c < 4; c += 1) for (let r = 0; r < 4; r += 1) for (let k = 0; k < 4; k += 1) o[c * 4 + r] += a[k * 4 + r] * b[c * 4 + k]; return o; };
const T = (x, y, z) => { const m = I(); m[12] = x; m[13] = y; m[14] = z; return m; };
const RX = (a) => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]; };
const RY = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]; };
const RZ = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]; };
const persp = (fov, asp, n, f) => { const t = 1 / Math.tan(fov / 2); return [t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, (2 * f * n) / (n - f), 0]; };

// Anillo plano (en el plano XZ) con grosor; rOut(a) permite el borde ondulado.
function ring(rIn, rOut, h, seg = 220) {
  const pos = [], nor = [], idx = [];
  const add = (x, y, z, nx, ny, nz) => { pos.push(x, y, z); nor.push(nx, ny, nz); return pos.length / 3 - 1; };
  for (const [y, ny] of [[h / 2, 1], [-h / 2, -1]]) { // caras
    const base = pos.length / 3;
    for (let i = 0; i <= seg; i += 1) {
      const a = (i / seg) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), ro = rOut(a);
      add(c * rIn, y, s * rIn, 0, ny, 0); add(c * ro, y, s * ro, 0, ny, 0);
    }
    for (let i = 0; i < seg; i += 1) {
      const p = base + i * 2;
      if (ny > 0) idx.push(p, p + 2, p + 1, p + 1, p + 2, p + 3); else idx.push(p, p + 1, p + 2, p + 1, p + 3, p + 2);
    }
  }
  for (const outer of [true, false]) { // paredes
    const base = pos.length / 3;
    for (let i = 0; i <= seg; i += 1) {
      const a = (i / seg) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), r = outer ? rOut(a) : rIn, k = outer ? 1 : -1;
      add(c * r, h / 2, s * r, c * k, 0, s * k); add(c * r, -h / 2, s * r, c * k, 0, s * k);
    }
    for (let i = 0; i < seg; i += 1) { const p = base + i * 2; idx.push(p, p + 1, p + 2, p + 1, p + 3, p + 2); }
  }
  return { pos, nor, idx };
}

export function startDisc(canvas, { getColor, getProgress, reduce }) {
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
  const rotor = upload(ring(0.58, (a) => 1 - 0.05 * Math.pow(Math.abs(Math.sin(a * 6)), 0.6), 0.06));
  const carrier = upload(ring(0.12, () => 0.6, 0.1, 120));

  let raf = 0, running = true, visible = true, drag = null, rx = 0, ry = 0, spin = 0, last = performance.now();
  const cur = [...getColor()];
  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(canvas.clientWidth * dpr); canvas.height = Math.round(canvas.clientHeight * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
  };
  const down = (e) => { drag = { x: e.clientX, y: e.clientY, rx, ry }; };
  const move = (e) => {
    if (drag) { ry = drag.ry + (e.clientX - drag.x) * 0.006; rx = Math.max(-0.5, Math.min(0.5, drag.rx + (e.clientY - drag.y) * 0.004)); }
  };
  const up = () => { drag = null; };
  canvas.addEventListener('pointerdown', down);
  window.addEventListener('pointermove', move);
  window.addEventListener('pointerup', up);
  window.addEventListener('pointercancel', up);

  const draw = (now) => {
    if (!running) return;
    raf = requestAnimationFrame(draw);
    if (!visible) return;
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!reduce && !drag) spin += dt * 0.6;
    const target = getColor();
    for (let i = 0; i < 3; i += 1) cur[i] += (target[i] - cur[i]) * 0.08;
    const p = getProgress();
    const asp = canvas.width / canvas.height;
    const eye = [0, 0, (asp < 1 ? 3.8 / asp : 3.3)];
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniformMatrix4fv(U.uProj, false, persp(0.7, asp, 0.1, 50));
    gl.uniformMatrix4fv(U.uView, false, T(0, 0, -eye[2]));
    gl.uniform3fv(U.uEye, eye);
    // el disco "de frente" (plano XZ girado para mirar a la cámara), inclinado y girando
    const world = [RX(Math.PI / 2 - 0.35 + rx + (p - 0.5) * 0.4), RZ(-0.5 + ry), RY(spin + p * 3)].reduce((acc, m) => mul(acc, m), I());
    gl.uniformMatrix4fv(U.uModel, false, world);
    gl.uniform3fv(U.uColor, cur);
    [[rotor, 0], [carrier, 1]].forEach(([g, part]) => {
      gl.uniform1f(U.uPart, part);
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
    window.removeEventListener('resize', resize);
    canvas.removeEventListener('pointerdown', down);
    window.removeEventListener('pointermove', move);
    window.removeEventListener('pointerup', up);
    window.removeEventListener('pointercancel', up);
  };
}
