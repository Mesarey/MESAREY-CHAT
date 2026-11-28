// L01 · Hoy con Alaira (portada del mundo de Alaira; se llega con «Entrar al mundo de Alaira» en A12).
// Escenario de videojuego en capas, con paralaje (cursor o giroscopio):
//   · paisaje HD vivo con WebGL: las glicinas se mecen, el lago ondula y destella, los faroles titilan
//     (js/rig.js · makeScenery), cielo estrellado como el de A01 y luciérnagas;
//   · Alaira en ilustración 4K quieta (sin video: el recorte del video dejaba orillas duras en el cabello), con el
//     parpadeo suave de A06: dos párpados (a medio y cerrado) generados sobre su cara que se funden con aceleración
//     y frenado, a ritmo natural y a veces doble; al tocarle la cara parpadea;
//   · la estrella de sus manos es la de A06 (modelo 3D con órbita dorada, halo y polvo de oro que sube). Su lienzo
//     vive DENTRO de la capa de Alaira, en proporciones de esa capa: en cualquier pantalla queda sobre sus palmas.
// Sin WebGL o con «Reducir efectos», queda todo quieto (la estrella 2D de respaldo en su lugar).
import { makeSky, makeScenery, load } from './rig.js';

const ESC = {
  camara: [26, 16],
  fondo: { src: 'assets/l01/fondo.webp', dia: 'assets/l01/fondo-dia.webp', zonas: 'assets/l01/fondo-zonas.png', box: [-24, -14, 959, 1705], d: [0.08, 0.05] },
  // la capa conserva la proporción de la ilustración (1440 × 2560 = 9:16): así lo que va en % no se desplaza
  alaira: { src: 'assets/l01/alaira.webp', box: [22, 112, 820, 1458], d: [0.7, 0.45] },
  // párpados en proporción de la capa [x, y, ancho, alto]
  parpados: { medio: 'assets/l01/parpado-medio.webp', cerrado: 'assets/l01/parpado-cerrado.webp', rect: [0.39815, 0.12213, 0.27778, 0.08594] },
  // estrella: centro sobre las palmas (proporción de la capa) y ancho de su lienzo
  estrella: { at: [0.597, 0.279], ancho: 0.5 },
  cielo: 'data/estrellas-l01.json',
};
// la estrella usa las coordenadas de su diseño original (A06): su lienzo enmarca ese recuadro
const STAR = { centro: [161, 594], vista: [6, 414, 310, 340], escala: 0.95 };
const box = ([x, y, w, h]) => `left:calc(${x} * var(--v));top:calc(${y} * var(--v));width:calc(${w} * var(--v));height:calc(${h} * var(--v))`;
const depth = ([dx, dy]) => `--dx:${dx};--dy:${dy}`;
// Levolution: el mundo sigue la hora del teléfono. Día de 6:00 a 18:59, noche el resto.
// Para probar se puede fijar con localStorage «kura.levolution» = «dia» | «noche» (lo usa el visor).
export function modoActual(d = new Date()) {
  let f = null; try { f = localStorage.getItem('kura.levolution'); } catch {}
  if (f === 'dia' || f === 'noche') return f;
  const h = d.getHours(); return h >= 6 && h < 19 ? 'dia' : 'noche';
}
const pct = (v) => `${(v * 100).toFixed(3)}%`;

/* Luciérnagas: pocas, cálidas, con vuelo lento y errático; aparecen y se apagan. */
function makeFireflies(canvas) {
  const g = canvas.getContext('2d');
  let W = 1, H = 1;
  const zonas = [[0.02, 0.28, 0.3, 0.5], [0.72, 0.98, 0.3, 0.48], [0.15, 0.85, 0.47, 0.62]];
  const flies = Array.from({ length: 18 }, (_, i) => {
    const [x0, x1, y0, y1] = zonas[i % 3];
    return { x0, x1, y0, y1, x: x0 + Math.random() * (x1 - x0), y: y0 + Math.random() * (y1 - y0), a: Math.random() * 6.3, s: 0.6 + Math.random() * 0.8, ph: Math.random() * 6.3, f: 0.3 + Math.random() * 0.5 };
  });
  const dot = (() => { const c = document.createElement('canvas'); c.width = c.height = 48; const x = c.getContext('2d');
    const r = x.createRadialGradient(24, 24, 0, 24, 24, 24); r.addColorStop(0, 'rgba(255,250,220,1)'); r.addColorStop(.15, 'rgba(255,226,150,.9)'); r.addColorStop(.45, 'rgba(255,200,110,.25)'); r.addColorStop(1, 'rgba(255,190,100,0)');
    x.fillStyle = r; x.fillRect(0, 0, 48, 48); return c; })();
  let last = 0;
  return {
    fit() { const r = canvas.getBoundingClientRect(); if (!r.width) return; const q = Math.min(2, devicePixelRatio || 1); const w = Math.round(r.width * q), h = Math.round(r.height * q); if (canvas.width !== w || canvas.height !== h) { canvas.width = W = w; canvas.height = H = h; } },
    draw(now) {
      const t = now / 1000, dt = Math.min(0.1, last ? t - last : 0); last = t;
      g.clearRect(0, 0, W, H); g.globalCompositeOperation = 'lighter';
      for (const f of flies) {
        f.a += (Math.sin(t * 0.7 + f.ph) * 0.9) * dt;
        f.x += Math.cos(f.a) * 0.012 * f.s * dt; f.y += Math.sin(f.a) * 0.008 * f.s * dt;
        if (f.x < f.x0 || f.x > f.x1) f.a = Math.PI - f.a; if (f.y < f.y0 || f.y > f.y1) f.a = -f.a;
        f.x = Math.max(f.x0, Math.min(f.x1, f.x)); f.y = Math.max(f.y0, Math.min(f.y1, f.y));
        const k = Math.pow(0.5 + 0.5 * Math.sin(t * f.f * 2 + f.ph), 2), s = (10 + 10 * f.s) * (W / 1000) * (0.7 + 0.5 * k);
        g.globalAlpha = 0.1 + 0.9 * k; g.drawImage(dot, f.x * W - s / 2, f.y * H - s / 2, s, s);
      }
      g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    },
  };
}

export function mountL01({ stage, motion }) {
  let root = null, built = false, active = false, raf = 0, ready = null, last = 0;
  let sky = null, flies = null, scenery = null, star = null, starReady = null, modo = modoActual(), zonas = null;
  const srcFondo = () => (modo === 'dia' ? ESC.fondo.dia : ESC.fondo.src);

  function build() {
    if (built) return;
    built = true;
    const F = ESC.fondo, A = ESC.alaira, P = ESC.parpados, E = ESC.estrella;
    const [vx, vy, vw, vh] = STAR.vista, [cx, cy] = STAR.centro;
    const ar = (A.box[2] / A.box[3]) * (vh / vw);          // alto del lienzo de la estrella en proporción de la capa
    const sw = E.ancho, sh = sw * ar, sl = E.at[0] - sw * ((cx - vx) / vw), st = E.at[1] - sh * ((cy - vy) / vh);
    const [px, py, pw, ph] = P.rect;
    root = document.createElement('div');
    root.className = 'scene-l01' + (modo === 'dia' ? ' is-dia' : ''); root.id = 'scene-l01'; root.setAttribute('aria-hidden', 'true');
    root.innerHTML = `<div class="a6-layer l01-fondo" style="${box(F.box)};${depth(F.d)}">
        <img class="l01-fondo-img" src="${srcFondo()}" alt="" decoding="async" draggable="false">
        <canvas class="l01-paisaje"></canvas><canvas class="l01-cielo"></canvas><canvas class="l01-luciernagas"></canvas>
      </div>
      <div class="a6-layer l01-alaira" style="${box(A.box)};${depth(A.d)}">
        <img class="l01-alaira-img" src="${A.src}" alt="" decoding="async" draggable="false">
        <img class="l01-parpado" src="${P.medio}" alt="" style="left:${pct(px)};top:${pct(py)};width:${pct(pw)};height:${pct(ph)}">
        <img class="l01-parpado" src="${P.cerrado}" alt="" style="left:${pct(px)};top:${pct(py)};width:${pct(pw)};height:${pct(ph)}">
        <i class="l01-estrella2d" style="left:${pct(E.at[0])};top:${pct(E.at[1])}"></i>
        <canvas class="l01-estrella3d" style="left:${pct(sl)};top:${pct(st)};width:${pct(sw)};height:${pct(sh)}"></canvas>
      </div>`;
    stage.querySelector('#scene').after(root);
    sky = makeSky(root.querySelector('.l01-cielo'), ESC.cielo);
    flies = makeFireflies(root.querySelector('.l01-luciernagas'));
    new ResizeObserver(() => { scenery?.fit(); sky.fit(); flies.fit(); }).observe(root);
  }
  function prefetch() { const idle = window.requestIdleCallback || ((fn) => setTimeout(fn, 1500)); idle(() => build(), { timeout: 9000 }); }
  function prepare() {
    build();
    ready ??= Promise.all([load(srcFondo()), load(ESC.fondo.zonas), load(ESC.alaira.src)])
      .then(([img, zon]) => {
        zonas = zon;
        try { scenery = makeScenery(root.querySelector('.l01-paisaje'), img, zon); } catch { scenery = null; }
        if (scenery) { root.classList.add('has-paisaje'); scenery.fit(); scenery.draw(0); }
      }).catch(() => {});
    starReady ??= import('./estrella3d.js')
      .then(({ createStar3D }) => createStar3D({ canvas: root.querySelector('.l01-estrella3d'), motion, ...STAR }))
      .then((s) => { star = s; root.classList.add('star-3d'); if (active && !motion.reduced) s.start(); else s.renderOnce(); return s; })
      .catch(() => null);
    return ready;
  }

  /* ---------- Parpadeo suave (como A06) ----------
     p = 0 abierto … 1 cerrado. El primer párpado se funde sobre la ilustración y el segundo sobre el primero; cada uno
     se sostiene y el cambio al siguiente es breve, así nunca se ven dos ojos a la vez. Cierra con aceleración, se
     queda un instante y abre más despacio. */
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
    if (!blinkT0) { if (now < blinkNext) return 0; blinkT0 = now; const lento = Math.random() < .25; ms = lento ? [150, 60, 260] : [95, 30, 170]; }
    const t = now - blinkT0, [c, s, a] = ms;
    if (t >= c + s + a) { blinkT0 = 0; schedule(now); if (Math.random() < .14) blinkNext = now + 240; return 0; }
    return t < c ? ease(t / c) : t < c + s ? 1 : 1 - ease((t - c - s) / a);
  }

  // cambio de día a noche (o al revés) sin recargar: nueva imagen del paisaje y su animación
  function setModo(m) {
    if (!root || m === modo) return;
    modo = m; root.classList.toggle('is-dia', m === 'dia');
    stage.classList.toggle('l01-dia', m === 'dia');
    load(srcFondo()).then((img) => {
      root.querySelector('.l01-fondo-img').src = img.src;
      if (zonas) { try { scenery = makeScenery(root.querySelector('.l01-paisaje'), img, zonas); scenery?.fit(); scenery?.draw(0); } catch {} }
    }).catch(() => {});
  }
  setInterval(() => setModo(modoActual()), 60000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) setModo(modoActual()); });
  stage.classList.toggle('l01-dia', modo === 'dia');

  function frame(now) {
    raf = 0;
    if (!active || document.hidden) return;
    const r = motion.reduced;
    setLids(held ?? (r ? 0 : blinkAt(now)));
    if (now - last >= 32) { last = now; scenery?.draw(r ? 0 : now / 1000); sky?.draw(r ? 0 : now); if (!r && modo === 'noche') flies?.draw(now); }
    if (!r) raf = requestAnimationFrame(frame);
  }
  const run = () => { if (!raf && active && !document.hidden) raf = requestAnimationFrame(frame); };
  document.addEventListener('visibilitychange', () => { if (document.hidden) star?.stop(); else if (active) { if (!motion.reduced) star?.start(); run(); } });
  motion.onChange?.((r) => { if (r) { look([0, 0]); setLids(0); star?.stop(); star?.renderOnce(); scenery?.draw(0); sky?.draw(0); } else { if (active) star?.start(); run(); } });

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
    if (fx > .3 && fx < .75 && fy > .02 && fy < .24) { blinkNext = performance.now(); run(); }
    else if (Math.hypot(fx - ESC.estrella.at[0], (fy - ESC.estrella.at[1]) * 1.8) < .1) star?.shine();
  });

  return {
    prepare, prefetch, look,
    get el() { return root; },
    get active() { return active; },
    get animated() { return !!star; },
    get modo() { return modo; },
    setModo,
    glow() { star?.shine(); },
    enter() {
      build(); prepare().then(() => { scenery?.fit(); sky?.fit(); flies?.fit(); run(); });
      active = true; root.classList.add('is-on'); schedule(performance.now()); if (!motion.reduced) star?.start(); run();
    },
    leave() { active = false; root?.classList.remove('is-on'); star?.stop(); if (raf) cancelAnimationFrame(raf); raf = 0; },
    _debug: { lids: (p) => { held = p; run(); }, star: () => star },
  };
}
