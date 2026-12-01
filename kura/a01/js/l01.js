// L01 · Hoy con Alaira (portada del mundo de Alaira; se llega con «Entrar al mundo de Alaira» en A12).
// Diseño minimalista e inmersivo: Alaira de frente con su ciudad-castillo sobre el mar de nubes y un cielo HD.
// Capas 4K (2160×3840, sacadas del diseño aprobado) con paralaje (cursor o giroscopio), de lejos a cerca:
//   · cielo: el fondo del diseño (vía láctea, ciudad-castillo y mar de nubes) y las estrellas que titilan;
//   · luna: la luna llena lavanda del arte original, más chica, detrás de la aurora y en un hueco que la aurora no cruza;
//   · aurora: su luz en una capa aparte que se suma encima del cielo; sus cortinas ondulan
//     en un lienzo y una onda de luz las recorre;
//   · Alaira 4K (recortada del mismo fondo, se funde con las nubes) con el parpadeo suave de A06 (párpados a medio y
//     cerrado que se funden) y la estrella de A06 en sus dedos. Todo va en una «caja» del tamaño exacto del fondo en
//     pantalla (como object-fit: cover), así ojos y estrella quedan en su lugar en cualquier pantalla;
//   · nubes del frente que derivan despacio.
// Sin WebGL o con «Reducir efectos», todo queda quieto.
import { makeSky, load } from './rig.js';
import { animoAlaira } from './animo.js';

// versión de los archivos del mundo de Alaira: súbela al cambiar una imagen para que ningún teléfono use la vieja en caché
const V = '?v=42';
// caja de Alaira de cumpleaños (proporción del fondo 2160×3840): sus ojos caen donde los de la Alaira normal
const RECT_CUMPLE = [0.14259, 0.03125, 0.69398, 0.58958];
const ESC = {
  camara: [26, 16],
  // Levolution: el mundo cambia con la hora (amanecer, día, hora dorada, noche); cada momento tiene su cielo y su luz sobre Alaira
  cielo: { noche: 'assets/l01/cielo.webp' + V, amanecer: 'assets/l01/cielo-amanecer.webp' + V, dia: 'assets/l01/cielo-dia.webp' + V, atardecer: 'assets/l01/cielo-atardecer.webp' + V, d: [0.08, 0.05] },
  // Alaira y sus detalles en proporción del fondo completo (x, y, ancho, alto)
  alaira: { src: 'assets/l01/alaira.webp' + V, rect: [0.14120, 0.08229, 0.73056, 0.43724], d: [0.3, 0.18] },
  frente: { noche: 'assets/l01/nubes-frente.webp' + V, amanecer: 'assets/l01/nubes-frente-amanecer.webp' + V, dia: 'assets/l01/nubes-frente-dia.webp' + V, atardecer: 'assets/l01/nubes-frente-atardecer.webp' + V, d: [0.62, 0.36] },
  parpados: { medio: 'assets/l01/parpado-medio.webp' + V, cerrado: 'assets/l01/parpado-cerrado.webp' + V, rect: [0.45394, 0.15565, 0.13403, 0.03039] },
  estrella: { at: [0.6546, 0.1901], ancho: 0.17 },
  // la luz de la aurora va en su propia capa (se suma con «screen») encima del cielo: pasa por delante de los planetas
  aurora: 'assets/l01/aurora.webp' + V,
  // zona del fondo (px de 2160×3840) donde vive la aurora: solo esa parte se anima
  auroraZona: [560, 0, 1260, 720],
  // la luna llena lavanda, sola, detrás de la aurora, en un hueco del cielo que la aurora nunca cruza (ni al ondular). [imagen, centro x, centro y, diámetro] en px del fondo
  planetas: { d: [0.06, 0.035], items: [['assets/l01/luna.webp' + V, 1700, 725, 184]] },
  estrellas: 'data/estrellas-l01.json' + V,
  // ánimo de Alaira (js/animo.js): misma pose base, recortada en 4K; cada una con su caja (proporción del fondo) y su estrella.
  //   normal: parpadea y lleva la estrella 3D; enojada (racha o compromiso roto): brazos cruzados, la estrella 3D sobre la
  //   de su mano; furiosa (más de un mes sin entrar): manos en la cintura y la misma estrella 3D, roja, flotando a su lado.
  animos: {
    enojada: { src: 'assets/l01/alaira-enojada.webp' + V, rect: [0.14583, 0.07943, 0.71667, 0.43984], estrella: { at: [0.6565, 0.2224], ancho: 0.17 } },
    furiosa: { src: 'assets/l01/alaira-furiosa.webp' + V, rect: [0.1412, 0.08125, 0.73889, 0.43802], estrella: { at: [0.6727, 0.1961], ancho: 0.26, roja: true } },
    // cumpleaños del usuario: gorro de fiesta y pastel con vela de estrella; estática, guiñando el ojo (sin parpadeo ni estrella 3D).
    // Por ahora solo existe con la luz de noche (se usa en todas las luces).
    cumple: { src: 'assets/l01/alaira-cumple.webp' + V, rect: RECT_CUMPLE },
  },
};
const ROJA = [1, .2, .18]; // tinte de la estrella de Alaira furiosa
const STAR = { centro: [161, 594], vista: [6, 414, 310, 340], escala: 0.8 };
const box = ([x, y, w, h]) => `left:calc(${x} * var(--v));top:calc(${y} * var(--v));width:calc(${w} * var(--v));height:calc(${h} * var(--v))`;
const depth = ([dx, dy]) => `--dx:${dx};--dy:${dy}`;
const pct = (v) => `${(v * 100).toFixed(3)}%`;

// Levolution: día de 6:00 a 18:59. Para probar se fija con localStorage «kura.levolution» = «dia» | «noche».
// Momentos del día: amanecer 7:00–10:59 · día 11:00–16:59 · hora dorada 17:00–18:59 · noche 19:00–6:59.
// Para probar (visor), localStorage «kura.levolution» lo fija: amanecer | dia | atardecer | noche.
export const MODOS = ['amanecer', 'dia', 'atardecer', 'noche'];
export function modoActual(d = new Date()) {
  try { const f = localStorage.getItem('kura.levolution'); if (MODOS.includes(f)) return f; } catch {}
  const h = d.getHours();
  return h >= 7 && h < 11 ? 'amanecer' : h >= 11 && h < 17 ? 'dia' : h >= 17 && h < 19 ? 'atardecer' : 'noche';
}
// cada imagen de Alaira (y sus párpados) existe en las cuatro luces: «x.webp» de noche, «x-amanecer.webp», etc.
const enLuz = (f, m) => (m === 'noche' ? f : f.replace(/\.webp(\?|$)/, `-${m}.webp$1`));
const luzDe = (a, m) => (a.soloNoche ? a.src : enLuz(a.src, m));

export function mountL01({ stage, motion }) {
  let root = null, built = false, active = false, raf = 0, ready = null, last = 0, pausado = false;
  let sky = null, aurora = null, zonas = null, star = null, starReady = null, modo = modoActual(), animo = 'normal';
  const lookN = [0, 0];
  const src = (o) => o[modo] || o.noche;

  function build() {
    if (built) return;
    built = true;
    const C = ESC.cielo, A = ESC.alaira, F = ESC.frente, P = ESC.parpados, E = ESC.estrella;
    const [vx, vy, vw, vh] = STAR.vista, [cx, cy] = STAR.centro;
    const sw = E.ancho, sh = sw * (9 / 16) * (vh / vw), sl = E.at[0] - sw * ((cx - vx) / vw), st = E.at[1] - sh * ((cy - vy) / vh);
    const [px, py, pw, ph] = P.rect, lid = `left:${pct(px)};top:${pct(py)};width:${pct(pw)};height:${pct(ph)}`;
    root = document.createElement('div');
    root.className = 'scene-l01 luz-' + modo; root.id = 'scene-l01'; root.setAttribute('aria-hidden', 'true');
    root.innerHTML = `<div class="a6-layer l01-capa l01-cielo-capa" style="${depth(C.d)}">
        <img class="l01-cielo-img" src="${src(C)}" alt="" decoding="async" draggable="false"><canvas class="l01-estrellas"></canvas>
      </div>
      <div class="a6-layer l01-capa l01-planetas" style="${depth(ESC.planetas.d)}"><div class="l01-planetas-caja">${ESC.planetas.items.map(([f, x, y, d]) => `<img class="l01-planeta" src="${f}" alt="" decoding="sync" draggable="false" style="left:${pct((x - d / 2) / 2160)};top:${pct((y - d / 2) / 3840)};width:${pct(d / 2160)};height:${pct(d / 3840)}">`).join('')}</div></div>
      <div class="a6-layer l01-capa l01-aurora-capa" style="${depth(C.d)}"><canvas class="l01-aurora-cv"></canvas></div>
      <div class="a6-layer l01-capa l01-fuegos-capa" style="${depth(C.d)}"><canvas class="l01-fuegos-cv"></canvas></div>
      <div class="a6-layer l01-capa l01-alaira" style="${depth(A.d)}"><div class="l01-caja">
        <img class="l01-alaira-img" src="${A.src}" alt="" decoding="async" draggable="false" style="left:${pct(A.rect[0])};top:${pct(A.rect[1])};width:${pct(A.rect[2])};height:${pct(A.rect[3])}">
        <img class="l01-parpado" src="${enLuz(P.medio, modo)}" alt="" style="${lid}"><img class="l01-parpado" src="${enLuz(P.cerrado, modo)}" alt="" style="${lid}">
        <i class="l01-estrella2d" style="left:${pct(E.at[0])};top:${pct(E.at[1])}"></i>
        <canvas class="l01-estrella3d" style="left:${pct(sl)};top:${pct(st)};width:${pct(sw)};height:${pct(sh)}"></canvas>
      </div></div>
      <div class="a6-layer l01-capa l01-frente" style="${depth(F.d)}"><img src="${src(F)}" alt="" decoding="async" draggable="false"></div>
      <canvas class="l01-confeti" aria-hidden="true"></canvas>`;
    stage.querySelector('#scene').after(root);
    sky = makeSky(root.querySelector('.l01-estrellas'), ESC.estrellas, { cometas: true });
    // altura de la pantalla en px: Alaira y el HUD se miden con ella, como en el diseño (9:16)
    new ResizeObserver(() => { stage.style.setProperty('--sh', root.clientHeight + 'px'); placeLayers(); sky.fit(); confeti?.fit(); fuegos?.fit(); }).observe(root);
    stage.classList.toggle('l01-dia', modo === 'dia'); stage.dataset.luz = modo; nubesOrbe(modo);
    setAnimo(animoAlaira());
  }

  /* ---------- Ánimo: normal, enojada o furiosa (cambia su imagen, su estrella y el saludo) ---------- */
  function starBox(E) {
    const [vx, vy, vw, vh] = STAR.vista, [cx, cy] = STAR.centro;
    const sw = E.ancho, sh = sw * (9 / 16) * (vh / vw);
    return { left: pct(E.at[0] - sw * ((cx - vx) / vw)), top: pct(E.at[1] - sh * ((cy - vy) / vh)), width: pct(sw), height: pct(sh) };
  }
  // cambia de ánimo sin parpadeos: la imagen nueva se descarga y decodifica antes; hasta entonces sigue la anterior,
  // y luego cambian juntas la imagen, su caja, los párpados y la estrella (antes se veía un hueco mientras cargaba)
  let animoPide = 0;
  function setAnimo(m) {
    if (!root) return;
    const sig = ESC.animos[m] ? m : 'normal', a = ESC.animos[sig] || { src: ESC.alaira.src, rect: ESC.alaira.rect, estrella: ESC.estrella };
    const f = luzDe(a, modo), pide = ++animoPide;
    const img = new Image(); img.decoding = 'async'; img.src = f;
    (img.decode ? img.decode() : load(f)).catch(() => {}).then(() => { if (pide === animoPide) aplicaAnimo(sig, a, f); });
  }
  function aplicaAnimo(sig, a, f) {
    animo = sig;
    const img = root.querySelector('.l01-alaira-img'), [x, y, w, h] = a.rect;
    if (!img.src.endsWith(f)) img.src = f;
    Object.assign(img.style, { left: pct(x), top: pct(y), width: pct(w), height: pct(h) });
    // párpados: los de Alaira normal (con su luz) o, en cumpleaños, los del guiño
    const G = ESC.animos[animo]?.guino, P = ESC.parpados, [l1, l2] = root.querySelectorAll('.l01-parpado'), [gx, gy, gw, gh] = (G || P).rect;
    const s1 = G ? G.medio : enLuz(P.medio, modo), s2 = G ? G.cerrado : enLuz(P.cerrado, modo);
    if (!l1.src.endsWith(s1)) l1.src = s1; if (!l2.src.endsWith(s2)) l2.src = s2;
    [l1, l2].forEach((el) => Object.assign(el.style, { left: pct(gx), top: pct(gy), width: pct(gw), height: pct(gh) }));
    guina = !!G; blinkT0 = 0; schedule(performance.now());
    // confeti: solo el día del cumpleaños (se carga la primera vez que hace falta)
    if (animo === 'cumple' && !confeti) import('./confeti.js').then(({ makeConfeti }) => { confeti ||= makeConfeti(root.querySelector('.l01-confeti')); confeti.fit(); run(); });
    if (animo === 'cumple' && !fuegos) import('./fuegos-cielo.js').then(({ makeFuegosCielo }) => { fuegos ||= makeFuegosCielo(root.querySelector('.l01-fuegos-cv')); fuegos.setLuz(modo); fuegos.fit(); run(); });
    fuegos?.setLuz(modo);
    if (animo !== 'cumple') { confeti?.clear(); fuegos?.clear(); }
    if (a.estrella) Object.assign(root.querySelector('.l01-estrella3d').style, starBox(a.estrella));
    root.classList.remove('animo-normal', 'animo-enojada', 'animo-furiosa', 'animo-cumple'); root.classList.add('animo-' + animo);
    root.classList.toggle('sin-estrella', !a.estrella);
    root.classList.toggle('estrella-roja', !!a.estrella?.roja);
    star?.setPalma?.(!a.estrella?.roja); // flotando sin mano: sin el reflejo de la palma
    star?.setTinte?.(a.estrella?.roja ? ROJA : null);
    document.documentElement.dataset.alairaAnimo = animo;
    document.dispatchEvent(new CustomEvent('kura:animo', { detail: animo }));
  }
  // la caja de Alaira y el lienzo de las estrellas cubren la imagen del fondo igual que object-fit: cover
  function placeLayers() {
    const W = root.clientWidth, H = root.clientHeight, k = Math.max(1.06 * W / 2160, 1.04 * H / 3840);
    // las estrellas que titilan (sobre las reales del fondo) y la caja de Alaira cubren la imagen igual que el cover
    const cover = { left: (1.06 * W - 2160 * k) / 2 + 'px', top: (1.04 * H - 3840 * k) / 2 + 'px', width: 2160 * k + 'px', height: 3840 * k + 'px' };
    Object.assign(root.querySelector('.l01-estrellas').style, cover);
    Object.assign(root.querySelector('.l01-caja').style, cover);
    Object.assign(root.querySelector('.l01-planetas-caja').style, cover);
    const [zx, zy, zw, zh] = ESC.auroraZona, ox = (1.06 * W - 2160 * k) / 2, oy = (1.04 * H - 3840 * k) / 2;
    Object.assign(root.querySelector('.l01-aurora-cv').style, { left: ox + zx * k + 'px', top: oy + zy * k + 'px', width: zw * k + 'px', height: zh * k + 'px' });
    aur.fit();
  }

  /* ---------- Aurora viva: las cortinas ondulan (franjas verticales que suben y bajan en ola) y una onda de luz las recorre ---------- */
  const aur = (() => {
    let cv = null, g = null, src = null, off = null, Wc = 0, Hc = 0, pad = 0;
    function fit() {
      cv ||= root.querySelector('.l01-aurora-cv'); g ||= cv.getContext('2d');
      const r = cv.getBoundingClientRect(); if (!r.width || !src) return;
      const q = Math.min(2, devicePixelRatio || 1), w = Math.round(r.width * q), h = Math.round(r.height * q);
      if (w === Wc && h === Hc) return;
      Wc = cv.width = w; Hc = cv.height = h; pad = Math.round(h * 0.06);
      // la aurora ya escalada al tamaño del lienzo (con margen arriba y abajo para la ola)
      off = document.createElement('canvas'); off.width = w; off.height = h + pad * 2;
      const [zx, zy, zw, zh] = ESC.auroraZona, c = off.getContext('2d'); c.imageSmoothingQuality = 'high';
      c.drawImage(src, zx, zy, zw, zh, 0, pad, w, h);
      draw(performance.now());
    }
    function draw(now) {
      if (!off) return;
      const t = motion.reduced ? 0 : now / 1000, step = Math.max(2, Math.round(Wc / 300)), A = Hc * 0.022;
      g.clearRect(0, 0, Wc, Hc);
      for (let x = 0; x < Wc; x += step) {
        const u = x / Wc;
        const dy = A * (Math.sin(t * 0.55 + u * 7.5) + 0.55 * Math.sin(t * 0.9 - u * 13 + 1.7));
        g.globalAlpha = 0.72 + 0.28 * (0.5 + 0.5 * Math.sin(t * 0.7 - u * 9)) * (0.6 + 0.4 * Math.sin(t * 0.23 + u * 3));
        const w = Math.min(step, Wc - x); // franjas que no se enciman: sin rayas
        g.drawImage(off, x, pad + dy, w, Hc, x, 0, w, Hc);
      }
      g.globalAlpha = 1;
    }
    return { fit, draw, set(img) { src = img; Wc = 0; fit(); } };
  })();
  function prefetch() { const idle = window.requestIdleCallback || ((fn) => setTimeout(fn, 1500)); idle(() => build(), { timeout: 9000 }); }
  function prepare() {
    build();
    ready ??= Promise.all([load(src(ESC.cielo)), load(ESC.aurora).then((img) => aur.set(img)), load(luzDe(ESC.animos[animo] || ESC.alaira, modo)), ...ESC.planetas.items.map(([f]) => load(f))]).catch(() => {});
    starReady ??= import('./estrella3d.js')
      .then(({ createStar3D }) => createStar3D({ canvas: root.querySelector('.l01-estrella3d'), motion, ...STAR }))
      .then((s) => { star = s; root.classList.add('star-3d'); s.setPalma?.(!ESC.animos[animo]?.estrella?.roja); s.setTinte?.(ESC.animos[animo]?.estrella?.roja ? ROJA : null); if (active && !motion.reduced) s.start(); else s.renderOnce(); return s; })
      .catch(() => null);
    return ready;
  }

  // las nubes del orbe del Ritual y su bruma (en el HUD) tienen su propia versión para cada luz
  function nubesOrbe(m) {
    const v = (f) => (m === 'noche' ? f : f.replace('.webp', `-${m}.webp`)) + V;
    const n = document.querySelector('.l01-ritual-nube'); if (n) n.src = v('assets/l01/orbe-nube.webp');
    document.querySelectorAll('.l01-bruma img').forEach((im, i) => { im.src = v(`assets/l01/bruma-${i + 1}.webp`); });
  }
  // cambio de momento del día sin recargar: cielo, nubes, luz sobre Alaira y párpados se funden al nuevo
  function setModo(m) {
    if (!root || !MODOS.includes(m) || m === modo) return;
    modo = m;
    const a = ESC.animos[animo] || ESC.alaira, P = ESC.parpados;
    Promise.all([load(src(ESC.cielo)), load(src(ESC.frente)), load(luzDe(a, m))]).then(() => {
      if (modo !== m) return;
      MODOS.forEach((x) => root.classList.toggle('luz-' + x, x === m));
      stage.classList.toggle('l01-dia', m === 'dia'); stage.dataset.luz = m;
      root.querySelector('.l01-cielo-img').src = src(ESC.cielo);
      root.querySelector('.l01-frente img').src = src(ESC.frente);
      setAnimo(animo);
      nubesOrbe(m);
      document.dispatchEvent(new CustomEvent('kura:luz', { detail: m }));
    }).catch(() => {});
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
  const schedule = (now) => { blinkNext = now + (guina ? 3200 + Math.random() * 3000 : 2600 + Math.random() * 3800); };
  let guina = false, confeti = null, confetiT = 0, fuegos = null; // cumpleaños: guiño juguetón (cierra un poco más lento, se queda cerrado un instante y abre suave)
  function blinkAt(now) {
    if (!blinkT0) { if (now < blinkNext) return 0; blinkT0 = now; ms = guina ? [130, 380, 240] : Math.random() < .25 ? [150, 60, 260] : [95, 30, 170]; }
    const t = now - blinkT0, [c, s, a] = ms;
    if (t >= c + s + a) { blinkT0 = 0; schedule(now); if (!guina && Math.random() < .14) blinkNext = now + 240; return 0; }
    return t < c ? ease(t / c) : t < c + s ? 1 : 1 - ease((t - c - s) / a);
  }

  function frame(now) {
    raf = 0;
    if (!active || pausado || document.hidden) return;
    const r = motion.reduced;
    setLids(held ?? (r ? 0 : blinkAt(now)));
    if (now - last >= 32) { const dt = last ? now - last : 32; last = now; if (modo !== 'dia') sky?.draw(r ? 0 : now); aur.draw(now); if (animo === 'cumple' && !r) { confeti?.step(dt, now); fuegos?.step(dt); } }
    if (!r) raf = requestAnimationFrame(frame);
  }
  const run = () => { if (!raf && active && !pausado && !document.hidden) raf = requestAnimationFrame(frame); };
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { star?.stop(); return; }
    setModo(modoActual()); if (active && !pausado) { if (!motion.reduced) star?.start(); run(); }
  });
  motion.onChange?.((r) => { if (r) { look([0, 0]); setLids(0); star?.stop(); star?.renderOnce(); sky?.draw(0); aur.draw(0); } else { if (active) star?.start(); run(); } });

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
    if (animo === 'normal' && fx > .4 && fx < .64 && fy > .1 && fy < .22) { blinkNext = performance.now(); run(); }
    else { const E = animo === 'normal' ? ESC.estrella : ESC.animos[animo]?.estrella; if (E && Math.hypot(fx - E.at[0], (fy - E.at[1]) * 1.78) < .06) star?.shine(); }
  });

  return {
    prepare, prefetch, look, setModo, setAnimo,
    get animo() { return animo; },
    get el() { return root; },
    get active() { return active; },
    get animated() { return !!star; },
    get modo() { return modo; },
    modoReal: () => modoActual(),
    glow() { star?.shine(); },
    enter() {
      build(); prepare().then(() => { sky?.fit(); run(); });
      active = true; root.classList.add('is-on'); schedule(performance.now()); if (!motion.reduced) star?.start(); run();
    },
    /** Pausa la escena mientras otra pantalla la tapa por completo (el Horóscopo): no dibuja nada que no se ve. */
    pausa(v) {
      if (pausado === !!v) return; pausado = !!v;
      if (pausado) { star?.stop(); if (raf) cancelAnimationFrame(raf); raf = 0; }
      else if (active) { if (!motion.reduced) star?.start(); run(); }
    },
    leave() { active = false; root?.classList.remove('is-on'); star?.stop(); if (raf) cancelAnimationFrame(raf); raf = 0; },
    _debug: { lids: (p) => { held = p; run(); }, star: () => star },
  };
}
