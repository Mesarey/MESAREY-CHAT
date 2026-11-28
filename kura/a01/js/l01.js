// L01 · Hoy con Alaira (portada del mundo de Alaira; se llega con «Entrar al mundo de Alaira» en A12).
// Diseño minimalista e inmersivo: Alaira de frente con su ciudad-castillo sobre el mar de nubes y un cielo HD.
// Capas 4K con paralaje (cursor o giroscopio), de lejos a cerca:
//   · cielo: aurora que ondula (WebGL, js/rig.js · makeScenery con mapa de zonas), estrellas que titilan y alguna fugaz;
//   · escenario: la ciudad-castillo y el mar de nubes (el cielo se ve detrás, recortado por transparencia);
//   · Alaira 4K quieta con el parpadeo suave de A06 (párpados a medio y cerrado que se funden) y la estrella de A06
//     en sus dedos (su lienzo vive dentro de la capa de Alaira: en cualquier pantalla queda en su mano);
//   · nubes del frente que derivan despacio y envuelven sus piernas.
// Levolution: de 6:00 a 18:59 el cielo y el escenario son de día; el resto, de noche.
// Sin WebGL o con «Reducir efectos», todo queda quieto.
import { makeSky, makeScenery, load } from './rig.js';

const ESC = {
  camara: [26, 16],
  cielo: { noche: 'assets/l01/cielo.webp', dia: 'assets/l01/cielo-dia.webp', zonas: 'assets/l01/cielo-zonas.png', box: [-30, -18, 971, 1726], d: [0.05, 0.03] },
  escenario: { noche: 'assets/l01/escenario.webp', dia: 'assets/l01/escenario-dia.webp', box: [-30, -18, 971, 1726], d: [0.14, 0.08] },
  // Alaira: proporción 9:16 de su ilustración; la parte baja se funde con las nubes
  alaira: { src: 'assets/l01/alaira.webp', box: [164, 150, 583, 1036], d: [0.4, 0.24] },
  frente: { noche: 'assets/l01/nubes-frente.webp', dia: 'assets/l01/nubes-frente-dia.webp', box: [-60, 830, 1031, 916], d: [0.62, 0.36] },
  parpados: { medio: 'assets/l01/parpado-medio.webp', cerrado: 'assets/l01/parpado-cerrado.webp', rect: [0.40741, 0.14818, 0.25926, 0.05990] },
  estrella: { at: [0.785, 0.205], ancho: 0.3 },
  estrellas: 'data/estrellas-l01.json',
};
const STAR = { centro: [161, 594], vista: [6, 414, 310, 340], escala: 0.8 };
const box = ([x, y, w, h]) => `left:calc(${x} * var(--v));top:calc(${y} * var(--v));width:calc(${w} * var(--v));height:calc(${h} * var(--v))`;
const depth = ([dx, dy]) => `--dx:${dx};--dy:${dy}`;
const pct = (v) => `${(v * 100).toFixed(3)}%`;

// Levolution: día de 6:00 a 18:59. Para probar se fija con localStorage «kura.levolution» = «dia» | «noche».
export function modoActual(d = new Date()) {
  let f = null; try { f = localStorage.getItem('kura.levolution'); } catch {}
  if (f === 'dia' || f === 'noche') return f;
  const h = d.getHours(); return h >= 6 && h < 19 ? 'dia' : 'noche';
}

export function mountL01({ stage, motion }) {
  let root = null, built = false, active = false, raf = 0, ready = null, last = 0;
  let sky = null, aurora = null, zonas = null, star = null, starReady = null, modo = modoActual();
  const src = (o) => (modo === 'dia' ? o.dia : o.noche);

  function build() {
    if (built) return;
    built = true;
    const C = ESC.cielo, S = ESC.escenario, A = ESC.alaira, F = ESC.frente, P = ESC.parpados, E = ESC.estrella;
    const [vx, vy, vw, vh] = STAR.vista, [cx, cy] = STAR.centro;
    const sw = E.ancho, sh = sw * (A.box[2] / A.box[3]) * (vh / vw), sl = E.at[0] - sw * ((cx - vx) / vw), st = E.at[1] - sh * ((cy - vy) / vh);
    const [px, py, pw, ph] = P.rect, lid = `left:${pct(px)};top:${pct(py)};width:${pct(pw)};height:${pct(ph)}`;
    root = document.createElement('div');
    root.className = 'scene-l01' + (modo === 'dia' ? ' is-dia' : ''); root.id = 'scene-l01'; root.setAttribute('aria-hidden', 'true');
    root.innerHTML = `<div class="a6-layer l01-cielo-capa" style="${box(C.box)};${depth(C.d)}">
        <img class="l01-cielo-img" src="${src(C)}" alt="" decoding="async" draggable="false"><canvas class="l01-aurora"></canvas><canvas class="l01-estrellas"></canvas>
      </div>
      <div class="a6-layer l01-escenario" style="${box(S.box)};${depth(S.d)}"><img src="${src(S)}" alt="" decoding="async" draggable="false"></div>
      <div class="a6-layer l01-alaira" style="${box(A.box)};${depth(A.d)}">
        <img class="l01-alaira-img" src="${A.src}" alt="" decoding="async" draggable="false">
        <img class="l01-parpado" src="${P.medio}" alt="" style="${lid}"><img class="l01-parpado" src="${P.cerrado}" alt="" style="${lid}">
        <i class="l01-estrella2d" style="left:${pct(E.at[0])};top:${pct(E.at[1])}"></i>
        <canvas class="l01-estrella3d" style="left:${pct(sl)};top:${pct(st)};width:${pct(sw)};height:${pct(sh)}"></canvas>
      </div>
      <div class="a6-layer l01-frente" style="${box(F.box)};${depth(F.d)}"><img src="${src(F)}" alt="" decoding="async" draggable="false"></div>`;
    stage.querySelector('#scene').after(root);
    sky = makeSky(root.querySelector('.l01-estrellas'), ESC.estrellas);
    new ResizeObserver(() => { aurora?.fit(); sky.fit(); }).observe(root);
    stage.classList.toggle('l01-dia', modo === 'dia');
  }
  function prefetch() { const idle = window.requestIdleCallback || ((fn) => setTimeout(fn, 1500)); idle(() => build(), { timeout: 9000 }); }
  function auroraFor(img) {
    if (!zonas || modo === 'dia') { aurora = null; root.classList.remove('has-aurora'); return; }
    try { aurora = makeScenery(root.querySelector('.l01-aurora'), img, zonas); } catch { aurora = null; }
    if (aurora) { root.classList.add('has-aurora'); aurora.fit(); aurora.draw(0); }
  }
  function prepare() {
    build();
    ready ??= Promise.all([load(src(ESC.cielo)), load(ESC.cielo.zonas), load(src(ESC.escenario)), load(ESC.alaira.src)])
      .then(([img, zon]) => { zonas = zon; auroraFor(img); }).catch(() => {});
    starReady ??= import('./estrella3d.js')
      .then(({ createStar3D }) => createStar3D({ canvas: root.querySelector('.l01-estrella3d'), motion, ...STAR }))
      .then((s) => { star = s; root.classList.add('star-3d'); if (active && !motion.reduced) s.start(); else s.renderOnce(); return s; })
      .catch(() => null);
    return ready;
  }

  // cambio de día a noche (o al revés) sin recargar
  function setModo(m) {
    if (!root || m === modo) return;
    modo = m; root.classList.toggle('is-dia', m === 'dia'); stage.classList.toggle('l01-dia', m === 'dia');
    root.querySelector('.l01-escenario img').src = src(ESC.escenario);
    root.querySelector('.l01-frente img').src = src(ESC.frente);
    load(src(ESC.cielo)).then((img) => { root.querySelector('.l01-cielo-img').src = img.src; auroraFor(img); }).catch(() => {});
  }
  setInterval(() => setModo(modoActual()), 60000);

  /* ---------- Parpadeo suave (como A06) ---------- */
  let lids = null, lastP = -1, held = null, blinkT0 = 0, blinkNext = 0, ms = null;
  const ease = (v) => { const a = Math.max(0, Math.min(1, v)); return a < .5 ? 2 * a * a : 1 - (-2 * a + 2) ** 2 / 2; };
  function setLids(p) {
    lids ||= [...root.querySelectorAll('.l01-parpado')];
    const v = Math.max(0, p) * lids.length, k = Math.round(v * 40) / 40;
    if (k === lastP) return; lastP = k;
    lids.forEach((el, i) => { el.style.opacity = Math.max(0, Math.min(1, (v - i - .5) / .45 + .5)).toFixed(3); });
  }
  const schedule = (now) => { blinkNext = now + 2600 + Math.random() * 3800; };
  function blinkAt(now) {
    if (!blinkT0) { if (now < blinkNext) return 0; blinkT0 = now; ms = Math.random() < .25 ? [150, 60, 260] : [95, 30, 170]; }
    const t = now - blinkT0, [c, s, a] = ms;
    if (t >= c + s + a) { blinkT0 = 0; schedule(now); if (Math.random() < .14) blinkNext = now + 240; return 0; }
    return t < c ? ease(t / c) : t < c + s ? 1 : 1 - ease((t - c - s) / a);
  }

  function frame(now) {
    raf = 0;
    if (!active || document.hidden) return;
    const r = motion.reduced;
    setLids(held ?? (r ? 0 : blinkAt(now)));
    if (now - last >= 32) { last = now; aurora?.draw(r ? 0 : now / 1000); if (modo === 'noche') sky?.draw(r ? 0 : now); }
    if (!r) raf = requestAnimationFrame(frame);
  }
  const run = () => { if (!raf && active && !document.hidden) raf = requestAnimationFrame(frame); };
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { star?.stop(); return; }
    setModo(modoActual()); if (active) { if (!motion.reduced) star?.start(); run(); }
  });
  motion.onChange?.((r) => { if (r) { look([0, 0]); setLids(0); star?.stop(); star?.renderOnce(); aurora?.draw(0); sky?.draw(0); } else { if (active) star?.start(); run(); } });

  function look([x, y]) {
    if (!root) return;
    const r = motion.reduced, nx = r ? 0 : Math.max(-1, Math.min(1, x)), ny = r ? 0 : Math.max(-1, Math.min(1, y));
    root.style.setProperty('--cx', (-nx * ESC.camara[0]).toFixed(3));
    root.style.setProperty('--cy', (-ny * ESC.camara[1]).toFixed(3));
  }

  // tocarle la cara: parpadea; tocar la estrella: brilla
  stage.addEventListener('pointerdown', (e) => {
    if (!active || e.target.closest('button, a, dialog')) return;
    const r = root.querySelector('.l01-alaira').getBoundingClientRect(), fx = (e.clientX - r.left) / r.width, fy = (e.clientY - r.top) / r.height;
    if (fx > .3 && fx < .72 && fy > .04 && fy < .24) { blinkNext = performance.now(); run(); }
    else if (Math.hypot(fx - ESC.estrella.at[0], (fy - ESC.estrella.at[1]) * 1.8) < .1) star?.shine();
  });

  return {
    prepare, prefetch, look, setModo,
    get el() { return root; },
    get active() { return active; },
    get animated() { return !!star; },
    get modo() { return modo; },
    glow() { star?.shine(); },
    enter() {
      build(); prepare().then(() => { aurora?.fit(); sky?.fit(); run(); });
      active = true; root.classList.add('is-on'); schedule(performance.now()); if (!motion.reduced) star?.start(); run();
    },
    leave() { active = false; root?.classList.remove('is-on'); star?.stop(); if (raf) cancelAnimationFrame(raf); raf = 0; },
    _debug: { lids: (p) => { held = p; run(); }, star: () => star },
  };
}
