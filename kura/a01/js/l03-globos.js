// L03 · globos de cumpleaños que suben por el fondo (detrás de la runa).
// Solo el día del cumpleaños. Globos translúcidos en tonos pastel soñados (sin oro), con brillo,
// hilo que ondula y profundidad: los lejanos son pequeños, lentos, tenues y un poco desenfocados.
const TAU = Math.PI * 2;
// todos los colores en tono pastel soñado: rosa, durazno, mantequilla, lima, menta, aqua, cielo, pervinca, lila, fucsia
const COLORES = ['#ff9db5', '#ffb894', '#ffe08f', '#cff58f', '#97f0c4', '#8ff0ec', '#99d4ff', '#a9b4ff', '#cda6ff', '#ff9fe6', '#f3eeff'];
const rnd = (a, b) => a + Math.random() * (b - a);

// dibuja un globo una sola vez en un lienzo aparte (luego solo se copia: es barato)
function sprite(hex, borroso) {
  const W = 120, H = 150, c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d'), cx = W / 2, top = 10, bot = 128;
  if (borroso) g.filter = 'blur(2.5px)';
  const cuerpo = new Path2D(); // forma de gota invertida
  cuerpo.moveTo(cx, bot);
  cuerpo.bezierCurveTo(cx - 20, bot - 8, cx - 50, bot - 46, cx - 50, top + 52);
  cuerpo.bezierCurveTo(cx - 50, top + 14, cx - 26, top, cx, top);
  cuerpo.bezierCurveTo(cx + 26, top, cx + 50, top + 14, cx + 50, top + 52);
  cuerpo.bezierCurveTo(cx + 50, bot - 46, cx + 20, bot - 8, cx, bot);
  const rg = g.createRadialGradient(cx - 16, top + 34, 4, cx, top + 60, 66);
  rg.addColorStop(0, 'rgba(255,255,255,.95)'); rg.addColorStop(.25, hex + 'ee'); rg.addColorStop(.75, hex + 'b8'); rg.addColorStop(1, hex + '70');
  g.fillStyle = rg; g.fill(cuerpo);
  g.save(); g.clip(cuerpo); // luz de borde (translúcido) y sombra suave abajo
  const rim = g.createRadialGradient(cx, top + 60, 34, cx, top + 60, 62); rim.addColorStop(0, 'rgba(255,255,255,0)'); rim.addColorStop(1, 'rgba(255,255,255,.45)');
  g.fillStyle = rim; g.fillRect(0, 0, W, H);
  const sb = g.createLinearGradient(0, top, 0, bot); sb.addColorStop(.55, 'rgba(40,10,80,0)'); sb.addColorStop(1, 'rgba(40,10,80,.28)'); g.fillStyle = sb; g.fillRect(0, 0, W, H);
  g.restore();
  g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.ellipse(cx - 19, top + 30, 7, 14, -.5, 0, TAU); g.fill(); // reflejo
  g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.arc(cx - 8, top + 15, 3, 0, TAU); g.fill();
  g.fillStyle = hex; g.beginPath(); g.moveTo(cx, bot - 2); g.lineTo(cx - 6, bot + 8); g.lineTo(cx + 6, bot + 8); g.closePath(); g.fill(); // nudo
  return c;
}

export function makeGlobos(cv, { reducido = false } = {}) {
  const g = cv.getContext('2d'), sprites = new Map(), globos = [];
  let on = false, lado = Math.random() < .5, siembra = false, jugando = false, raf = 0, last = 0, prox = 0, W = 0, H = 0, dpr = 1;
  const spr = (hex, b) => { const k = hex + b; if (!sprites.has(k)) sprites.set(k, sprite(hex, b)); return sprites.get(k); };
  const mide = () => { dpr = Math.min(2, devicePixelRatio || 1); const r = cv.getBoundingClientRect(); W = r.width; H = r.height; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); };
  const nuevo = (y) => {
    const z = Math.random(), s = (.24 + z * .3) * Math.min(1, W / 400); // z: 0 lejos → 1 cerca
    // salen por los costados, sin tapar la carta
    lado = !lado; // alterna izquierda y derecha
    globos.push({ x: (lado ? rnd(.03, .2) : rnd(.8, .97)) * W, y: y ?? H + 160 * s, z, s, v: (11 + z * 15) * (H / 870), f: rnd(0, TAU), w: rnd(.35, .7), am: rnd(4, 9), col: COLORES[(Math.random() * COLORES.length) | 0], b: z < .35 });
    globos.sort((a, b) => b.z - a.z); // se dibujan de atrás hacia adelante (el bucle va al revés)
  };
  function cuadro(now) {
    raf = requestAnimationFrame(cuadro);
    const dt = Math.min(.05, (now - (last || now)) / 1000), t = now / 1000; last = now;
    if (!W) mide(); // el tamaño lo actualiza un ResizeObserver (leerlo en cada cuadro forzaba un layout)
    if (!W) return;
    if (siembra) { siembra = false; globos.length = 0; for (let k = 0; k < 3; k++) nuevo(rnd(.2, 1.05) * H); prox = 2; } // al abrir ya hay globos a media subida
    if ((prox -= dt) <= 0 && globos.length < 5) { nuevo(); prox = rnd(3.5, 6.5); }
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
    for (let i = globos.length - 1; i >= 0; i--) {
      const o = globos[i]; o.y -= o.v * dt;
      const sw = Math.sin(t * o.w + o.f), x = o.x + sw * o.am, sp = spr(o.col, o.b), w = sp.width * o.s, h = sp.height * o.s;
      if (o.y < -h - 140 * o.s) { globos.splice(i, 1); continue; }
      const a = (.62 + o.z * .38) * Math.min(1, (H + 100 - o.y) / 220) * Math.min(1, (o.y + h) / 160 + .15);
      g.globalAlpha = a;
      // hilo: cuelga del nudo y ondula con retraso
      const nx = x, ny = o.y + h * .45, L = 120 * o.s;
      g.strokeStyle = 'rgba(240,230,255,.55)'; g.lineWidth = Math.max(.6, 1.1 * o.s);
      g.beginPath(); g.moveTo(nx, ny);
      g.bezierCurveTo(nx - sw * 10 * o.s, ny + L * .35, nx + Math.sin(t * o.w * 1.3 + o.f + 1) * 14 * o.s, ny + L * .7, nx - sw * 6 * o.s, ny + L); g.stroke();
      g.save(); g.translate(x, o.y); g.rotate(sw * .04); g.drawImage(sp, -w / 2, -h / 2 - h * .05, w, h); g.restore();
    }
    g.globalAlpha = 1;
  }
  new ResizeObserver(() => { if (on) mide(); }).observe(cv);
  const arranca = () => { if (raf || !on || !jugando) return; last = 0; raf = requestAnimationFrame(cuadro); };
  const para = () => { cancelAnimationFrame(raf); raf = 0; };
  return {
    // on: hoy es el cumpleaños y Cartas está abierta
    set(v) {
      v = !!v && !reducido; if (v === on) return; on = v; cv.hidden = !on;
      if (on) { W = 0; siembra = true; arranca(); }
      else { para(); g.clearRect(0, 0, cv.width, cv.height); }
    },
    play() { jugando = true; arranca(); },
    pause() { jugando = false; para(); },
  };
}
