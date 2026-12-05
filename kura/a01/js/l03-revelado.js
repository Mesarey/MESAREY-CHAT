// L03 · Revelado de la carta (three.js), con aire de videojuego.
// 1) La carta sale de su lugar y sube al centro girando cada vez más rápido; un remolino de polvo de estrellas
//    la envuelve y se cierra sobre ella.  2) Destello: luz blanca, onda expansiva doble, estallido de chispas y
//    un temblor de cámara; en ese instante la carta se voltea y muestra su cara.  3) Frena con suavidad de frente,
//    con rayos de luz girando detrás, un halo que respira y motas que suben; se inclina hacia el dedo.
//    4) La información entra por partes (tipo, número, nombre letra por letra, palabras clave, texto, afirmación, botones).
// La cara de la carta se dibuja con código (marco dorado, número romano, sello central con el símbolo astral
// y el del elemento, y el nombre), así sirve para los 22 arcanos sin ilustraciones.
import * as THREE from 'three';

const TAU = Math.PI * 2;
const cl = (x) => Math.max(0, Math.min(1, x));
const eInC = (x) => x * x * x, eOutC = (x) => 1 - Math.pow(1 - x, 3), eIO = (x) => (x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const eOutBack = (x, s = 1.5) => 1 + (s + 1) * Math.pow(x - 1, 3) + s * Math.pow(x - 1, 2);
const lerp = (a, b, k) => a + (b - a) * k;

// ---------- texturas dibujadas en lienzos ----------
const lienzo = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const textura = (c) => { const t = new THREE.CanvasTexture(c); t.anisotropy = 8; return t; };
function rrect(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function texHalo() {
  const c = lienzo(256, 256), g = c.getContext('2d'), r = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.18, 'rgba(240,225,255,.8)'); r.addColorStop(.45, 'rgba(160,120,255,.32)'); r.addColorStop(1, 'rgba(90,50,200,0)');
  g.fillStyle = r; g.fillRect(0, 0, 256, 256); return textura(c);
}
function texRayos() {
  const S = 512, c = lienzo(S, S), g = c.getContext('2d'); g.translate(S / 2, S / 2);
  const r = g.createRadialGradient(0, 0, 0, 0, 0, S / 2); r.addColorStop(0, 'rgba(255,248,230,.9)'); r.addColorStop(.35, 'rgba(230,205,255,.35)'); r.addColorStop(1, 'rgba(160,120,255,0)');
  g.fillStyle = r;
  for (let i = 0; i < 30; i++) { const a = (i / 30) * TAU + Math.sin(i * 7.3) * .06, w = .02 + ((i * 37) % 5) * .012; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, S / 2, a - w, a + w); g.closePath(); g.fill(); }
  return textura(c);
}
function texAnillo() {
  const S = 512, c = lienzo(S, S), g = c.getContext('2d');
  g.shadowColor = 'rgba(200,170,255,1)'; g.shadowBlur = 28; g.strokeStyle = 'rgba(255,250,255,.95)'; g.lineWidth = 7;
  g.beginPath(); g.arc(S / 2, S / 2, S / 2 - 40, 0, TAU); g.stroke(); g.shadowBlur = 10; g.lineWidth = 2; g.stroke();
  return textura(c);
}
function texBorde() { // resplandor del contorno de la carta
  const c = lienzo(320, 440), g = c.getContext('2d'); g.filter = 'blur(14px)';
  g.strokeStyle = 'rgba(235,220,255,1)'; g.lineWidth = 16; rrect(g, 40, 40, 240, 360, 18); g.stroke();
  g.filter = 'blur(4px)'; g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 4; g.stroke();
  return textura(c);
}
// reverso teñido con el color del mes: los violetas y azules toman el color de la piedra
// y el oro se vuelve platino con un reflejo de ese mismo color (la carta del mes no lleva oro)
const cacheMes = new Map();
// fiesta (reverso de cumpleaños): solo el violeta del fondo y del pastel toma la piedra; perla, globos, confeti y llamas conservan su color
export function reversoMes(img, tema, W = 600, H = 900, fiesta = /cumple/.test(img.src)) {
  const clave = `${img.src}|${tema.hex}|${W}`; if (cacheMes.has(clave)) return cacheMes.get(clave);
  const R0 = fiesta ? 238 : 195, R1 = fiesta ? 312 : 330, BR = fiesta ? 14 : 25;
  const c = lienzo(W, H), g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0, W, H);
  const im = g.getImageData(0, 0, W, H), px = im.data, poco = tema.sat < .5, H0 = tema.hue / 360;
  for (let k = 0; k < px.length; k += 4) {
    const r = px[k] / 255, gg = px[k + 1] / 255, b = px[k + 2] / 255, mx = Math.max(r, gg, b), mn = Math.min(r, gg, b), d = mx - mn;
    if (d < .06) continue;
    let h = mx === r ? ((gg - b) / d + 6) % 6 : mx === gg ? (b - r) / d + 2 : (r - gg) / d + 4; h *= 60;
    const v = mx, sv = d / mx;
    if (!fiesta && h >= 12 && h <= 72) { // oro y cremas → platino con un reflejo de la piedra
      const ko = cl((h - 12) / 10) * cl((72 - h) / 10), ns = Math.min(.32, sv * .38) * (poco ? .4 : 1), nv = Math.min(1, v * 1.08 + .04);
      let nh = H0; const i = Math.floor(nh * 6), f = nh * 6 - i, p = nv * (1 - ns), q = nv * (1 - f * ns), t = nv * (1 - (1 - f) * ns);
      const [R, G, B] = [[nv, t, p], [q, nv, p], [p, nv, t], [p, q, nv], [t, p, nv], [nv, p, q]][i % 6];
      px[k] = lerp(px[k], R * 255, ko); px[k + 1] = lerp(px[k + 1], G * 255, ko); px[k + 2] = lerp(px[k + 2], B * 255, ko); continue;
    }
    if (h < R0 || h > R1) continue;
    const k2 = cl((h - R0) / BR) * cl((R1 - h) / BR); // borde suave del rango
    let nh = H0 + (h - 265) / 360 * .4, ns = poco ? sv * .12 : Math.min(1, sv * 1.05 * (tema.sat ?? 1)), nv = poco ? Math.min(1, v * 1.12) : v;
    nh = ((nh % 1) + 1) % 1; const i = Math.floor(nh * 6), f = nh * 6 - i, p = nv * (1 - ns), q = nv * (1 - f * ns), t = nv * (1 - (1 - f) * ns);
    const [R, G, B] = [[nv, t, p], [q, nv, p], [p, nv, t], [p, q, nv], [t, p, nv], [nv, p, q]][i % 6];
    px[k] = lerp(px[k], R * 255, k2); px[k + 1] = lerp(px[k + 1], G * 255, k2); px[k + 2] = lerp(px[k + 2], B * 255, k2);
  }
  g.putImageData(im, 0, 0); cacheMes.set(clave, c); return c;
}
// reverso con esquinas redondeadas (la imagen de la carta)
function texReverso(img, tema = null) {
  const W = 600, H = 900, c = lienzo(W, H), g = c.getContext('2d');
  rrect(g, 0, 0, W, H, 30); g.clip();
  if (img?.complete && img.naturalWidth) g.drawImage(tema ? reversoMes(img, tema, 450, 675) : img, 0, 0, W, H); else { g.fillStyle = '#2a1660'; g.fillRect(0, 0, W, H); }
  return textura(c);
}
// cara de la carta del mes: otro diseño, sin oro. Platino teñido con la piedra del mes, ventana en arco,
// fases de la luna arriba, una gema facetada (talla brillante) en el centro y la rueda de los 12 meses.
function texCaraMes(d) {
  const W = 600, H = 900, c = lienzo(W, H), g = c.getContext('2d');
  let s = (d.i + 1) * 7919; const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  rrect(g, 0, 0, W, H, 30); g.clip();
  const HU = d.tema.hue, SA = d.tema.sat ?? 1, hs = (l, sat = 65, a = 1, dh = 0) => `hsla(${HU + dh},${Math.round(sat * SA)}%,${l}%,${a})`;
  const plat = (y0, y1) => { const o = g.createLinearGradient(0, y0, 0, y1); o.addColorStop(0, '#ffffff'); o.addColorStop(.35, hs(88, 35)); o.addColorStop(.6, hs(62, 22)); o.addColorStop(.8, hs(82, 30)); o.addColorStop(1, '#ffffff'); return o; };
  const luz = (b = 14, a = .9) => { g.shadowColor = hs(72, 100, a); g.shadowBlur = b; };
  // fondo: degradado profundo de la piedra con facetas de cristal muy tenues
  const f = g.createLinearGradient(0, 0, W, H); f.addColorStop(0, hs(22, 70)); f.addColorStop(.5, hs(8, 75)); f.addColorStop(1, hs(16, 70, 1, -12)); g.fillStyle = f; g.fillRect(0, 0, W, H);
  const pts = Array.from({ length: 34 }, () => [rnd() * W, rnd() * H]);
  g.lineWidth = 1; for (let k = 0; k < pts.length; k++) for (let j = k + 1; j < pts.length; j++) {
    const [ax, ay] = pts[k], [bx, by] = pts[j], dd = Math.hypot(ax - bx, ay - by); if (dd > 150) continue;
    g.strokeStyle = hs(75, 60, .1 * (1 - dd / 150)); g.beginPath(); g.moveTo(ax, ay); g.lineTo(bx, by); g.stroke();
  }
  for (let k = 0; k < 4; k++) { const x = rnd() * W, y = rnd() * H, r = 120 + rnd() * 200, rg = g.createRadialGradient(x, y, 0, x, y, r); rg.addColorStop(0, hs(60, 100, .16, [0, 25, -25, 0][k])); rg.addColorStop(1, hs(60, 100, 0)); g.fillStyle = rg; g.fillRect(0, 0, W, H); }
  for (let k = 0; k < 110; k++) { g.fillStyle = `rgba(255,255,255,${.15 + rnd() * .6})`; g.beginPath(); g.arc(rnd() * W, rnd() * H, .4 + rnd() * 1.2, 0, TAU); g.fill(); }
  // ventana en arco (marco interior)
  const arco = (m, rTop) => { const x0 = m, x1 = W - m, y1 = H - m, yA = m + rTop; g.beginPath(); g.moveTo(x0, y1 - 18); g.lineTo(x0, yA); g.arc(W / 2, yA, W / 2 - m, Math.PI, 0); g.lineTo(x1, y1 - 18); g.quadraticCurveTo(x1, y1, x1 - 18, y1); g.lineTo(x0 + 18, y1); g.quadraticCurveTo(x0, y1, x0, y1 - 18); g.closePath(); };
  const vent = g.createRadialGradient(W / 2, 400, 0, W / 2, 400, 330); vent.addColorStop(0, hs(70, 100, .34)); vent.addColorStop(1, hs(40, 100, 0));
  arco(46, 254); g.fillStyle = vent; g.fill();
  luz(12); g.strokeStyle = plat(0, H); g.lineWidth = 2.5; arco(46, 254); g.stroke(); g.lineWidth = 1; arco(58, 242); g.stroke();
  // marco exterior biselado
  g.lineWidth = 5; rrect(g, 16, 16, W - 32, H - 32, 24); g.stroke(); g.lineWidth = 1.2; rrect(g, 28, 28, W - 56, H - 56, 16); g.stroke();
  for (const [x, y] of [[28, 28], [W - 28, 28], [28, H - 28], [W - 28, H - 28]]) { // esquinas: rombos facetados
    g.save(); g.translate(x, y); g.rotate(Math.PI / 4); g.fillStyle = plat(-10, 10); g.fillRect(-9, -9, 18, 18); g.fillStyle = hs(65, 90); g.fillRect(-4.5, -4.5, 9, 9); g.restore();
  }
  // fases de la luna en la cima del arco
  g.shadowBlur = 0; luz(10);
  for (let k = 0; k < 5; k++) {
    const a = Math.PI + (k + 1) / 6 * Math.PI, x = W / 2 + Math.cos(a) * 214, y = 300 + Math.sin(a) * 214, r = k === 2 ? 19 : 13, ph = (k - 2) / 2;
    g.fillStyle = hs(14, 50, .95); g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
    g.save(); g.beginPath(); g.arc(x, y, r, 0, TAU); g.clip(); g.fillStyle = plat(y - r, y + r);
    if (k === 2) g.fillRect(x - r, y - r, r * 2, r * 2); else { g.beginPath(); g.ellipse(x + ph * r * 1.25, y, r, r, 0, 0, TAU); g.fill(); }
    g.restore(); g.strokeStyle = plat(y - r, y + r); g.lineWidth = 1; g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke();
  }
  // número romano, en platino, bajo la luna llena
  g.textAlign = 'center'; g.textBaseline = 'middle'; luz(16); g.fillStyle = plat(118, 168); g.font = 'italic 500 56px "Playfair", Georgia, serif'; if (g.measureText(d.romano).width > 300) g.font = 'italic 500 40px "Playfair", Georgia, serif'; g.fillText(d.romano, W / 2, 150);
  // rueda de los 12 meses: el mes actual brilla
  g.save(); g.translate(W / 2, 430);
  g.strokeStyle = hs(85, 40, .55); g.lineWidth = 1.2; g.setLineDash([1, 6]); g.beginPath(); g.arc(0, 0, 186, 0, TAU); g.stroke(); g.setLineDash([]);
  for (let k = 0; k < 16; k++) { const a = k / 16 * TAU + Math.PI / 16, l = k % 2 ? 196 : 240, ra = g.createLinearGradient(0, 0, Math.cos(a) * l, Math.sin(a) * l); // haces de luz de la gema
    ra.addColorStop(0, hs(85, 90, .32)); ra.addColorStop(1, hs(85, 90, 0)); g.fillStyle = ra; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a - .05) * l, Math.sin(a - .05) * l); g.lineTo(Math.cos(a + .05) * l, Math.sin(a + .05) * l); g.closePath(); g.fill(); }
  for (let k = 0; k < 12; k++) { const a = k / 12 * TAU - Math.PI / 2, yo = k === d.mesI, x = Math.cos(a) * 186, y = Math.sin(a) * 186;
    if (yo) { luz(26, 1); g.fillStyle = '#fff'; g.beginPath(); for (let j = 0; j < 8; j++) { const b = j / 8 * TAU, r = j % 2 ? 4 : 15; g.lineTo(x + Math.cos(b) * r, y + Math.sin(b) * r); } g.fill(); }
    else { g.shadowBlur = 0; g.fillStyle = hs(85, 50, .9); g.beginPath(); g.arc(x, y, 3.4, 0, TAU); g.fill(); } }
  // gema facetada: talla brillante vista desde arriba
  const R = 150, r = 80, n = 8, ext = [], tab = [];
  for (let k = 0; k < n; k++) { const a = k / n * TAU - Math.PI / 2 + Math.PI / n; ext.push([Math.cos(a) * R, Math.sin(a) * R]); tab.push([Math.cos(a) * r, Math.sin(a) * r]); }
  luz(40, .8); g.fillStyle = hs(40, 90); g.beginPath(); ext.forEach(([x, y]) => g.lineTo(x, y)); g.closePath(); g.fill(); g.shadowBlur = 0;
  for (let k = 0; k < n; k++) { // facetas de la corona: claras y oscuras alternadas, como luz quebrada
    const e0 = ext[k], e1 = ext[(k + 1) % n], t0 = tab[k], t1 = tab[(k + 1) % n], m = [(e0[0] + e1[0]) / 2 * 1.0, (e0[1] + e1[1]) / 2 * 1.0];
    const tri = (A, B, C, l, a) => { g.fillStyle = hs(l, 90, a); g.beginPath(); g.moveTo(...A); g.lineTo(...B); g.lineTo(...C); g.closePath(); g.fill(); };
    tri(t0, t1, m, 30 + (k % 2) * 22 + (k < 3 ? 18 : 0), .95); tri(e0, t0, m, 55 + (k % 3) * 12, .9); tri(e1, t1, m, 22 + (k % 2) * 14, .95);
  }
  const mesa = g.createLinearGradient(-r, -r, r, r); mesa.addColorStop(0, hs(88, 80)); mesa.addColorStop(.5, hs(55, 90)); mesa.addColorStop(1, hs(35, 90));
  g.fillStyle = mesa; g.beginPath(); tab.forEach(([x, y]) => g.lineTo(x, y)); g.closePath(); g.fill();
  g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 1.2; g.beginPath(); ext.forEach(([x, y]) => g.lineTo(x, y)); g.closePath(); g.stroke();
  g.beginPath(); tab.forEach(([x, y]) => g.lineTo(x, y)); g.closePath(); g.stroke();
  g.lineWidth = .8; g.strokeStyle = 'rgba(255,255,255,.3)'; for (let k = 0; k < n; k++) { g.beginPath(); g.moveTo(...ext[k]); g.lineTo(...tab[k]); g.stroke(); }
  const bri = g.createRadialGradient(-34, -40, 0, -34, -40, 60); bri.addColorStop(0, 'rgba(255,255,255,.7)'); bri.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = bri; g.beginPath(); g.arc(-34, -40, 60, 0, TAU); g.fill();
  // símbolo astral grabado sobre la gema
  luz(18, 1); g.fillStyle = '#fff'; g.font = '500 92px "Cormorant", "Segoe UI Symbol", serif'; g.fillText(`${d.sim}︎`, 0, 4);
  g.restore();
  if (d.elem) { g.save(); g.translate(W / 2 - 24, 642); g.scale(2, 2); luz(10); g.strokeStyle = plat(0, 24); g.lineWidth = 1.3; g.stroke(new Path2D(d.elem)); g.restore(); }
  // placa del nombre: cinta con puntas
  const px0 = 64, px1 = W - 64, py0 = 734, py1 = 826, pm = (py0 + py1) / 2;
  g.shadowBlur = 0; g.fillStyle = hs(10, 70, .85); g.beginPath(); g.moveTo(px0, pm); g.lineTo(px0 + 26, py0); g.lineTo(px1 - 26, py0); g.lineTo(px1, pm); g.lineTo(px1 - 26, py1); g.lineTo(px0 + 26, py1); g.closePath(); g.fill();
  luz(10); g.strokeStyle = plat(py0, py1); g.lineWidth = 2; g.stroke();
  const nom = d.nombre.toUpperCase(); let fs = 44; g.font = `600 ${fs}px "Cormorant", Georgia, serif`; if ('letterSpacing' in g) g.letterSpacing = '6px';
  while (g.measureText(nom).width > W - 200 && fs > 24) { fs -= 2; g.font = `600 ${fs}px "Cormorant", Georgia, serif`; }
  luz(14, 1); g.fillStyle = plat(py0 + 16, py1 - 16); g.fillText(nom, W / 2, pm + 2);
  return textura(c);
}
// cara de la carta: marco dorado, número romano, sello con el símbolo astral y el elemento, y el nombre
function texCara(d) {
  if (d.tema) return texCaraMes(d);
  const W = 600, H = 900, c = lienzo(W, H), g = c.getContext('2d');
  let s = (d.i + 1) * 9301; const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280); // misma cara cada vez
  rrect(g, 0, 0, W, H, 30); g.clip();
  // tono de la carta: violeta en la del día; en la del mes, el color de la piedra del mes
  const HU = d.tema?.hue ?? 255, SA = d.tema?.sat ?? 1, hs = (l, sat = 65, a = 1, dh = 0) => `hsla(${HU + dh},${Math.round(sat * SA)}%,${l}%,${a})`;
  const fondo = g.createLinearGradient(0, 0, 0, H); fondo.addColorStop(0, hs(25, 63)); fondo.addColorStop(.5, hs(12, 69)); fondo.addColorStop(1, hs(19, 65));
  g.fillStyle = fondo; g.fillRect(0, 0, W, H);
  for (let k = 0; k < 26; k++) { // nebulosa
    const x = rnd() * W, y = rnd() * H, r = 60 + rnd() * 180, dh = [0, -35, 30][k % 3], rg = g.createRadialGradient(x, y, 0, x, y, r);
    rg.addColorStop(0, hs(64, 100, .17, dh)); rg.addColorStop(1, hs(64, 100, 0, dh)); g.fillStyle = rg; g.fillRect(0, 0, W, H);
  }
  const cen = g.createRadialGradient(W / 2, 410, 0, W / 2, 410, 300); cen.addColorStop(0, hs(84, 100, .5)); cen.addColorStop(1, hs(66, 100, 0)); g.fillStyle = cen; g.fillRect(0, 0, W, H);
  for (let k = 0; k < 140; k++) { g.fillStyle = `rgba(255,255,255,${.2 + rnd() * .7})`; g.beginPath(); g.arc(rnd() * W, rnd() * H, .5 + rnd() * 1.4, 0, TAU); g.fill(); }
  const oro = (y0, y1) => { const o = g.createLinearGradient(0, y0, 0, y1); o.addColorStop(0, '#fff4d6'); o.addColorStop(.45, '#f0c46e'); o.addColorStop(.7, '#b98a3e'); o.addColorStop(1, '#ffe7a8'); return o; };
  const brilla = (b = 14, col = 'rgba(255,200,120,.85)') => { g.shadowColor = col; g.shadowBlur = b; };
  g.save(); g.translate(W / 2, 410); brilla(18); // rayos finos desde el sello
  g.strokeStyle = 'rgba(255,226,170,.35)'; g.lineWidth = 1.2;
  for (let k = 0; k < 48; k++) { const a = (k / 48) * TAU, r0 = 170, r1 = k % 2 ? 230 : 280; g.beginPath(); g.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); g.lineTo(Math.cos(a) * r1, Math.sin(a) * r1); g.stroke(); }
  if (d.tema) { const sg = g.createLinearGradient(0, -170, 0, 170); sg.addColorStop(0, '#fff'); sg.addColorStop(.5, hs(80, 100)); sg.addColorStop(1, '#fff'); g.strokeStyle = sg; g.shadowColor = hs(70, 100, .95); } else g.strokeStyle = oro(-170, 170);
  g.lineWidth = 3; g.beginPath(); g.arc(0, 0, 160, 0, TAU); g.stroke();
  g.lineWidth = 1.4; g.beginPath(); g.arc(0, 0, 142, 0, TAU); g.stroke(); g.setLineDash([2, 7]); g.beginPath(); g.arc(0, 0, 122, 0, TAU); g.stroke(); g.setLineDash([]);
  g.lineWidth = 2; g.beginPath(); // estrella de 8 puntas
  for (let k = 0; k < 16; k++) { const a = (k / 16) * TAU - Math.PI / 2, r = k % 2 ? 58 : (k % 4 ? 110 : 150); g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.stroke();
  const ce = g.createRadialGradient(0, 0, 0, 0, 0, 80); ce.addColorStop(0, 'rgba(255,255,255,.35)'); ce.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = ce; g.beginPath(); g.arc(0, 0, 80, 0, TAU); g.fill();
  brilla(22, 'rgba(255,255,255,.95)'); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = '500 96px "Cormorant", "Segoe UI Symbol", serif'; g.fillText(`${d.sim}︎`, 0, 4);
  if (d.elem) { g.save(); g.translate(-24, 176); g.scale(2, 2); brilla(10); g.strokeStyle = oro(0, 24); g.lineWidth = 1.3; g.stroke(new Path2D(d.elem)); g.restore(); }
  g.restore();
  // marco
  g.shadowBlur = 0; brilla(10); g.strokeStyle = oro(0, H); g.lineWidth = 5; rrect(g, 18, 18, W - 36, H - 36, 22); g.stroke();
  g.lineWidth = 1.5; rrect(g, 32, 32, W - 64, H - 64, 14); g.stroke();
  for (const [x, y, sx, sy] of [[32, 32, 1, 1], [W - 32, 32, -1, 1], [32, H - 32, 1, -1], [W - 32, H - 32, -1, -1]]) { // esquinas
    g.save(); g.translate(x, y); g.scale(sx, sy); g.lineWidth = 2;
    g.beginPath(); g.moveTo(0, 70); g.quadraticCurveTo(6, 6, 70, 0); g.stroke();
    g.beginPath(); g.moveTo(14, 44); g.quadraticCurveTo(18, 18, 44, 14); g.stroke();
    g.fillStyle = '#ffe9b5'; g.beginPath(); g.moveTo(20, 8); g.lineTo(24, 20); g.lineTo(20, 32); g.lineTo(16, 20); g.closePath(); g.fill(); g.restore();
  }
  // número romano
  g.textAlign = 'center'; g.textBaseline = 'middle'; brilla(14); g.fillStyle = oro(70, 130);
  g.font = 'italic 500 66px "Playfair", Georgia, serif'; if (g.measureText(d.romano).width > 300) g.font = 'italic 500 46px "Playfair", Georgia, serif'; g.fillText(d.romano, W / 2, 104);
  g.lineWidth = 1.5; g.strokeStyle = oro(0, H);
  for (const sx of [-1, 1]) { g.beginPath(); g.moveTo(W / 2 + sx * 70, 106); g.lineTo(W / 2 + sx * 170, 106); g.stroke(); g.fillStyle = '#ffe9b5'; g.beginPath(); g.arc(W / 2 + sx * 176, 106, 3.5, 0, TAU); g.fill(); }
  // placa del nombre
  g.fillStyle = 'rgba(16,8,44,.72)'; rrect(g, 70, 738, W - 140, 94, 16); g.fill(); g.lineWidth = 2; g.strokeStyle = oro(738, 832); g.stroke();
  const nom = d.nombre.toUpperCase(); let fs = 46; g.font = `600 ${fs}px "Cormorant", Georgia, serif`;
  if ('letterSpacing' in g) g.letterSpacing = '5px';
  while (g.measureText(nom).width > W - 190 && fs > 24) { fs -= 2; g.font = `600 ${fs}px "Cormorant", Georgia, serif`; }
  brilla(12, 'rgba(255,210,140,.9)'); g.fillStyle = oro(760, 810); g.fillText(nom, W / 2, 788);
  return textura(c);
}

// carta: textura + destello que la recorre + luz extra (para el flash del volteo)
const VS = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }';
const FS_CARTA = `uniform sampler2D map; uniform float uS, uG; varying vec2 vUv;
void main(){ vec4 c = texture2D(map, vUv); vec2 e = min(vUv, 1. - vUv) / (fwidth(vUv) * 1.5); c.a *= clamp(min(e.x, e.y), 0., 1.); if (c.a < .02) discard;
  float b = smoothstep(.13, 0., abs(vUv.x * .8 + vUv.y * .6 - uS)); c.rgb += b * vec3(1., .94, .86) * .6 + uG; gl_FragColor = c; }`;
// Partículas soñadas: tres tipos en un mismo sistema.
//  0 · polvo de luz: núcleo fino y halo suave.   1 · destello: estrella de 4 rayos que gira y titila.
//  2 · bokeh: disco grande y difuso con un aro más claro (como luz fuera de foco).
// Profundidad de campo: lo que está lejos del plano de la carta se ve más grande, difuso y tenue.
// El color se mezcla con un tornasol pastel que cambia despacio con el tiempo.
const VS_P = `attribute float aSize, aAlpha, aType, aSeed; attribute vec3 aColor; uniform float uPx, uTime;
varying vec3 vC; varying float vA, vT, vS, vDof;
void main(){ if (aAlpha < .004) { gl_PointSize = 0.; gl_Position = vec4(2., 2., 2., 1.); return; } // apagada: no se dibuja
  vec4 mv = modelViewMatrix * vec4(position, 1.);
  float dof = clamp(abs(-mv.z - 10.) / 3.5, 0., 1.);
  float k = aType > 1.5 ? 1. + dof * .6 : (aType > .5 ? 2.4 : 1. + dof * 1.8);
  gl_PointSize = min(aSize * k * uPx / -mv.z, 96.); gl_Position = projectionMatrix * mv;
  vC = aColor; vA = aAlpha * (1. - dof * .45); vT = aType; vS = aSeed; vDof = dof; }`;
const FS_P = `uniform float uTime; varying vec3 vC; varying float vA, vT, vS, vDof;
void main(){ vec2 p = gl_PointCoord - .5; float d = length(p), a, core;
  vec3 iri = mix(.5 + .5 * cos(6.2832 * (vS + uTime * .06 + vec3(0., .33, .67))), vec3(1.), .55);
  vec3 c = mix(vC, iri, .28);
  if (vT > 1.5) { // bokeh
    float disco = smoothstep(.5, .4 - vDof * .1, d), aro = smoothstep(.5, .45, d) - smoothstep(.45, .36, d);
    a = (disco * .07 + aro * .11) * (1. - vDof * .4); core = 0.;
  } else if (vT > .5) { // destello de 4 rayos
    float r = uTime * (.5 + vS) + vS * 6.28, cs = cos(r), sn = sin(r); vec2 q = mat2(cs, -sn, sn, cs) * p;
    float cruz = exp(-abs(q.x) * 46.) * exp(-abs(q.y) * 5.5) + exp(-abs(q.y) * 46.) * exp(-abs(q.x) * 5.5);
    vec2 g = mat2(.7071, -.7071, .7071, .7071) * q; float diag = (exp(-abs(g.x) * 60.) * exp(-abs(g.y) * 12.) + exp(-abs(g.y) * 60.) * exp(-abs(g.x) * 12.)) * .35;
    core = exp(-d * d * 260.); float tw = .55 + .45 * sin(uTime * (3. + vS * 4.) + vS * 40.);
    a = (core * 1.4 + (cruz + diag) * .9 + exp(-d * d * 30.) * .18) * tw;
  } else { // polvo de luz
    core = exp(-d * d * 90.); a = core + exp(-d * d * 16.) * .35 + exp(-d * d * 5.) * .06;
  }
  gl_FragColor = vec4(c * (1. + core * .8), a * vA); }`;
const CONFETI = [[1, 1, 1], [1, .84, .4], [1, .5, .76], [.5, .86, 1], [.78, .6, 1], [.6, 1, .76]]; // cumpleaños: confeti de colores
const COLORES = [[1, 1, 1], [1, .85, .55], [.8, .7, 1], [1, .72, .92], [1, .95, .8]];

export function makeRevelado(root, { reducido = false, sfx = null } = {}) {
  // ---------- capa DOM ----------
  const capa = document.createElement('div'); capa.className = 'l03-rev'; capa.hidden = true;
  capa.innerHTML = `<div class="l03-rev-velo"></div><canvas class="l03-rev-cv"></canvas><div class="l03-rev-flash"></div>
    <div class="l03-rev-cumple" aria-hidden="true"><p class="l03-rev-cumple-t"></p><p class="l03-rev-cumple-e"></p></div>
    <button type="button" class="l03-rev-x"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>
    <div class="l03-rev-info" role="dialog" aria-modal="true" aria-labelledby="l03-rev-nombre">
      <p class="l03-rev-tipo"></p><p class="l03-rev-num"></p><h3 class="l03-rev-nombre" id="l03-rev-nombre"></h3>
      <div class="l03-rev-chips"></div><p class="l03-rev-txt"></p><blockquote class="l03-rev-af"></blockquote>
      <div class="l03-acciones l03-rev-acc"><button type="button" class="l03-vidrio l03-rev-g"></button><button type="button" class="pri l03-vidrio l03-rev-ver"></button></div>
    </div>`;
  root.append(capa);
  const q = (s) => capa.querySelector(s), cv = q('.l03-rev-cv'), info = q('.l03-rev-info');

  // ---------- escena ----------
  // rendimiento: densidad máx. 1.5× y sin MSAA (el borde de la carta se suaviza en su shader)
  const DPR_MAX = Math.min(1.5, devicePixelRatio || 1);
  const renderer = new THREE.WebGLRenderer({ canvas: cv, alpha: true, antialias: DPR_MAX < 1.2, powerPreference: 'high-performance' });
  renderer.setClearColor(0x000000, 0);
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, .1, 100); cam.position.z = 10;
  const VH = 2 * 10 * Math.tan(THREE.MathUtils.degToRad(15)); // alto visible en z = 0
  const aditivo = (map, op = 1) => new THREE.MeshBasicMaterial({ map, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  const plano = (w, h, mat, z = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.z = z; return m; };
  const tHalo = texHalo();
  const rayos = plano(1, 1, aditivo(texRayos(), 0), -1.2), halo = plano(1, 1, aditivo(tHalo, 0), -.8);
  const tAnillo = texAnillo(), onda1 = plano(1, 1, aditivo(tAnillo, 0), -.3), onda2 = plano(1, 1, aditivo(tAnillo, 0), -.35);
  scene.add(rayos, halo, onda1, onda2);
  const carta = new THREE.Group(); scene.add(carta);
  const imgs = new Map(), imagen = (src) => { let i = imgs.get(src); if (!i) { i = new Image(); i.src = src; imgs.set(src, i); } return i; };
  imagen('assets/l03/reverso.webp');
  const matCarta = (map) => new THREE.ShaderMaterial({ uniforms: { map: { value: map }, uS: { value: -2 }, uG: { value: 0 } }, vertexShader: VS, fragmentShader: FS_CARTA, transparent: true });
  const reverso = plano(1, 1.5, matCarta(null), .004), cara = plano(1, 1.5, matCarta(null), -.004); cara.rotation.y = Math.PI;
  const borde = plano(1.333, 1.833, aditivo(texBorde(), 0), 0);
  carta.add(borde, reverso, cara);

  // partículas: remolino → estallido → motas que flotan
  const N = 760, pos = new Float32Array(N * 3), vel = new Float32Array(N * 3), col = new Float32Array(N * 3), tam = new Float32Array(N), alf = new Float32Array(N);
  const vida = new Float32Array(N), est = new Uint8Array(N), r0 = new Float32Array(N), th = new Float32Array(N), z0 = new Float32Array(N), fase = new Float32Array(N);
  const geo = new THREE.BufferGeometry();
  const at = (a, n) => { const b = new THREE.BufferAttribute(a, n); b.setUsage(THREE.DynamicDrawUsage); return b; };
  geo.setAttribute('position', at(pos, 3)); geo.setAttribute('aColor', at(col, 3)); geo.setAttribute('aSize', at(tam, 1)); geo.setAttribute('aAlpha', at(alf, 1));
  // tipo de cada partícula (fijo): 1 de cada 11 es destello, 1 de cada 6 es bokeh, el resto polvo de luz
  const tipo = new Float32Array(N), semilla = new Float32Array(N);
  for (let i = 0; i < N; i++) { tipo[i] = i % 11 === 0 ? 1 : i % 14 === 0 ? 2 : 0; semilla[i] = Math.random(); }
  geo.setAttribute('aType', new THREE.BufferAttribute(tipo, 1)); geo.setAttribute('aSeed', new THREE.BufferAttribute(semilla, 1));
  const tamDe = (i, f = 1) => f * (tipo[i] === 1 ? .16 + Math.random() * .14 : tipo[i] === 2 ? .1 + Math.random() * .16 : .025 + Math.random() * .06);
  // corriente suave (campo de flujo hecho con senos): las partículas ondulan en vez de ir en línea recta
  const flujo = (x, y, z, t, out) => {
    out[0] = Math.sin(y * 1.3 + t * .7) * Math.cos(z * 1.1 + t * .3) + Math.sin(y * 2.7 - t * .5) * .4;
    out[1] = Math.sin(z * 1.2 + t * .6) * Math.cos(x * 1.4 - t * .4) + Math.sin(x * 2.3 + t * .9) * .4;
    out[2] = Math.sin(x * 1.1 - t * .5) * Math.cos(y * 1.3 + t * .5) * .6;
  };
  const fl3 = [0, 0, 0];
  const matP = new THREE.ShaderMaterial({ uniforms: { uPx: { value: 1 }, uTime: { value: 0 } }, vertexShader: VS_P, fragmentShader: FS_P, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  const puntos = new THREE.Points(geo, matP); puntos.frustumCulled = false; scene.add(puntos);
  // lectura del mes: anillo de 12 orbes (uno por mes, cada uno en su color); el del mes actual va al centro de la carta
  const NO = 12, oPos = new Float32Array(NO * 3), oCol = new Float32Array(NO * 3), oTam = new Float32Array(NO), oAlf = new Float32Array(NO), oGeo = new THREE.BufferGeometry();
  oGeo.setAttribute('position', at(oPos, 3)); oGeo.setAttribute('aColor', at(oCol, 3)); oGeo.setAttribute('aSize', at(oTam, 1)); oGeo.setAttribute('aAlpha', at(oAlf, 1));
  oGeo.setAttribute('aType', new THREE.BufferAttribute(new Float32Array(NO).fill(1), 1)); oGeo.setAttribute('aSeed', new THREE.BufferAttribute(Float32Array.from({ length: NO }, (_, k) => k / NO), 1)); // los orbes de los meses son destellos
  const orbes = new THREE.Points(oGeo, matP); orbes.frustumCulled = false; orbes.renderOrder = 2; scene.add(orbes);

  // cumpleaños: confeti de papel en 3D (rectángulos y tiras) que gira, destella al voltearse y cae meciéndose
  const NC = 280, PAPEL = ['#ff7eb6', '#ffd65c', '#6ff0b0', '#6cc8ff', '#b48cff', '#ff9f6e', '#ffffff', '#ff5d8f', '#9dff6c'];
  const papel = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, transparent: true, depthWrite: false }), NC);
  papel.instanceMatrix.setUsage(THREE.DynamicDrawUsage); papel.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(NC * 3), 3); papel.instanceColor.setUsage(THREE.DynamicDrawUsage);
  papel.frustumCulled = false; papel.renderOrder = 3; papel.visible = false; scene.add(papel);
  const cp = new Float32Array(NC * 3), cvl = new Float32Array(NC * 3), cr = new Float32Array(NC * 3), cw = new Float32Array(NC * 3), cs = new Float32Array(NC * 2), cf = new Float32Array(NC), cOn = new Uint8Array(NC);
  const cBase = Array.from({ length: NC }, () => new THREE.Color()), mtx = new THREE.Matrix4(), qq = new THREE.Quaternion(), ee = new THREE.Euler(), vv = new THREE.Vector3(), ss = new THREE.Vector3(), cTmp = new THREE.Color();
  let confeti = false, fiestaT = 0, pops = 0, extra = [];
  const pieza = (i, x, y, z, vx, vy, vz) => {
    cp.set([x, y, z], i * 3); cvl.set([vx, vy, vz], i * 3); cr.set([Math.random() * TAU, Math.random() * TAU, Math.random() * TAU], i * 3);
    cw.set([(Math.random() - .5) * 14, (Math.random() - .5) * 14, (Math.random() - .5) * 6], i * 3); cf[i] = Math.random() * TAU; cOn[i] = 1;
    const tira = i % 7 === 0; cs.set(tira ? [.022, .17 + Math.random() * .08] : [.05 + Math.random() * .035, .028 + Math.random() * .02], i * 2);
    cBase[i].set(extra.length && i % 3 === 0 ? extra[i % extra.length] : PAPEL[i % PAPEL.length]);
  };
  const borde3 = () => [W / 2 * u, H / 2 * u];
  function cañones() { // dos cañones desde las esquinas de abajo, hacia el centro y arriba
    const [bx, by] = borde3();
    for (let i = 0; i < 190; i++) { const lado = i % 2 ? 1 : -1;
      pieza(i, lado * bx * (.92 + Math.random() * .1), -by * (.95 + Math.random() * .08), (Math.random() - .5) * 1.4,
        -lado * (1.2 + Math.random() * 2.6), 6.5 + Math.random() * 4.5, (Math.random() - .5) * 2.2); }
  }
  function popper(i0, n, x, y) { // estallido pequeño en el aire
    for (let i = i0; i < i0 + n; i++) { const a = Math.random() * TAU, v = 1.5 + Math.random() * 3; pieza(i, x, y, (Math.random() - .5), Math.cos(a) * v, Math.sin(a) * v + 1.2, (Math.random() - .5) * 1.5); }
  }
  function actualizaConfeti(t, dt) {
    if (!confeti) return;
    const [bx, by] = borde3(), te = t - fiestaT, arr = Math.exp(-2.1 * dt);
    if (pops === 0 && te > .45) { pops = 1; popper(190, 45, -bx * .55, by * .55); sfx?.('granted'); }
    if (pops === 1 && te > .8) { pops = 2; popper(235, 45, bx * .55, by * .5); }
    for (let i = 0; i < NC; i++) {
      const k = i * 3;
      if (!cOn[i]) { mtx.makeScale(0, 0, 0); papel.setMatrixAt(i, mtx); continue; }
      cvl[k] *= arr; cvl[k + 2] *= arr; cvl[k + 1] = Math.max(-.85, cvl[k + 1] * arr - 3 * dt); // cae despacio, como papel
      cf[i] += dt * 2.2;
      cp[k] += (cvl[k] + Math.sin(cf[i]) * .45) * dt; cp[k + 1] += cvl[k + 1] * dt; cp[k + 2] += cvl[k + 2] * dt;
      cr[k] += cw[k] * dt; cr[k + 1] += cw[k + 1] * dt; cr[k + 2] += cw[k + 2] * dt;
      if (cp[k + 1] < -by - .3) { // al salir por abajo vuelve a caer desde arriba un rato (lluvia), luego se apaga
        if (te < 6.5) pieza(i, (Math.random() - .5) * 2 * bx, by + .2 + Math.random() * .6, (Math.random() - .5) * 1.6, 0, -.3, 0); else { cOn[i] = 0; continue; }
      }
      ee.set(cr[k], cr[k + 1], cr[k + 2]); qq.setFromEuler(ee); vv.set(cp[k], cp[k + 1], cp[k + 2]); ss.set(cs[i * 2], cs[i * 2 + 1], 1);
      mtx.compose(vv, qq, ss); papel.setMatrixAt(i, mtx);
      const luzP = .4 + .6 * Math.abs(Math.cos(cr[k]) * Math.cos(cr[k + 1])); // destella al quedar de frente
      cTmp.copy(cBase[i]).multiplyScalar(luzP); papel.setColorAt(i, cTmp);
    }
    papel.instanceMatrix.needsUpdate = true; papel.instanceColor.needsUpdate = true;
  }

  let mes = false, TF = 1.75, mesI = 0, tAct = 0; const cTema = new THREE.Color(1, 1, 1), cBlanco = new THREE.Color(1, 1, 1);
  let W = 1, H = 1, u = 1, t0 = 0, last = 0, activo = false, datos = null, ops = {}, revelada = false, infoOn = false, saltado = false;
  let p0 = new THREE.Vector3(), w0 = 1, p1 = new THREE.Vector3(), w1 = 1, tilt = [0, 0], tiltS = [0, 0], shake = 0;
  function medidas() {
    const r = root.getBoundingClientRect(); W = r.width; H = r.height; u = VH / H;
    const dpr = DPR_MAX; renderer.setPixelRatio(dpr); renderer.setSize(W, H, false);
    cam.aspect = W / H; cam.updateProjectionMatrix(); matP.uniforms.uPx.value = H * dpr / VH * 10;
    w1 = Math.min(W * .48, H * .21) * u; p1.set(0, -(H * .335 - H / 2) * u, 0);
  }
  const aMundo = (x, y) => new THREE.Vector3((x - W / 2) * u, -(y - H / 2) * u, 0);
  function iniciaParticulas() {
    for (let i = 0; i < N; i++) {
      est[i] = 0; r0[i] = 2.2 + Math.random() * 3.2; th[i] = Math.random() * TAU; z0[i] = (Math.random() - .5) * 2; fase[i] = Math.random() * TAU;
      const c = mes ? paleta[i % paleta.length] : COLORES[i % COLORES.length]; col.set(c, i * 3); tam[i] = tamDe(i); alf[i] = 0;
      if (mes) { r0[i] = .9 + Math.pow(Math.random(), .7) * 3; th[i] = (i % 3) * TAU / 3 + r0[i] * 1.25 + (Math.random() - .5) * .7; } // galaxia de 3 brazos
    }    geo.attributes.aColor.needsUpdate = true;
  }
  let paleta = COLORES;
  // punto en el disco inclinado de la galaxia / anillo (se ve como una elipse alrededor de la carta)
  const enDisco = (c, r, a, out, k) => { out[k] = c.x + Math.cos(a) * r; out[k + 1] = c.y + Math.sin(a) * r * .3; out[k + 2] = c.z + Math.sin(a) * r * .9; };
  function estalla(c) {
    for (let i = 0; i < N; i++) {
      est[i] = 1; vida[i] = 1.2 + Math.random() * 2.2;
      const a = Math.random() * TAU, e = Math.acos(2 * Math.random() - 1), v = 1.5 + Math.pow(Math.random(), 1.6) * 7.5;
      if (i % 3 === 0) pos.set([c.x, c.y, c.z], i * 3);
      if (mes) { // espiral: las chispas salen girando en el plano de la galaxia
        const ang = th[i], vr = v * .7, vt = v * .8;
        vel.set([Math.cos(ang) * vr - Math.sin(ang) * vt, (Math.sin(ang) * vr + Math.cos(ang) * vt) * .3 + (Math.random() - .5) * 1.2, (Math.sin(ang) * vr + Math.cos(ang) * vt) * .9], i * 3);
      } else vel.set([Math.sin(e) * Math.cos(a) * v, Math.sin(e) * Math.sin(a) * v, Math.cos(e) * v * .35], i * 3);
      tam[i] = tamDe(i, 1.1);
    }
  }
  function particulas(t, dt, c) {
    const pB = cl((t - .2) / (TF - .2));
    for (let i = 0; i < N; i++) {
      const k = i * 3;
      if (est[i] === 0 && mes) { // galaxia de 3 brazos que gira y al final se encoge hacia la carta
        const enc = eInC(cl((t - 1.3) / (TF - 1.3))), r = r0[i] * (1 - enc * .9) + .15;
        th[i] += dt * (.5 + 1.6 / (r + .5)) * (1 + enc * 3);
        enDisco(c, r, th[i], pos, k); pos[k + 1] += Math.sin(fase[i] + t * 2) * .04;
        alf[i] = cl(t * 1.4 - r0[i] * .2) * .9;
      } else if (est[i] === 0) { // remolino que se cierra sobre la carta
        const r = r0[i] * (1 - eInC(pB)) + .25 + .1 * Math.sin(fase[i] + t * 3);
        th[i] += dt * (1.2 + 5 / (r + .4)) * (i % 2 ? 1 : -1) * .9;
        flujo(Math.cos(th[i]) * r, Math.sin(th[i]) * r, z0[i], t, fl3); const ond = .12 * (1 - pB);
        pos[k] = c.x + Math.cos(th[i]) * r + fl3[0] * ond; pos[k + 1] = c.y + Math.sin(th[i]) * r * .9 + fl3[1] * ond; pos[k + 2] = z0[i] * (1 - pB) * 1.5 + fl3[2] * ond;
        alf[i] = cl(pB * 4 - (i % 7) * .1) * .95;
      } else if (est[i] === 1) { // chispas del estallido
        // frenan con suavidad y, ya lentas, se dejan llevar por la corriente (como polvo en el agua)
        const dr = Math.pow(.935, dt * 60), lento = 1 - cl(Math.hypot(vel[k], vel[k + 1]) / 3);
        flujo(pos[k], pos[k + 1], pos[k + 2], t, fl3);
        vel[k] = vel[k] * dr + fl3[0] * dt * 1.6 * lento; vel[k + 1] = vel[k + 1] * dr - dt * .25 + fl3[1] * dt * 1.6 * lento; vel[k + 2] = vel[k + 2] * dr + fl3[2] * dt * 1.2 * lento;
        pos[k] += vel[k] * dt; pos[k + 1] += vel[k + 1] * dt; pos[k + 2] += vel[k + 2] * dt;
        vida[i] -= dt; alf[i] = Math.pow(cl(vida[i] / 1.1), 1.5) * (tipo[i] === 2 ? .6 : 1);
        if (vida[i] <= 0) {
          if (i < 330) { est[i] = 2; r0[i] = .6 + Math.random() * 2.8; th[i] = Math.random() * TAU; pos[k + 1] = c.y - 2 + Math.random() * 4; vida[i] = 0; tam[i] = tamDe(i, .85); }
          else { est[i] = 3; alf[i] = 0; }
        }
      } else if (est[i] === 2 && mes) { // lluvia de estrellas: caen despacio y titilan
        vida[i] = Math.min(1, vida[i] + dt * .7);
        flujo(pos[k], pos[k + 1], fase[i], t * .6, fl3);
        pos[k] = c.x + Math.cos(th[i]) * r0[i] + fl3[0] * .18; pos[k + 2] = Math.sin(th[i]) * .8 - .4 + fl3[2] * .2;
        pos[k + 1] -= dt * (.1 + (i % 5) * .035); if (pos[k + 1] < c.y - 2.6) pos[k + 1] = c.y + 2.4;
        alf[i] = vida[i] * (.3 + .55 * Math.pow(Math.abs(Math.sin(t * 1.7 + fase[i])), 3));
      } else if (est[i] === 2) { // motas que suben despacio alrededor de la carta
        vida[i] = Math.min(1, vida[i] + dt * .7);
        flujo(pos[k], pos[k + 1], fase[i], t * .6, fl3);
        pos[k] = c.x + Math.cos(th[i] + t * .12) * r0[i] + fl3[0] * .18; pos[k + 2] = Math.sin(th[i] + t * .12) * .8 - .4 + fl3[2] * .2;
        pos[k + 1] += dt * (.12 + (i % 5) * .03); if (pos[k + 1] > c.y + 2.6) pos[k + 1] = c.y - 2.4;
        alf[i] = vida[i] * (.35 + .45 * Math.abs(Math.sin(t * 1.3 + fase[i])));
      }
    }
    for (const n of ['position', 'aAlpha', 'aSize']) geo.attributes[n].needsUpdate = true;
  }

  function anilloMeses(t, c, w) {
    const pr = cl((t - 1.35) / (TF - 1.35)), R0 = w1 * 1.9, gira = t * .55 + eInC(cl(t / TF)) * 5;
    for (let k = 0; k < NO; k++) {
      const j = k * 3, a = gira + (k / NO) * TAU, yo = k === mesI;
      if (t < TF) {
        const ap = cl((t - .35 - k * .06) / .3);
        enDisco(c, R0 * (1 - (yo ? 0 : eInC(pr) * .75)), a, oPos, j);
        if (yo && pr > 0) { const e = eInC(pr); oPos[j] = lerp(oPos[j], c.x, e); oPos[j + 1] = lerp(oPos[j + 1], c.y, e); oPos[j + 2] = lerp(oPos[j + 2], c.z + .3, e); }
        oAlf[k] = ap * (yo ? 1 : 1 - pr * .9); oTam[k] = (yo ? .34 + pr * .7 : .22) * (.85 + .15 * Math.sin(t * 6 + k));
      } else {
        const ap = cl((t - TF - .45) / .9);
        enDisco(c, w * 1.65, t * .22 + (k / NO) * TAU, oPos, j);
        oAlf[k] = ap * (yo ? 1 : .6); oTam[k] = (yo ? .32 : .16) * (.85 + .15 * Math.sin(t * 2.5 + k));
      }
    }
    for (const n of ['position', 'aAlpha', 'aSize']) oGeo.attributes[n].needsUpdate = true;
  }
  function frame(now) {
    if (!activo) return;
    if (!t0) { t0 = now; last = now; }
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    let t = (now - t0) / 1000; if (reducido || saltado) t = Math.max(t, TF + 3);
    const pB = cl((t - .2) / (TF - .2)), pC = cl((t - TF) / 1.15), idle = cl((t - TF - .9) / .9);
    tiltS[0] += (tilt[0] - tiltS[0]) * .06; tiltS[1] += (tilt[1] - tiltS[1]) * .06;
    // posición, tamaño y giro de la carta
    let c, w;
    if (mes) { // la lectura del mes: sube despacio y flota; luego da vueltas de arriba abajo
      const sube = eOutC(cl(t / 1.1)), vuelta = eInC(cl((t - 1.1) / (TF - 1.1)));
      c = t < TF ? p0.clone().lerp(p1, sube) : p1.clone();
      c.y += Math.sin(t * 2.2) * .05 * (1 - pC) + idle * Math.sin(t * 1.2) * .05; c.z = t < TF ? sube * .7 : .7 * (1 - eOutC(pC));
      w = t < TF ? lerp(w0, w1 * .85, sube) : lerp(w1 * .85, w1, eOutBack(pC, 1.8));
      carta.rotation.x = (t < TF ? TAU * 2 * vuelta : TAU * 2 + Math.PI * 3 * eOutC(pC)) + idle * (-tiltS[1] * .3 + Math.cos(t * .6) * .05);
      carta.rotation.y = (t < TF ? Math.sin(t * 1.6) * .25 * (1 - vuelta) : 0) + idle * (tiltS[0] * .35 + Math.sin(t * .8) * .07);
      carta.rotation.z = 0;
    } else {
      c = t < TF ? p0.clone().lerp(p1, eIO(pB)) : p1.clone();
      c.y += Math.sin(pB * Math.PI) * .35 + idle * Math.sin(t * 1.2) * .05;
      c.z = Math.sin(pB * Math.PI) * 1.2;
      w = t < TF ? lerp(w0, w1 * .82, eIO(pB)) : lerp(w1 * .82, w1, eOutBack(pC, 1.8));
      carta.rotation.y = (t < TF ? TAU * 2 * eInC(pB) : TAU * 2 + Math.PI * 3 * eOutC(pC)) + idle * (tiltS[0] * .35 + Math.sin(t * .8) * .07);
      carta.rotation.x = idle * (-tiltS[1] * .3 + Math.cos(t * .6) * .05);
      carta.rotation.z = t < TF ? Math.sin(t * 9) * .12 * pB : Math.sin(t * 9) * .12 * (1 - pC);
    }
    carta.position.copy(c); carta.scale.setScalar(w);
    // antes del destello solo se ve el reverso (por los dos lados); la cara aparece al voltearse
    cara.visible = t >= TF; reverso.material.side = t < TF ? THREE.DoubleSide : THREE.FrontSide;
    if (mes) anilloMeses(t, c, w);
    tAct = t; if (!revelada && t >= TF) { revelada = true; destello(c); }
    // luces
    const fl = t >= TF ? Math.exp(-(t - TF) * 5) : 0;
    halo.position.set(c.x, c.y, -.8); halo.scale.setScalar(w * (3.2 + pB * 1.5 + fl * 4 + idle * Math.sin(t * 2) * .25)); halo.material.opacity = cl(pB * .9 + fl) * (t >= TF ? .75 + .25 * Math.sin(t * 2) : 1);
    rayos.position.set(c.x, c.y, -1.2); rayos.rotation.z = t * (mes ? -.1 : .18); rayos.scale.setScalar(w * (6 + fl * 3)); rayos.material.opacity = cl((t - TF) * 1.5) * .36 + fl * .4; rayos.visible = rayos.material.opacity > .003; halo.visible = halo.material.opacity > .003;
    const o1 = cl((t - TF) / .9), o2 = cl((t - TF - .14) / 1.1);
    onda1.rotation.x = onda2.rotation.x = mes ? 1.27 : 0; // en el mes las ondas salen inclinadas, como anillos de un planeta
    onda1.position.set(c.x, c.y, -.3); onda1.scale.setScalar(.6 + eOutC(o1) * 9); onda1.material.opacity = t >= TF ? (1 - o1) : 0;
    onda1.visible = t >= TF && o1 < 1; onda2.visible = t >= TF + .14 && o2 < 1; // fuera de su momento no se dibujan (son planos enormes)
    onda2.position.set(c.x, c.y, -.35); onda2.scale.setScalar(.4 + eOutC(o2) * 6); onda2.material.opacity = t >= TF + .14 ? (1 - o2) * .7 : 0;
    borde.material.opacity = cl(pB * 1.2) * (t < TF ? 1 : .55 + .25 * Math.sin(t * 2.2));
    // destello que recorre la cara y luz del volteo
    const uc = cara.material.uniforms, ur = reverso.material.uniforms;
    ur.uG.value = pB * pB * .35; uc.uG.value = fl * .9;
    uc.uS.value = t < TF + .5 ? -1 : -1 + (((t - TF - .5) % 4.5) / 1.4) * 3;
    // cámara: temblor del estallido
    shake = t >= TF ? .09 * Math.exp(-(t - TF) * 6) : .02 * pB * pB;
    cam.position.x = (Math.random() - .5) * shake; cam.position.y = (Math.random() - .5) * shake;
    particulas(t, dt, c); actualizaConfeti(t, dt);
    matP.uniforms.uTime.value = t; renderer.render(scene, cam);
    if (!infoOn && t > TF + .85) muestraInfo();
  }
  function destello(c) {
    estalla(c); sfx?.('granted');
    if (datos?.cumple) {
      setTimeout(() => sfx?.('fireworks'), 120); capa.classList.add('fiesta');
      if (!reducido) { cOn.fill(0); cañones(); confeti = true; papel.visible = true; fiestaT = tAct; pops = 0; }
    }
    const f = q('.l03-rev-flash'); f.classList.remove('on'); void f.offsetWidth; f.classList.add('on');
    navigator.vibrate?.(30);
  }

  // ---------- información ----------
  function pintaInfo() {
    const d = datos, en = d.en;
    q('.l03-rev-tipo').textContent = d.tipo; q('.l03-rev-num').textContent = d.num ?? `${d.romano} · ${d.astro} · ${d.elemNombre}`;
    capa.style.setProperty('--rev-camino', d.color || '');
    const nom = q('.l03-rev-nombre'); nom.replaceChildren();
    [...d.nombre].forEach((ch, k) => { const s = document.createElement('span'); s.textContent = ch === ' ' ? ' ' : ch; s.style.setProperty('--k', k); nom.append(s); });
    const chips = q('.l03-rev-chips'); chips.replaceChildren();
    (d.clave ? d.clave.split(' · ') : []).forEach((x, k) => { const s = document.createElement('span'); s.textContent = x; s.style.setProperty('--k', k); chips.append(s); });
    q('.l03-rev-txt').textContent = d.texto;
    // Cartas de Alaira: en lugar de la afirmación va «Movimiento de hoy» (Día) o el foco del mes, con su etiqueta encima
    const af = q('.l03-rev-af'); af.classList.toggle('mov', !!d.movT);
    if (d.movT) { const sm = document.createElement('small'), sp = document.createElement('span'); sm.textContent = d.movT; sp.textContent = d.mov; af.replaceChildren(sm, sp); } else af.textContent = `«${d.af}»`;
    q('.l03-rev-ver').textContent = d.verT || (en ? 'Full meaning' : 'Ver significado'); pintaGuardar(ops.guardada);
    q('.l03-rev-x').setAttribute('aria-label', en ? 'Close' : 'Cerrar');
  }
  function pintaGuardar(ok) {
    const b = q('.l03-rev-g'), en = datos.en; b.classList.toggle('ok', !!ok);
    b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3.5h10v17l-5-3.6-5 3.6Z"/></svg>';
    b.append(ok ? (en ? 'Saved' : 'Guardada') : (en ? 'Save' : 'Guardar'));
  }
  function muestraInfo() { infoOn = true; info.classList.add('on'); capa.classList.add('listo'); sfx?.('frase'); }
  q('.l03-rev-g').addEventListener('click', () => { const ok = ops.onGuardar?.(); ops.guardada = ok; pintaGuardar(ok); });
  q('.l03-rev-ver').addEventListener('click', () => ops.onVer?.());
  q('.l03-rev-x').addEventListener('click', () => cerrar());
  // tocar durante la animación la adelanta al final; después, mover el dedo inclina la carta
  capa.addEventListener('pointerdown', (e) => { if (!infoOn && !e.target.closest('button')) saltado = true; });
  capa.addEventListener('pointermove', (e) => { const r = root.getBoundingClientRect(); tilt = [cl((e.clientX - r.left) / r.width) * 2 - 1, cl((e.clientY - r.top) / r.height) * 2 - 1]; });
  capa.addEventListener('pointerleave', () => { tilt = [0, 0]; });
  addEventListener('resize', () => { if (activo) medidas(); });

  let desdeEl = null;
  function play(d, o = {}) {
    datos = d; ops = o; revelada = infoOn = saltado = false; t0 = 0; tilt = [0, 0]; tiltS = [0, 0];
    mes = d.modo === 'mes' && !!d.tema; TF = mes ? 2.15 : 1.75; mesI = d.mesI ?? 0;
    // la cara se voltea de lado (día) o de arriba abajo (mes): así siempre queda derecha
    cara.rotation.set(mes ? Math.PI : 0, mes ? 0 : Math.PI, 0);
    orbes.visible = mes;
    if (mes) {
      cTema.set(d.tema.hex); const hsl = {}; cTema.getHSL(hsl);
      const tono = (dh, s, l) => new THREE.Color().setHSL((hsl.h + dh + 1) % 1, s * Math.min(1, hsl.s * 1.3), l).toArray();
      paleta = [[1, 1, 1], tono(0, 1, .78), tono(0, 1, .62), tono(.08, 1, .75), tono(-.08, 1, .8), [1, .92, .75]];
      (d.colores || []).forEach((hx, k) => oCol.set(new THREE.Color(hx).toArray(), k * 3)); oGeo.attributes.aColor.needsUpdate = true;
    } else paleta = d.cumple ? CONFETI : COLORES;
    if (mes && d.cumple) paleta = [...paleta, ...CONFETI.slice(1, 4)];
    const luz = mes ? new THREE.Color().setHSL(0, 0, 0).copy(cTema).lerp(cBlanco, .35) : cBlanco;
    for (const m of [halo, rayos, onda1, onda2, borde]) m.material.color.copy(luz);
    capa.style.setProperty('--rev-c', mes ? d.tema.hex : '#b48cff'); capa.classList.toggle('mes', mes);
    confeti = false; papel.visible = false; cOn.fill(0); extra = mes ? [d.tema.hex] : [];
    capa.classList.remove('fiesta'); capa.classList.toggle('cumple', !!d.cumple);
    if (d.cumple) { // banner: «¡Feliz cumpleaños!» letra por letra (o «Tu mes de cumpleaños») y la edad
      const ti = q('.l03-rev-cumple-t'); ti.replaceChildren();
      const txt = d.cumpleHoy ? (d.en ? 'Happy birthday!' : '¡Feliz cumpleaños!') : (d.en ? 'Your birthday month!' : '¡Tu mes de cumpleaños!');
      [...txt].forEach((ch, k) => { const sp = document.createElement('span'); sp.textContent = ch === ' ' ? '\u00a0' : ch; sp.style.setProperty('--k', k); ti.append(sp); });
      q('.l03-rev-cumple-e').textContent = d.cumpleHoy && d.edad ? (d.en ? `✦ Today you turn ${d.edad} ✦` : `✦ Hoy cumples ${d.edad} ✦`) : '✦ ✦ ✦';
    }
    reverso.material.uniforms.map.value?.dispose?.(); cara.material.uniforms.map.value?.dispose?.();
    const tema = mes ? d.tema : null;
    const imgRev = imagen(d.reverso || 'assets/l03/reverso.webp');
    reverso.material.uniforms.map.value = texReverso(imgRev, tema); cara.material.uniforms.map.value = texCara(d);
    if (!imgRev.complete) imgRev.onload = () => { if (datos === d) reverso.material.uniforms.map.value = texReverso(imgRev, tema); };
    medidas();
    const rr = root.getBoundingClientRect(), r = o.desde?.getBoundingClientRect();
    if (r) { p0 = aMundo(r.left - rr.left + r.width / 2, r.top - rr.top + r.height / 2); w0 = r.width * u; } else { p0 = p1.clone(); w0 = w1 * .6; }
    desdeEl = o.desde?.closest('.l03-carta') || null; if (desdeEl) desdeEl.style.visibility = 'hidden';
    iniciaParticulas(); pintaInfo(); info.classList.remove('on'); capa.classList.remove('listo', 'sale');
    capa.hidden = false; void capa.offsetWidth; capa.classList.add('on'); root.classList.add('rev-on');
    activo = true; renderer.setAnimationLoop(frame);
    setTimeout(() => q('.l03-rev-x').focus({ preventScroll: true }), 50);
  }
  function cerrar() {
    if (!activo) return false;
    sfx?.('closeLegal'); capa.classList.add('sale'); capa.classList.remove('on'); root.classList.remove('rev-on');
    setTimeout(() => {
      activo = false; renderer.setAnimationLoop(null); capa.hidden = true; confeti = false; papel.visible = false; capa.classList.remove('fiesta'); info.classList.remove('on'); capa.classList.remove('listo', 'sale');
      if (desdeEl) desdeEl.style.visibility = ''; ops.onCerrar?.();
    }, reducido ? 0 : 450);
    return true;
  }
  // precompila shaders y sube geometrías antes del primer revelado
  function calienta() { try { medidas(); papel.visible = orbes.visible = true; renderer.compile(scene, cam); papel.visible = orbes.visible = false; } catch {} }
  return { play, cerrar, calienta, activo: () => activo, guardada: (ok) => { ops.guardada = ok; if (datos) pintaGuardar(ok); } };
}
