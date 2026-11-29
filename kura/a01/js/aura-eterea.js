// Aura etérea (L01): partículas 3D con three.js detrás de la medalla de los niveles Etéreos (41–50) y Alma de KURA (51).
// Tres órbitas inclinadas que giran a distinto ritmo (las partículas del frente se ven más grandes y brillantes),
// chispas que suben en espiral y un núcleo de luz que respira. Todo se mueve en la GPU (shader), sin tocar el fondo:
// mezcla aditiva sobre un lienzo transparente y pequeño, que solo corre mientras la medalla está a la vista.
import * as THREE from 'three';

const VS = /* glsl */`
  uniform float uT; uniform float uPx; uniform float uIn;
  attribute vec4 aOrb;   // radio, ángulo inicial, velocidad, inclinación
  attribute vec4 aExt;   // tipo (0 órbita, 1 chispa, 2 núcleo), fase, tamaño, giro de la órbita
  attribute vec3 aCol;
  varying vec3 vCol; varying float vA;
  void main() {
    float tipo = aExt.x, fase = aExt.y;
    vec3 p;
    float a = 1.0;
    if (tipo < 0.5) {               // órbita inclinada
      float ang = aOrb.y + uT * aOrb.z;
      float r = aOrb.x * (1.0 + 0.04 * sin(uT * 1.3 + fase * 6.28));
      p = vec3(cos(ang) * r, 0.0, sin(ang) * r);
      float c = cos(aOrb.w), s = sin(aOrb.w); p = vec3(p.x, p.y * c - p.z * s, p.y * s + p.z * c);
      float c2 = cos(aExt.w), s2 = sin(aExt.w); p = vec3(p.x * c2 - p.y * s2, p.x * s2 + p.y * c2, p.z);
      a = 0.55 + 0.45 * sin(uT * 3.0 + fase * 20.0);
    } else if (tipo < 1.5) {        // chispa que sube en espiral y se desvanece
      float k = fract(uT * aOrb.z + fase);
      float ang = aOrb.y + k * 5.0;
      float r = aOrb.x * (1.0 - 0.45 * k);
      p = vec3(cos(ang) * r, -0.7 + k * 1.6, sin(ang) * r);
      a = smoothstep(0.0, 0.15, k) * (1.0 - smoothstep(0.6, 1.0, k));
    } else {                        // núcleo: polvo denso que respira alrededor del centro
      float ang = aOrb.y + uT * aOrb.z;
      float r = aOrb.x * (0.85 + 0.15 * sin(uT * 1.6 + fase * 6.28));
      p = vec3(cos(ang) * r, sin(ang * 1.7 + fase) * r * 0.5, sin(ang) * r);
      a = 0.18 + 0.14 * sin(uT * 2.0 + fase * 9.0);
    }
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    float prof = clamp(1.0 + (mv.z + 3.4) * 0.7, 0.45, 1.8);   // lo de enfrente (más cerca de la cámara), más grande
    gl_PointSize = aExt.z * uPx * prof;
    vCol = aCol; vA = a * uIn * clamp(prof, 0.55, 1.25);
  }`;
const FS = /* glsl */`
  varying vec3 vCol; varying float vA;
  void main() {
    vec2 d = gl_PointCoord - 0.5; float r = length(d);
    float g = smoothstep(0.5, 0.0, r);
    float core = smoothstep(0.18, 0.0, r);
    gl_FragColor = vec4(vCol * (g + core * 1.2), clamp((g * 0.85 + core) * vA * 1.1, 0.0, 1.0));
  }`;

const PAL = [[0.66, 0.44, 1.0], [0.8, 0.62, 1.0], [0.5, 0.36, 0.98], [0.62, 0.5, 1.0], [1.0, 0.86, 0.66], [0.9, 0.78, 1.0]];

/** Crea el aura sobre un <canvas>. Devuelve { set(on), resize(), destroy() }. */
export function crearAura(canvas, { motion } = {}) {
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false, premultipliedAlpha: false, powerPreference: 'low-power' }); }
  catch { return { set() {}, resize() {}, destroy() {} }; }
  renderer.setClearColor(0x000000, 0);
  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(38, 1, 0.1, 20); cam.position.set(0, 0, 3.4); cam.lookAt(0, 0, 0);

  const N_ORB = 460, N_SUBE = 110, N_NUC = 60, N = N_ORB + N_SUBE + N_NUC;
  const orb = new Float32Array(N * 4), ext = new Float32Array(N * 4), col = new Float32Array(N * 3), pos = new Float32Array(N * 3);
  const anillos = [[0.74, 0.55, 1.2, 0.0], [0.9, -0.38, 1.32, 0.85], [0.6, 0.72, 1.08, -0.8]]; // radio, velocidad, inclinación, giro
  for (let i = 0; i < N; i++) {
    const c = PAL[(Math.random() * PAL.length) | 0];
    col.set(c, i * 3);
    if (i < N_ORB) {
      const A = anillos[i % 3];
      orb.set([A[0] + (Math.random() - 0.5) * 0.07, Math.random() * Math.PI * 2, A[1] * (0.85 + Math.random() * 0.3), A[2]], i * 4);
      ext.set([0, Math.random(), Math.random() < 0.12 ? 6 + Math.random() * 3 : 2.5 + Math.random() * 2.5, A[3]], i * 4);
    } else if (i < N_ORB + N_SUBE) {
      orb.set([0.25 + Math.random() * 0.45, Math.random() * Math.PI * 2, 0.08 + Math.random() * 0.1, 0], i * 4);
      ext.set([1, Math.random(), 2.5 + Math.random() * 3, 0], i * 4);
    } else {
      orb.set([0.18 + Math.random() * 0.3, Math.random() * Math.PI * 2, (Math.random() - 0.5) * 1.4, 0], i * 4);
      ext.set([2, Math.random(), 9 + Math.random() * 9, 0], i * 4);
      col.set([0.55, 0.38, 0.95], i * 3);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('aOrb', new THREE.BufferAttribute(orb, 4));
  geo.setAttribute('aExt', new THREE.BufferAttribute(ext, 4));
  geo.setAttribute('aCol', new THREE.BufferAttribute(col, 3));
  const mat = new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: FS, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uT: { value: 0 }, uPx: { value: 1 }, uIn: { value: 0 } } });
  const pts = new THREE.Points(geo, mat); pts.frustumCulled = false; scene.add(pts);

  let on = false, raf = 0, t0 = performance.now(), inten = 0;
  const visible = () => on && !document.hidden && canvas.offsetParent !== null;
  const frame = (now) => {
    raf = 0;
    const t = (now - t0) / 1000;
    inten += ((on ? 1 : 0) - inten) * 0.06;
    mat.uniforms.uT.value = motion?.reduced ? 2 : t;
    mat.uniforms.uIn.value = inten;
    pts.rotation.y = Math.sin(t * 0.25) * 0.25;
    renderer.render(scene, cam);
    if ((visible() || inten > 0.01) && !motion?.reduced) raf = requestAnimationFrame(frame);
  };
  const run = () => { if (!raf) raf = requestAnimationFrame(frame); };
  const resize = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
    const dpr = Math.min(2, devicePixelRatio || 1);
    renderer.setPixelRatio(dpr); renderer.setSize(w, h, false);
    cam.aspect = w / h; cam.updateProjectionMatrix();
    mat.uniforms.uPx.value = dpr * (w / 150);
  };
  const ro = new ResizeObserver(() => { resize(); if (on) run(); }); ro.observe(canvas);
  document.addEventListener('visibilitychange', () => { if (visible()) run(); });
  resize();
  return {
    set(v) { on = !!v; canvas.classList.toggle('on', on); if (on) { resize(); run(); } else run(); },
    resize,
    destroy() { cancelAnimationFrame(raf); ro.disconnect(); geo.dispose(); mat.dispose(); renderer.dispose(); },
  };
}
