// Fuegos artificiales pequeños y lejanos en el cielo de la L01 (modo cumpleaños), detrás de Alaira y los castillos.
// Pocos a la vez, con el color tomado de la luz del momento (noche, amanecer, día, hora dorada) para que parezcan
// parte del cielo y no algo pegado encima. Partículas en un lienzo con mezcla «lighter» y algo de transparencia.
const PALETAS = {
  noche: ['255,214,150', '214,180,255', '170,210,255', '255,190,225'],
  amanecer: ['255,200,180', '255,176,200', '255,226,190', '230,190,255'],
  dia: ['255,250,235', '210,230,255', '255,236,200', '235,225,255'],
  atardecer: ['255,206,140', '255,170,120', '255,226,170', '250,180,200'],
};
const OPAC = { noche: 1, amanecer: .8, dia: .55, atardecer: .85 };

export function makeFuegosCielo(canvas) {
  const g = canvas.getContext('2d');
  let W = 1, H = 1, q = 1, parts = [], cohetes = [], prox = 600, luz = 'noche';
  function fit() {
    const r = canvas.getBoundingClientRect(); if (!r.width) return;
    q = Math.min(1.5, devicePixelRatio || 1);
    const w = Math.round(r.width * q), h = Math.round(r.height * q);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = W = w; canvas.height = H = h; }
  }
  function lanza() {
    // zona del cielo: a los lados de Alaira, arriba del horizonte de castillos
    const lado = Math.random() < .5 ? .08 + Math.random() * .26 : .66 + Math.random() * .26;
    const x = lado * W, y = (.07 + Math.random() * .2) * H;
    cohetes.push({ x, y0: y + H * .12, y, t: 0, dur: 700 + Math.random() * 400 });
  }
  function estalla(x, y) {
    const pal = PALETAS[luz] || PALETAS.noche, c = pal[Math.floor(Math.random() * pal.length)];
    const n = 26 + Math.floor(Math.random() * 18), v = (28 + Math.random() * 22) * q;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + Math.random() * .2, s = v * (.75 + Math.random() * .35);
      parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 0, max: 1300 + Math.random() * 700, c, r: (.9 + Math.random() * .7) * q });
    }
  }
  function step(dt) {
    const t = Math.min(dt, 80) / 1000;
    prox -= dt; if (prox <= 0) { lanza(); prox = 1600 + Math.random() * 2600; }
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H);
    g.globalCompositeOperation = 'lighter';
    const k = OPAC[luz] ?? 1;
    cohetes = cohetes.filter((r) => {
      r.t += dt; const u = Math.min(1, r.t / r.dur), y = r.y0 + (r.y - r.y0) * (1 - (1 - u) ** 2);
      g.globalAlpha = .55 * k * (1 - u * .4); g.fillStyle = 'rgba(255,235,200,1)'; g.beginPath(); g.arc(r.x, y, 1.1 * q, 0, 7); g.fill();
      if (u >= 1) { estalla(r.x, y); return false; } return true;
    });
    parts = parts.filter((p) => {
      p.life += dt; if (p.life >= p.max) return false;
      const u = p.life / p.max;
      p.vx *= 1 - 1.4 * t; p.vy = p.vy * (1 - 1.4 * t) + 9 * q * t; p.x += p.vx * t; p.y += p.vy * t;
      const a = (u < .08 ? u / .08 : (1 - u) ** 1.6) * k;
      g.globalAlpha = a * .5; g.fillStyle = `rgba(${p.c},1)`; g.beginPath(); g.arc(p.x, p.y, p.r * 2.6, 0, 7); g.fill();
      g.globalAlpha = a; g.beginPath(); g.arc(p.x, p.y, p.r, 0, 7); g.fill();
      return true;
    });
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  }
  return { fit, step, setLuz(m) { luz = m; }, clear() { parts = []; cohetes = []; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); } };
}
