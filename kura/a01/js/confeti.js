// Confeti de cumpleaños (L01): pocos papelitos que caen despacio del cielo, girando y meciéndose,
// con el mismo ritmo tranquilo que los pétalos de glicina de la A11. Sutil: no tapa a Alaira ni el HUD.
function sprite(w, h, paint) { const s = document.createElement('canvas'); s.width = w; s.height = h; paint(s.getContext('2d'), w, h); return s; }
const COLORES = ['255,214,128', '246,196,104', '214,176,250', '190,150,240', '255,182,214', '150,226,220', '255,240,214'];
const papel = (c) => sprite(20, 12, (x, w, h) => {
  const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, `rgba(${c},1)`); g.addColorStop(1, `rgba(${c},.7)`);
  x.fillStyle = g; x.beginPath(); x.roundRect(1, 1, w - 2, h - 2, 2); x.fill();
  x.fillStyle = 'rgba(255,255,255,.35)'; x.fillRect(3, 2, w - 8, 2);
});
const listón = (c) => sprite(26, 10, (x, w, h) => {
  x.strokeStyle = `rgba(${c},.95)`; x.lineWidth = 2.6; x.lineCap = 'round';
  x.beginPath(); x.moveTo(2, h / 2); x.bezierCurveTo(w * .3, 0, w * .6, h, w - 2, h / 2); x.stroke();
});

export function makeConfeti(canvas, { n = 20 } = {}) {
  const g = canvas.getContext('2d'), sprites = [...COLORES.map(papel), ...COLORES.slice(0, 4).map(listón)];
  let W = 1, H = 1, q = 1, list = [];
  const fresh = (top) => ({ x: Math.random() * W, y: top ? -20 * q - Math.random() * H * .35 : Math.random() * H, s: (7 + Math.random() * 6) * q,
    vy: (16 + Math.random() * 16) * q, sway: (10 + Math.random() * 18) * q, f: .2 + Math.random() * .3, ph: Math.random() * 6.3,
    r: Math.random() * 6.3, vr: (Math.random() - .5) * 2.2, flip: 1.5 + Math.random() * 2.5, a: .55 + Math.random() * .35,
    c: sprites[Math.floor(Math.random() * sprites.length)] });
  function fit() {
    const r = canvas.getBoundingClientRect(); if (!r.width) return;
    q = Math.min(1.5, devicePixelRatio || 1);
    const w = Math.round(r.width * q), h = Math.round(r.height * q);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = W = w; canvas.height = H = h; list = Array.from({ length: n }, () => fresh(false)); }
  }
  function step(dt, now) {
    const t = Math.min(dt, 80) / 1000;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H);
    for (let i = 0; i < list.length; i++) {
      const p = list[i];
      p.y += p.vy * t; p.r += p.vr * t;
      if (p.y > H + 30 * q) { list[i] = fresh(true); continue; }
      const x = p.x + Math.sin(now / 1000 * p.f * 6.283 + p.ph) * p.sway, fl = Math.cos(now / 1000 * p.flip + p.ph); // el papel da vueltas (se ve de canto)
      g.globalAlpha = p.a * (.6 + .4 * Math.abs(fl));
      const c = Math.cos(p.r), s = Math.sin(p.r);
      g.setTransform(c, s, -s * fl, c * fl, x, p.y);
      g.drawImage(p.c, -p.s / 2, -p.s * .3, p.s, p.s * .6);
    }
    g.globalAlpha = 1;
  }
  return { fit, step, clear() { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); } };
}
