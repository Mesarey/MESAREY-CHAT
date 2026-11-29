// L01 · Hoy con Alaira (portada del mundo de Alaira; se llega con «Entrar al mundo de Alaira» en A12).
// Diseño minimalista e inmersivo: Alaira de frente con su ciudad-castillo sobre el mar de nubes y un cielo HD.
// Capas 4K (2160×3840, sacadas del diseño aprobado) con paralaje (cursor o giroscopio), de lejos a cerca:
//   · cielo: el fondo del diseño (aurora, vía láctea, ciudad-castillo y mar de nubes); la aurora ondula con una máscara
//     y las estrellas titilan;
//   · planetas: los dos mundos de KURA y la luna, en su propia capa para que siempre se vean completos en pantallas angostas;
//   · Alaira 4K (recortada del mismo fondo, se funde con las nubes) con el parpadeo suave de A06 (párpados a medio y
//     cerrado que se funden) y la estrella de A06 en sus dedos. Todo va en una «caja» del tamaño exacto del fondo en
//     pantalla (como object-fit: cover), así ojos y estrella quedan en su lugar en cualquier pantalla;
//   · Alaira se anima en WebGL de forma sutil (cabello, borde de la falda y un vaivén mínimo de la cabeza), a la
//     resolución real de la pantalla para no perder nitidez;
//   · nubes del frente que derivan despacio.
// Sin WebGL o con «Reducir efectos», todo queda quieto.
import { makeRig, makeSky, load } from './rig.js';

const ESC = {
  camara: [26, 16],
  cielo: { noche: 'assets/l01/cielo.webp', dia: 'assets/l01/cielo.webp', d: [0.08, 0.05] },
  // los planetas en px del fondo 2160×3840 (x, y, ancho, alto)
  planetas: { src: 'assets/l01/planetas.webp', rect: [1530, 156, 576, 694], d: [0.04, 0.025] },
  // Alaira y sus detalles en proporción del fondo completo (x, y, ancho, alto)
  alaira: { src: 'assets/l01/alaira.webp', rect: [0.14120, 0.08229, 0.73056, 0.43724], d: [0.3, 0.18] },
  // animación sutil (WebGL, como A12): solo las puntas del cabello, el borde de la falda y un vaivén mínimo de la cabeza;
  // el torso, la bolsa, los brazos, las manos, la cara y las piernas quedan quietos (mapa de pesos R cabello, G falda, B cabeza).
  rig: { pesos: 'assets/l01/pesos.png', tex: [1578, 1679], ojos: [0.42808, 0.16778, 0.18346, 0.06951], amp: 1.6 },
  frente: { noche: 'assets/l01/nubes-frente.webp', dia: 'assets/l01/nubes-frente.webp', d: [0.62, 0.36] },
  parpados: { medio: 'assets/l01/parpado-medio.webp', cerrado: 'assets/l01/parpado-cerrado.webp', rect: [0.45394, 0.15565, 0.13403, 0.03039] },
  estrella: { at: [0.6546, 0.1901], ancho: 0.17 },
  estrellas: 'data/estrellas-l01.json',
};
const STAR = { centro: [161, 594], vista: [6, 414, 310, 340], escala: 0.8 };
const box = ([x, y, w, h]) => `left:calc(${x} * var(--v));top:calc(${y} * var(--v));width:calc(${w} * var(--v));height:calc(${h} * var(--v))`;
const depth = ([dx, dy]) => `--dx:${dx};--dy:${dy}`;
const pct = (v) => `${(v * 100).toFixed(3)}%`;

// Levolution: día de 6:00 a 18:59. Para probar se fija con localStorage «kura.levolution» = «dia» | «noche».
export function modoActual() { return 'noche'; } // por ahora el mundo de Alaira es solo de noche

export function mountL01({ stage, motion }) {
  let root = null, built = false, active = false, raf = 0, ready = null, last = 0;
  let sky = null, aurora = null, zonas = null, star = null, starReady = null, rig = null, rigReady = null, modo = modoActual();
  const lookN = [0, 0];
  const src = (o) => (modo === 'dia' ? o.dia : o.noche);

  function build() {
    if (built) return;
    built = true;
    const C = ESC.cielo, A = ESC.alaira, F = ESC.frente, P = ESC.parpados, E = ESC.estrella;
    const [vx, vy, vw, vh] = STAR.vista, [cx, cy] = STAR.centro;
    const sw = E.ancho, sh = sw * (9 / 16) * (vh / vw), sl = E.at[0] - sw * ((cx - vx) / vw), st = E.at[1] - sh * ((cy - vy) / vh);
    const [px, py, pw, ph] = P.rect, lid = `left:${pct(px)};top:${pct(py)};width:${pct(pw)};height:${pct(ph)}`;
    root = document.createElement('div');
    root.className = 'scene-l01' + (modo === 'dia' ? ' is-dia' : ''); root.id = 'scene-l01'; root.setAttribute('aria-hidden', 'true');
    root.innerHTML = `<div class="a6-layer l01-capa l01-cielo-capa" style="${depth(C.d)}">
        <img class="l01-cielo-img" src="${src(C)}" alt="" decoding="async" draggable="false"><img class="l01-aurora" src="${src(C)}" alt="" decoding="async" draggable="false"><canvas class="l01-estrellas"></canvas>
      </div>
      <div class="a6-layer l01-planetas" style="${depth(ESC.planetas.d)}"><img src="${ESC.planetas.src}" alt="" decoding="async" draggable="false"></div>
      <div class="a6-layer l01-capa l01-alaira" style="${depth(A.d)}"><div class="l01-caja">
        <img class="l01-alaira-img" src="${A.src}" alt="" decoding="async" draggable="false" style="left:${pct(A.rect[0])};top:${pct(A.rect[1])};width:${pct(A.rect[2])};height:${pct(A.rect[3])}">
        <canvas class="l01-rig" style="left:${pct(A.rect[0])};top:${pct(A.rect[1])};width:${pct(A.rect[2])};height:${pct(A.rect[3])}"></canvas>
        <img class="l01-parpado" src="${P.medio}" alt="" style="${lid}"><img class="l01-parpado" src="${P.cerrado}" alt="" style="${lid}">
        <i class="l01-estrella2d" style="left:${pct(E.at[0])};top:${pct(E.at[1])}"></i>
        <canvas class="l01-estrella3d" style="left:${pct(sl)};top:${pct(st)};width:${pct(sw)};height:${pct(sh)}"></canvas>
      </div></div>
      <div class="a6-layer l01-capa l01-frente" style="${depth(F.d)}"><img src="${src(F)}" alt="" decoding="async" draggable="false"></div>`;
    stage.querySelector('#scene').after(root);
    sky = makeSky(root.querySelector('.l01-estrellas'), ESC.estrellas, { cometas: true });
    // altura de la pantalla en px: Alaira y el HUD se miden con ella, como en el diseño (9:16)
    new ResizeObserver(() => { stage.style.setProperty('--sh', root.clientHeight + 'px'); placePlanets(); sky.fit(); rig?.fit(); drawRig(performance.now()); }).observe(root);
    stage.classList.toggle('l01-dia', modo === 'dia');
  }
  // los planetas van donde los pone el fondo (cover), pero sin salirse por la derecha en pantallas angostas
  function placePlanets() {
    const W = root.clientWidth, H = root.clientHeight, [x, y, w, h] = ESC.planetas.rect, img = root.querySelector('.l01-planetas img');
    const k = Math.max(1.06 * W / 2160, 1.04 * H / 3840), ox = -0.03 * W + (1.06 * W - 2160 * k) / 2, oy = -0.02 * H + (1.04 * H - 3840 * k) / 2;
    const z = Math.min(1, (W / H) / 0.5625 + 0.06), pw = w * k * z, ph = h * k * z; // en pantallas angostas, un poco más chicos
    const left = Math.min(ox + (x + w / 2) * k - pw / 2, W - pw - W * 0.02), top = oy + y * k + (h * k - ph) * 0.3;
    Object.assign(img.style, { left: left + 'px', top: top + 'px', width: pw + 'px', height: ph + 'px' });
    // las estrellas que titilan (sobre las reales del fondo) y la caja de Alaira cubren la imagen igual que el cover
    const cover = { left: (1.06 * W - 2160 * k) / 2 + 'px', top: (1.04 * H - 3840 * k) / 2 + 'px', width: 2160 * k + 'px', height: 3840 * k + 'px' };
    Object.assign(root.querySelector('.l01-estrellas').style, cover);
    Object.assign(root.querySelector('.l01-caja').style, cover);
  }
  function prefetch() { const idle = window.requestIdleCallback || ((fn) => setTimeout(fn, 1500)); idle(() => build(), { timeout: 9000 }); }
  function auroraFor() {}
  function prepare() {
    build();
    ready ??= Promise.all([load(src(ESC.cielo)), load(ESC.planetas.src), load(ESC.alaira.src)]).catch(() => {});
    rigReady ??= Promise.all([load(ESC.alaira.src), load(ESC.rig.pesos), load(ESC.parpados.medio), load(ESC.parpados.cerrado)])
      .then(([tex, wts, lidH, lidC]) => {
        const R = ESC.rig;
        try { rig = makeRig(root.querySelector('.l01-rig'), { tex, wts, lidH, lidC }, { eye: R.ojos, tex: R.tex, amp: R.amp, mip: true }); } catch { rig = null; }
        if (rig) { root.classList.add('has-rig'); rig.fit(); drawRig(performance.now()); run(); }
      }).catch(() => {});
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
    const b = held ?? (r ? 0 : blinkAt(now));
    if (rig) { if (b > 0 || now - last >= 32) drawRig(now, b); } else setLids(b);
    if (now - last >= 32) { last = now; if (modo === 'noche') sky?.draw(r ? 0 : now); }
    if (!r) raf = requestAnimationFrame(frame);
  }
  // Alaira animada: el parpadeo va dentro del mismo dibujo (párpados a medio y cerrados que siguen a la cabeza)
  let lastB = 0;
  function drawRig(now, b = lastB) { if (!rig) return; lastB = b; rig.draw(motion.reduced ? 0 : now / 1000, b * 2, motion.reduced ? [0, 0] : lookN); }
  const run = () => { if (!raf && active && !document.hidden) raf = requestAnimationFrame(frame); };
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { star?.stop(); return; }
    setModo(modoActual()); if (active) { if (!motion.reduced) star?.start(); run(); }
  });
  motion.onChange?.((r) => { if (r) { look([0, 0]); setLids(0); drawRig(0, 0); star?.stop(); star?.renderOnce(); sky?.draw(0); } else { if (active) star?.start(); run(); } });

  function look([x, y]) {
    if (!root) return;
    const r = motion.reduced, nx = r ? 0 : Math.max(-1, Math.min(1, x)), ny = r ? 0 : Math.max(-1, Math.min(1, y));
    root.style.setProperty('--cx', (-nx * ESC.camara[0]).toFixed(3));
    root.style.setProperty('--cy', (-ny * ESC.camara[1]).toFixed(3));
    lookN[0] = nx; lookN[1] = ny;
    // el orbe del Ritual (en el HUD) también lo sigue: el reflejo del vidrio se mueve al revés que la nebulosa
    stage.style.setProperty('--lx', nx.toFixed(3)); stage.style.setProperty('--ly', ny.toFixed(3));
  }

  // tocarle la cara: parpadea; tocar la estrella: brilla
  stage.addEventListener('pointerdown', (e) => {
    if (!active || e.target.closest('button, a, dialog')) return;
    const r = root.querySelector('.l01-caja').getBoundingClientRect(), fx = (e.clientX - r.left) / r.width, fy = (e.clientY - r.top) / r.height;
    if (fx > .4 && fx < .64 && fy > .1 && fy < .22) { blinkNext = performance.now(); run(); }
    else if (Math.hypot(fx - ESC.estrella.at[0], (fy - ESC.estrella.at[1]) * 1.78) < .06) star?.shine();
  });

  return {
    prepare, prefetch, look, setModo,
    get el() { return root; },
    get active() { return active; },
    get animated() { return !!star; },
    get modo() { return modo; },
    glow() { star?.shine(); },
    enter() {
      build(); prepare().then(() => { sky?.fit(); run(); });
      active = true; root.classList.add('is-on'); schedule(performance.now()); if (!motion.reduced) star?.start(); run();
    },
    leave() { active = false; root?.classList.remove('is-on'); star?.stop(); if (raf) cancelAnimationFrame(raf); raf = 0; },
    _debug: { lids: (p) => { held = p; run(); }, star: () => star },
  };
}
