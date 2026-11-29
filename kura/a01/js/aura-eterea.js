// Aura etérea (L01): polvo de estrellas detrás de la medalla de los niveles Etéreos (41–50) y Alma de KURA (51).
// Mismo lenguaje que el polvo de oro de la estrella de A06, pero sutil: motas finas que nacen junto a la medalla,
// suben en espiral lenta, titilan y se apagan; unas pocas llevan un destello en cruz muy suave.
// Colores lavanda y oro pálido, poca opacidad: acompaña sin distraer ni contrastar con el cielo.
// three.js en un lienzo transparente y pequeño; todo se mueve en la GPU y solo corre con la medalla a la vista.
import * as THREE from 'three';

const VS = /* glsl */`
  attribute vec4 aSeed;   // fase, vida (s), tamaño (px), tipo
  uniform float uT, uPx, uIn, uR;
  varying float vA; varying float vHot; varying float vOro;
  void main() {
    float life = aSeed.y, age = fract(uT / life + aSeed.x);
    float lap = floor(uT / life + aSeed.x);                         // cada vuelta nace en otro lugar
    float h = fract(sin((aSeed.x + lap * .618) * 91.7) * 4375.85);
    float h2 = fract(sin((aSeed.w + lap * .377) * 47.3) * 2731.17);
    float r0 = mix(.18, 1., h) * uR, dir = aSeed.w > .5 ? 1. : -1.;
    float ang = h2 * 6.2832 + age * dir * (.7 + aSeed.w * 1.1);
    float r = r0 * (.8 + age * .35);
    vec2 p = vec2(cos(ang) * r, sin(ang) * r * .5 + age * mix(.25, .7, h2) * uR - .12 * uR);
    float tw = .55 + .45 * sin(uT * (2.5 + aSeed.w * 4.) + aSeed.x * 40.);
    vA = smoothstep(0., .2, age) * (1. - smoothstep(.5, 1., age)) * tw * uIn;
    vHot = step(.9, aSeed.w);                                       // muy pocas, algo más brillantes
    vOro = step(.62, fract(aSeed.x * 7.13));                        // una parte en oro pálido, el resto lavanda
    gl_PointSize = aSeed.z * uPx * (1. + vHot * .8) * (.8 + .35 * tw);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 0., 1.);
  }`;
const FS = /* glsl */`
  varying float vA; varying float vHot; varying float vOro;
  void main() {
    vec2 q = gl_PointCoord - .5; float d = length(q) * 2.;
    float core = exp(-d * d * 10.), halo = exp(-d * d * 3.) * .35;
    float rays = vHot * (exp(-abs(q.x) * 38.) + exp(-abs(q.y) * 38.)) * (1. - d) * .4;
    vec3 c = mix(vec3(.84, .76, 1.), vec3(1., .9, .72), vOro);
    float a = (core + halo + rays) * vA;
    gl_FragColor = vec4(c * a, a);
  }`;

/** Crea el aura sobre un <canvas>. Devuelve { set(on), resize(), destroy() }. */
export function crearAura(canvas, { motion } = {}) {
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false, premultipliedAlpha: true, powerPreference: 'low-power' }); }
  catch { return { set() {}, resize() {}, destroy() {} }; }
  renderer.setClearColor(0x000000, 0);
  const scene = new THREE.Scene();
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, -1, 1);

  const N = 64;
  const rand = (a, b) => a + Math.random() * (b - a);
  const seeds = new Float32Array(N * 4);
  for (let i = 0; i < N; i++) seeds.set([Math.random(), rand(4.5, 8.5), rand(3, 6), Math.random()], i * 4);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(N * 3), 3));
  geo.setAttribute('aSeed', new THREE.Float32BufferAttribute(seeds, 4));
  const mat = new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: FS, transparent: true, depthWrite: false, depthTest: false,
    blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    uniforms: { uT: { value: 0 }, uPx: { value: 1 }, uIn: { value: 0 }, uR: { value: .62 } } });
  const pts = new THREE.Points(geo, mat); pts.frustumCulled = false; scene.add(pts);

  let on = false, raf = 0, inten = 0;
  const t0 = performance.now();
  const visible = () => on && !document.hidden && canvas.offsetParent !== null;
  const frame = (now) => {
    raf = 0;
    inten += ((on ? .85 : 0) - inten) * .05;                          // tope de intensidad: sutil
    mat.uniforms.uT.value = motion?.reduced ? 3 : (now - t0) / 1000;
    mat.uniforms.uIn.value = inten;
    renderer.render(scene, cam);
    if ((visible() || inten > .01) && !motion?.reduced) raf = requestAnimationFrame(frame);
  };
  const run = () => { if (!raf) raf = requestAnimationFrame(frame); };
  const resize = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
    const dpr = Math.min(2, devicePixelRatio || 1);
    renderer.setPixelRatio(dpr); renderer.setSize(w, h, false);
    mat.uniforms.uPx.value = dpr * Math.max(1, w / 130);
  };
  const ro = new ResizeObserver(() => { resize(); if (on) run(); }); ro.observe(canvas);
  document.addEventListener('visibilitychange', () => { if (visible()) run(); });
  resize();
  return {
    set(v) { on = !!v; canvas.classList.toggle('on', on); resize(); run(); },
    resize,
    destroy() { cancelAnimationFrame(raf); ro.disconnect(); geo.dispose(); mat.dispose(); renderer.dispose(); },
  };
}
