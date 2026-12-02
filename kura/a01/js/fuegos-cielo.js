// Fuegos artificiales en el cielo de la L01 (modo cumpleaños), detrás de Alaira.
// Cada cohete sube desde abajo (detrás de las nubes) dejando una estela de chispas, estalla en muchas partículas
// que caen con gravedad, titilan y dejan su propia estela corta. El color sigue la luz del momento.
const PALETAS = {
  noche: [['255,214,150', '255,240,210'], ['214,180,255', '245,230,255'], ['170,210,255', '230,245,255'], ['255,170,215', '255,225,240']],
  amanecer: [['255,190,170', '255,235,220'], ['255,160,200', '255,225,240'], ['255,220,170', '255,245,225'], ['225,185,255', '245,230,255']],
  dia: [['255,250,235', '255,255,255'], ['200,225,255', '245,250,255'], ['255,230,190', '255,250,235']],
  atardecer: [['255,200,130', '255,240,200'], ['255,160,110', '255,225,190'], ['245,175,205', '255,230,240'], ['210,175,255', '240,225,255']],
};
const OPAC = { noche: 1, amanecer: .85, dia: .6, atardecer: .9 };

export function makeFuegosCielo(canvas) {
  const g = canvas.getContext('2d');
  let W = 1, H = 1, q = 1, parts = [], cohetes = [], prox = 400, luz = 'noche';
  function fit() {
    const r = canvas.getBoundingClientRect(); if (!r.width) return;
    q = Math.min(1.5, devicePixelRatio || 1);
    const w = Math.round(r.width * q), h = Math.round(r.height * q);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = W = w; canvas.height = H = h; }
  }
  const pal = () => { const p = PALETAS[luz] || PALETAS.noche; return p[Math.floor(Math.random() * p.length)]; };
  function lanza() {
    const lado = Math.random() < .5 ? .07 + Math.random() * .27 : .66 + Math.random() * .27;
    const x = lado * W, y1 = (.06 + Math.random() * .2) * H, y0 = H * (.42 + Math.random() * .08);
    cohetes.push({ x, y: y0, x0: x, y0, y1, vx: (Math.random() - .5) * 10 * q, t: 0, dur: 1100 + Math.random() * 500, c: pal() });
  }
  function chispa(x, y, vx, vy, c, max, r, traza) {
    parts.push({ x, y, px: x, py: y, vx, vy, life: 0, max, c, r, tw: Math.random() * 6.3, traza });
  }
  function estalla(r) {
    const n = 70 + Math.floor(Math.random() * 50), v = (95 + Math.random() * 45) * q, tipo = Math.random();
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + Math.random() * .15;
      const s = tipo < .35 ? v * (.92 + Math.random() * .1) : v * Math.sqrt(Math.random()); // anillo o peonía
      chispa(r.x, r.y, Math.cos(a) * s, Math.sin(a) * s, Math.random() < .25 ? r.c[1] : r.c[0], 1400 + Math.random() * 900, (.8 + Math.random() * .8) * q, true);
    }
    for (let i = 0; i < 14; i++) { const a = Math.random() * 6.3, s = Math.random() * 18 * q; chispa(r.x, r.y, Math.cos(a) * s, Math.sin(a) * s, r.c[1], 300 + Math.random() * 200, .9 * q, false); } // destello del centro
  }
  function step(dt) {
    const t = Math.min(dt, 60) / 1000;
    prox -= dt; if (prox <= 0) { lanza(); if (Math.random() < .3) setTimeout(lanza, 250); prox = 1500 + Math.random() * 2200; }
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H);
    g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
    const k = OPAC[luz] ?? 1;
    cohetes = cohetes.filter((r) => {
      r.t += dt; const u = Math.min(1, r.t / r.dur), e = 1 - (1 - u) ** 2.2;
      const ox = r.x, oy = r.y; r.y = r.y0 + (r.y1 - r.y0) * e; r.x += r.vx * t * (1 - u);
      // estela que deja el cohete al subir
      if (Math.random() < .9) chispa(r.x + (Math.random() - .5) * q, r.y, (Math.random() - .5) * 6 * q, 8 * q + Math.random() * 10 * q, r.c[1], 380 + Math.random() * 380, (.5 + Math.random() * .5) * q, false);
      g.globalAlpha = .9 * k; g.strokeStyle = `rgba(${r.c[1]},1)`; g.lineWidth = 1.4 * q;
      g.beginPath(); g.moveTo(ox, oy + 6 * q); g.lineTo(r.x, r.y); g.stroke();
      g.fillStyle = 'rgba(255,250,235,1)'; g.beginPath(); g.arc(r.x, r.y, 1.6 * q, 0, 7); g.fill();
      if (u >= 1) { estalla(r); return false; } return true;
    });
    parts = parts.filter((p) => {
      p.life += dt; if (p.life >= p.max) return false;
      const u = p.life / p.max;
      p.px = p.x; p.py = p.y;
      p.vx *= 1 - 1.05 * t; p.vy = p.vy * (1 - 1.05 * t) + 16 * q * t;
      p.x += p.vx * t; p.y += p.vy * t;
      const tit = u > .55 ? .55 + .45 * Math.sin(p.life / 45 + p.tw) : 1; // titilan al apagarse
      const a = (u < .05 ? u / .05 : (1 - u) ** 1.4) * k * tit;
      if (p.traza) { g.globalAlpha = a * .55; g.strokeStyle = `rgba(${p.c},1)`; g.lineWidth = p.r * 1.3; g.beginPath(); g.moveTo(p.px - p.vx * t * 3, p.py - p.vy * t * 3); g.lineTo(p.x, p.y); g.stroke(); }
      g.globalAlpha = a * .35 * Math.min(1, u * 10); g.fillStyle = `rgba(${p.c},1)`; g.beginPath(); g.arc(p.x, p.y, p.r * 3, 0, 7); g.fill();
      g.globalAlpha = a; g.beginPath(); g.arc(p.x, p.y, p.r, 0, 7); g.fill();
      return true;
    });
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  }
  return { fit, step, setLuz(m) { luz = m; }, clear() { parts = []; cohetes = []; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); } };
}
