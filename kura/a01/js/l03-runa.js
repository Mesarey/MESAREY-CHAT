// L03 · Runa mágica detrás de la carta (three.js).
// El círculo del diseño se dibuja con código en capas (anillo exterior, anillo de oro con nodos, hexagrama,
// círculos punteados, estrella interior). Cada capa es un plano con su textura, a distinta profundidad,
// y gira a su propio ritmo como una runa de videojuego. Las líneas no son de un solo tono: cada trazo
// empieza tenue y termina más fuerte, así que al girar la luz «recorre» la runa.
// Todo se dibuja una vez en lienzos 2D (trazo nítido + resplandor desenfocado) y luego solo se mueve en la GPU.
import * as THREE from 'three';

// Colores de la referencia: trazos color melocotón-blanco con halo dorado cálido; anillo exterior lavanda; líneas violetas al centro
const CREMA = [255, 246, 236], ORO = [255, 190, 140], LAV = [226, 212, 255], VIO = [150, 112, 255], BLANCO = [255, 255, 255];
const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
const TAU = Math.PI * 2, F = .94; // F: la referencia mide 500 de radio al anillo lavanda; aquí ese anillo queda en 470

// Cada capa se pinta en un lienzo cuadrado: primero un resplandor cálido (desenfocado en un lienzo chico, barato),
// luego el trazo nítido con un halo fino propio. Así las líneas se ven finas y definidas, nunca borrosas.
function capa(S, dibuja) {
  const cv = document.createElement('canvas'); cv.width = cv.height = S;
  const g = cv.getContext('2d'), k = S / 1000; // medidas en una caja de 1000 × 1000 (radio 500)
  const q = Math.round(S / 4), cg = document.createElement('canvas'); cg.width = cg.height = q;
  const h = cg.getContext('2d'); h.translate(q / 2, q / 2); h.lineCap = h.lineJoin = 'round';
  h.filter = 'blur(1px)'; const conFiltro = h.filter === 'blur(1px)';
  h.filter = conFiltro ? `blur(${Math.max(1.2, q / 220).toFixed(1)}px)` : 'none';
  if (!conFiltro) { h.shadowColor = 'rgba(255,170,90,.8)'; h.shadowBlur = 3; }
  dibuja(h, q / 1000, true);
  g.globalCompositeOperation = 'lighter'; g.globalAlpha = .7; g.drawImage(cg, 0, 0, S, S); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  g.translate(S / 2, S / 2); g.lineCap = g.lineJoin = 'round';
  dibuja(g, k, false);
  const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8;
  return tx;
}
// trazo: en el resplandor va grueso y cálido; en el nítido, un halo fino debajo y el núcleo claro encima
function trazo(g, k, glow, camino, { c = CREMA, w = 2, a = 1, halo = ORO } = {}) {
  w *= 1.12;
  if (glow) { g.strokeStyle = rgba(halo, a * .7); g.lineWidth = w * k * 3.6; g.beginPath(); camino(g); g.stroke(); return; }
  g.strokeStyle = rgba(halo, a * .2); g.lineWidth = w * k * 2.6; g.beginPath(); camino(g); g.stroke();
  g.strokeStyle = rgba(c, a); g.lineWidth = w * k; g.beginPath(); camino(g); g.stroke();
}
const L = (x0, y0, x1, y1) => (g) => { g.moveTo(x0, y0); g.lineTo(x1, y1); };
const poli = (pts) => (g) => { pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); };
// arco cuyo brillo va de tenue a fuerte (la luz «corre» por el anillo al girar)
function arco(g, k, glow, r, a0, a1, o, aMin = .45, tramos = 40) {
  for (let i = 0; i < tramos; i++) {
    const u = i / tramos, t0 = a0 + (a1 - a0) * u, t1 = a0 + (a1 - a0) * (u + 1 / tramos) + .003;
    trazo(g, k, glow, (h) => h.arc(0, 0, r, t0, t1), { ...o, a: (o.a ?? 1) * (aMin + (1 - aMin) * u ** 1.3) });
  }
}
// destello de cuatro puntas con lados curvos (el «✦» elegante de la referencia), nítido
function chispa(g, k, glow, x, y, rx, ry, c = CREMA, a = 1, halo = ORO) {
  const forma = (h, sx, sy, cin = .1) => { h.beginPath(); h.moveTo(x, y - sy); h.quadraticCurveTo(x + sx * cin, y - sy * cin, x + sx, y); h.quadraticCurveTo(x + sx * cin, y + sy * cin, x, y + sy); h.quadraticCurveTo(x - sx * cin, y + sy * cin, x - sx, y); h.quadraticCurveTo(x - sx * cin, y - sy * cin, x, y - sy); h.closePath(); };
  if (glow) { g.fillStyle = rgba(halo, a * .9); forma(g, rx * k * 1.4, ry * k * 1.4, .25); g.fill(); return; }
  g.fillStyle = rgba(halo, a * .35); forma(g, rx * k * 1.25, ry * k * 1.25, .2); g.fill();
  g.fillStyle = rgba(c, a); forma(g, rx * k, ry * k); g.fill();
  g.fillStyle = rgba(BLANCO, a); g.beginPath(); g.arc(x, y, Math.max(rx, ry) * k * .13, 0, TAU); g.fill();
}
const punto = (g, k, glow, x, y, r, c = CREMA, a = 1) => { g.fillStyle = rgba(glow ? ORO : c, glow ? a * .8 : a); g.beginPath(); g.arc(x, y, r * k * (glow ? 2.6 : 1), 0, TAU); g.fill(); };
const P = (r, ang) => [Math.cos(ang) * r, Math.sin(ang) * r];
const rad = (d) => d * Math.PI / 180;

// ---------- capas, con las medidas de la referencia (×F) ----------
const DIBUJOS = {
  // anillo lavanda + arco de puntos de arriba + rombos lavanda en las diagonales + cuentas doradas
  exterior(g, k, glow) {
    const R = 500 * F, LV = { c: LAV, w: 2.4, halo: VIO };
    arco(g, k * 1, glow, R * k, rad(-90), rad(90), LV, .5); arco(g, k, glow, R * k, rad(90), rad(270), LV, .5);
    for (let i = 0; i <= 64; i++) { const a = rad(-166 + i * 152 / 64), u = 1 - Math.abs(i - 32) / 32; const [x, y] = P(532 * F * k, a); punto(g, k, glow, x, y, .9 + u * 1.1, LAV, .25 + u * .7); }
    for (const d of [-118, -104, -70, -28, 12, 33, 60, 96, 122, 152, 168, 196, 212, 241, 256, 296, 318, 336]) { const [x, y] = P(R * k, rad(d)); punto(g, k, glow, x, y, d % 3 ? 1.8 : 2.6, CREMA, .95); }
    for (const d of [-160, -112, -64, -20, 20, 64, 112, 160, 200, 248, 292, 340]) { const [x, y] = P(R * k, rad(d)); chispa(g, k, glow, x, y, 9 * F, 9 * F, CREMA, .95); }
    for (let i = 0; i < 120; i++) { const a = rad(i * 3), [x, y] = P(515 * F * k, a); if (Math.sin(a * 5) > .2) punto(g, k, glow, x, y, .8, LAV, .45); }
  },
  // anillo crema, hexagrama, ejes y radios con cuentas
  hexagrama(g, k, glow) {
    const R = 455 * F * k, C = { w: 2.3 }, f = F * k;
    arco(g, k, glow, R, rad(-90), rad(90), { w: 1.9 }, .55); arco(g, k, glow, R, rad(90), rad(270), { w: 1.9 }, .55);
    const ap = 445 * f, ba = 178 * f, hw = 368 * f;
    const arriba = [[0, -ap], [hw, ba], [-hw, ba]], abajo = [[0, ap], [hw, -ba], [-hw, -ba]];
    void arriba; void abajo; void C; // los triángulos ahora son la estrella 3D (makeMerkaba)
    // ejes: vertical fuerte con cuentas, horizontal tenue
    trazo(g, k, glow, L(0, -500 * f, 0, 500 * f), { w: 1.1, a: .75 });
    trazo(g, k, glow, L(-495 * f, 0, 495 * f, 0), { w: .8, a: .4 });
    for (const y of [-385, -330, -265, -110, 110, 265, 330, 385]) { punto(g, k, glow, 0, y * f, Math.abs(y) > 300 ? 2.2 : 1.6, CREMA, .95); }
    chispa(g, k, glow, 0, -330 * f, 7, 11); chispa(g, k, glow, 0, 330 * f, 7, 11);
    // radios finos con cuentas (constelaciones) hacia las diagonales y a ±30°
    for (const d of [-135, -45, 45, 135]) {
      const [x0, y0] = P(200 * f, rad(d)), [x1, y1] = P(490 * f, rad(d)); trazo(g, k, glow, L(x0, y0, x1, y1), { w: .7, a: .38 });
      for (let r = 250; r < 480; r += 46) { const [x, y] = P(r * f, rad(d)); punto(g, k, glow, x, y, 1.2, CREMA, .6); }
    }
    // destellos donde se cruzan las líneas del hexagrama y en sus puntas
    const cruces = [[-hw * .52, -ba], [hw * .52, -ba], [-hw * .52, ba], [hw * .52, ba], [-hw * .78, 0], [hw * .78, 0]];
    void cruces;
    for (let i = 0; i < 24; i++) { const [x, y] = P(R, rad(i * 15 + 7.5)); punto(g, k, glow, x, y, i % 2 ? 1.3 : 1.9, CREMA, .85); }
    // constelaciones: radios tenues a ±15° del eje horizontal y a ±60° con cuentas
    for (const d of [-165, -15, 15, 165, -120, -60, 60, 120]) {
      const r0 = Math.abs(d) % 60 === 0 ? 300 : 330, [x0, y0] = P(r0 * f, rad(d)), [x1, y1] = P(470 * f, rad(d));
      trazo(g, k, glow, L(x0, y0, x1, y1), { w: .6, a: .3 });
      for (let r = r0 + 20; r < 470; r += 38) { const [x, y] = P(r * f, rad(d)); punto(g, k, glow, x, y, 1, CREMA, .55); }
    }
    // círculo fino interior del anillo y puntos de polvo dorado entre anillos
    trazo(g, k, glow, (h) => h.arc(0, 0, 430 * f, 0, TAU), { w: .5, a: .22 });
    let sem = 3; const rnd = () => ((sem = (sem * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 46; i++) { const [x, y] = P((380 + rnd() * 80) * f, rnd() * TAU); punto(g, k, glow, x, y, .8 + rnd(), CREMA, .4 + rnd() * .5); }
  },
  // dos círculos de guiones finos y polvo de estrellas
  puntos(g, k, glow) {
    for (const [r, n] of [[337, 150], [242, 110]]) for (let i = 0; i < n; i++) {
      const a0 = i * TAU / n, u = .5 + .5 * Math.sin(a0 * 3);
      trazo(g, k, glow, (h) => h.arc(0, 0, r * F * k, a0, a0 + TAU / n * .45), { c: LAV, w: .9, a: .25 + .5 * u, halo: VIO });
    }
    let sem = 7; const rnd = () => ((sem = (sem * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 70; i++) { const a = rnd() * TAU, r = (150 + rnd() * 330) * F * k; const [x, y] = P(r, a); punto(g, k, glow, x, y, .7 + rnd() * 1.4, BLANCO, .35 + rnd() * .6); }
  },
  // estrella central: rombos, «almohada» de cuatro puntas, cuadrado y rombos anidados (casi oculta por la carta)
  interior(g, k, glow) {
    const f = F * k, V = { c: [170, 140, 255], w: 1.4, halo: VIO, a: .9 }, O = { w: 1.7 };
    trazo(g, k, glow, poli([[0, -150 * f], [205 * f, 0], [0, 150 * f], [-205 * f, 0]]), V);
    trazo(g, k, glow, poli([[0, -214 * f], [152 * f, 0], [0, 205 * f], [-152 * f, 0]]), O);
    const t = 134 * f, m = 108 * f;
    trazo(g, k, glow, poli([[-t, -t], [0, -m], [t, -t], [m, 0], [t, t], [0, m], [-t, t], [-m, 0]]), O);
    trazo(g, k, glow, poli([[-76 * f, -76 * f], [76 * f, -76 * f], [76 * f, 76 * f], [-76 * f, 76 * f]]), O);
    for (const [r, o] of [[118, O], [92, V], [62, V]]) trazo(g, k, glow, poli([[0, -r * f], [r * f, 0], [0, r * f], [-r * f, 0]]), o);
    trazo(g, k, glow, L(-t, -t, t, t), { ...V, a: .5 }); trazo(g, k, glow, L(t, -t, -t, t), { ...V, a: .5 });
    trazo(g, k, glow, L(-205 * f, 0, 205 * f, 0), { w: 1.2, a: .8 });
    trazo(g, k, glow, L(0, -214 * f, 0, 214 * f), { w: 1.1, a: .8 });
    // rombo blanco de 155 y retícula diagonal (blanca y violeta alternadas) recortada dentro de él
    const D = 155 * f; trazo(g, k, glow, poli([[0, -D], [D, 0], [0, D], [-D, 0]]), O);
    for (const [c, o] of [[-116, V], [-77, O], [-38, V], [38, V], [77, O], [116, V]]) {
      const cc = c * f, e = D / 2; // segmento de la recta x+y=c (y x−y=c) dentro del rombo |x|+|y|<=D
      const oo = { ...o, w: o.w * .8, a: (o.a ?? 1) * .75 };
      trazo(g, k, glow, L(cc / 2 - e, cc / 2 + e, cc / 2 + e, cc / 2 - e), oo);
      trazo(g, k, glow, L(cc / 2 - e, -cc / 2 - e, cc / 2 + e, -cc / 2 + e), oo);
    }
    trazo(g, k, glow, poli([[0, -34 * f], [34 * f, 0], [0, 34 * f], [-34 * f, 0]]), { w: 2.4 });
    for (const [x, y] of [[-t, -t], [t, -t], [t, t], [-t, t], [-76 * f, -76 * f], [76 * f, -76 * f], [76 * f, 76 * f], [-76 * f, 76 * f]]) chispa(g, k, glow, x, y, 5, 5, CREMA, .9);
  },
};

// destellos grandes de los puntos cardinales: estrella de 4 puntas con lados curvos y rayos finos, en alta resolución
function texDestello(S = 512) {
  const cv = document.createElement('canvas'); cv.width = cv.height = S; const g = cv.getContext('2d'); g.translate(S / 2, S / 2);
  const h = g.createRadialGradient(0, 0, 0, 0, 0, S * .3); h.addColorStop(0, 'rgba(255,220,170,.5)'); h.addColorStop(.4, 'rgba(255,170,100,.12)'); h.addColorStop(1, 'rgba(255,150,80,0)');
  g.fillStyle = h; g.beginPath(); g.arc(0, 0, S * .3, 0, TAU); g.fill();
  // rayos finos que se desvanecen
  for (const [dx, dy, l] of [[0, -1, .5], [0, 1, .5], [1, 0, .4], [-1, 0, .4]]) {
    const gr = g.createLinearGradient(0, 0, dx * l * S, dy * l * S); gr.addColorStop(0, 'rgba(255,245,230,.95)'); gr.addColorStop(1, 'rgba(255,220,180,0)');
    g.strokeStyle = gr; g.lineWidth = S * .008; g.beginPath(); g.moveTo(0, 0); g.lineTo(dx * l * S, dy * l * S); g.stroke();
  }
  const estrella = (sx, sy, cin, fill) => { g.fillStyle = fill; g.beginPath(); g.moveTo(0, -sy); g.quadraticCurveTo(sx * cin, -sy * cin, sx, 0); g.quadraticCurveTo(sx * cin, sy * cin, 0, sy); g.quadraticCurveTo(-sx * cin, sy * cin, -sx, 0); g.quadraticCurveTo(-sx * cin, -sy * cin, 0, -sy); g.fill(); };
  estrella(S * .2, S * .34, .16, 'rgba(255,190,120,.45)');
  const gr = g.createRadialGradient(0, 0, 0, 0, 0, S * .3); gr.addColorStop(0, '#ffffff'); gr.addColorStop(.35, '#fff3e2'); gr.addColorStop(1, '#ffd29a');
  estrella(S * .16, S * .3, .09, gr);
  g.fillStyle = '#fff'; g.beginPath(); g.arc(0, 0, S * .03, 0, TAU); g.fill();
  const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8; return tx;
}


// destello cardinal: coordenadas -1..1, el eje Y apunta hacia afuera del círculo
const DESTELLO_FS = `uniform float uT, uF, uP, uFl; uniform vec3 uC; varying vec2 vUv;
  float h(float n){ return fract(sin(n) * 43758.5453); }
  float vn(float x){ float i = floor(x), f = fract(x); f = f * f * (3. - 2. * f); return mix(h(i), h(i + 1.), f); }
  void main(){
    vec2 p = vUv; float r = length(p), a = atan(p.y, p.x), t = uT + uF, fl = uFl + uP * .4;
    float vida = .72 + .28 * vn(t * 2.1) * vn(t * 3.7 + 9.);                 // la luz «respira» de forma irregular, viva
    // estelas de luz: larga hacia afuera/adentro del círculo, más corta a los lados; crecen en el flash
    float sy = exp(-abs(p.x) * 48.) * exp(-abs(p.y) * (4.6 - fl * 2.4) * (p.y > 0. ? 2.2 : 1.)); // hacia afuera más corta: no se corta en el borde
    float sx = exp(-abs(p.y) * 56.) * exp(-abs(p.x) * (7. - fl * 3.));
    // rayos finos tipo estallido que titilan uno por uno y giran muy despacio
    float b1 = pow(abs(cos((a + t * .1) * 4.)), 80.) * (.4 + .6 * vn(a * 3. + t * 1.3));
    float b2 = pow(abs(cos((a - t * .07) * 9.)), 140.) * vn(a * 9. + t * 2.6);
    float burst = (b1 * .45 + b2 * .55) * exp(-r * (5.5 - fl * 2.5)) * (.6 + fl);
    float nucleo = exp(-r * r * 160.) * (.7 + fl * .5) + exp(-r * r * 10.) * (.3 + fl * .35);
    // halo cromático muy tenue que aparece con el flash
    float R = .3 + fl * .12; vec3 aro = vec3(exp(-pow((r - R) * 45., 2.)), exp(-pow((r - R * .96) * 45., 2.)), exp(-pow((r - R * .92) * 45., 2.))) * .1 * fl;
    vec3 col = uC * ((sy + sx * .7 + burst) * vida) + mix(uC, vec3(1.), .45) * nucleo * vida + aro * mix(uC, vec3(1.), .5);
    col = 1. - exp(-col * 2.6);                                                // contraste suave, sin quemar a blanco
    col *= smoothstep(1., .75, r);
    gl_FragColor = vec4(col, max(max(col.r, col.g), col.b)); }`;

// ---------- la estrella 3D: dos tetraedros entrelazados (de frente se ve como el hexagrama de la referencia) ----------
// Las aristas son cintas que se orientan a la cámara en el shader: núcleo blanco fino + halo cálido, nítidas a cualquier tamaño.
function makeMerkaba(texChispa) {
  // tres triángulos equiláteros con el mismo centro (girar no los deforma), repartidos cada 40°, en el mismo plano
  const R = 440 * F / 500, mat = matCinta();
  const tris = [90, 130, 170].map((d0) => {
    const T = [0, 1, 2].map((j) => { const a = (d0 + j * 120) * Math.PI / 180; return [Math.cos(a) * R, Math.sin(a) * R, 0]; });
    const g = new THREE.Group(); g.add(new THREE.Mesh(geoCinta([[T[0], T[1], 1], [T[1], T[2], .93], [T[2], T[0], .86]]), mat));
    for (const v of T.slice(0, 3)) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: texChispa, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false })); sp.position.set(...v); sp.scale.setScalar(.075); g.add(sp); }
    return g;
  });
  const grupo = new THREE.Group(); grupo.add(...tris);
  return { grupo, tris, mat };
}
function geoCinta(aristas) {
  const n = aristas.length, pa = new Float32Array(n * 12), pb = new Float32Array(n * 12), lado = new Float32Array(n * 4), fin = new Float32Array(n * 4), alfa = new Float32Array(n * 4), idx = [];
  aristas.forEach(([a, b, al], i) => {
    for (let j = 0; j < 4; j++) { pa.set(a, (i * 4 + j) * 3); pb.set(b, (i * 4 + j) * 3); lado[i * 4 + j] = j % 2 ? 1 : -1; fin[i * 4 + j] = j < 2 ? 0 : 1; alfa[i * 4 + j] = al; }
    const o = i * 4; idx.push(o, o + 1, o + 2, o + 1, o + 3, o + 2);
  });
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pa, 3)); geo.setAttribute('aB', new THREE.BufferAttribute(pb, 3));
  geo.setAttribute('aLado', new THREE.BufferAttribute(lado, 1)); geo.setAttribute('aFin', new THREE.BufferAttribute(fin, 1)); geo.setAttribute('aAlfa', new THREE.BufferAttribute(alfa, 1));
  geo.setIndex(idx); return geo;
}
function matCinta() {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    uniforms: { uRes: { value: new THREE.Vector2(1, 1) }, uW: { value: 7 }, uT: { value: 0 }, uLuz: { value: 1 } },
    vertexShader: `attribute vec3 aB; attribute float aLado, aFin, aAlfa; uniform vec2 uRes; uniform float uW;
      varying float vLado; varying float vFin; varying float vAlfa;
      void main(){ vec4 ca = projectionMatrix * modelViewMatrix * vec4(position, 1.), cb = projectionMatrix * modelViewMatrix * vec4(aB, 1.);
        vec2 sa = ca.xy / ca.w * uRes, sb = cb.xy / cb.w * uRes; vec2 d = normalize(sb - sa), nn = vec2(-d.y, d.x);
        vec4 c = mix(ca, cb, aFin); c.xy += (nn * aLado * uW + d * (aFin * 2. - 1.) * uW * .5) / uRes * c.w;
        vLado = aLado; vFin = aFin; vAlfa = aAlfa; gl_Position = c; }`,
    fragmentShader: `uniform float uT, uLuz; varying float vLado; varying float vFin; varying float vAlfa;
      void main(){ float d = abs(vLado);
        float nucleo = smoothstep(.2, .0, d), halo = exp(-d * d * 7.) * .55;
        // la luz recorre cada arista: empieza tenue y termina fuerte, y un destello viaja por ella
        float g = mix(.5, 1., vFin), viaje = exp(-pow((fract(uT * .18 + vAlfa) - vFin) * 9., 2.)) * .8;
        vec3 col = mix(vec3(1., .66, .38), vec3(1., .97, .92), nucleo);
        float i = (nucleo + halo) * (g + viaje) * vAlfa * uLuz; gl_FragColor = vec4(col * i, i); }`,
  });
}

export function makeRuna(canvas, { reducido = false, onAlinea = null, onDestello = null, adelanto = 1 } = {}) {
  // rendimiento: la runa es luz suave (texturas y cintas con borde por shader), no necesita MSAA ni más de 1.5× de densidad
  const DPR_MAX = Math.min(1.5, devicePixelRatio || 1);
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: DPR_MAX < 1.2, premultipliedAlpha: true, powerPreference: 'high-performance' });
  renderer.setClearColor(0x000000, 0);
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, .1, 50); cam.position.set(0, 0, 4.2);
  const runa = new THREE.Group(); scene.add(runa);
  const S = 1024; // la runa nunca se ve a más de ~700 px: 1024 basta (antes 2048: 4× memoria y un arranque más lento)
  const mat = (map, op = 1) => new THREE.MeshBasicMaterial({ map, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false });
  // capa: [nombre, z (profundidad), velocidad (rad/s), escala, opacidad]
  const CAPAS = [['interior', -.06, .07, 1, .95], ['puntos', -.03, -.04, 1, .95], ['hexagrama', 0, -.022, 1, 1], ['exterior', .03, .016, 1, 1]];
  const planos = CAPAS.map(([n, z, v, s, op]) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat(capa(n === 'interior' ? Math.round(S * .75) : S, DIBUJOS[n]), op));
    m.position.z = z; m.scale.setScalar(s); m.userData = { v, op }; runa.add(m); return m;
  });
  // luz para las estrellas 3D: entorno de estudio (reflejos en las facetas) + una luz cálida que da vueltas
  const geoD = new THREE.PlaneGeometry(1, 1);
  // cada destello: un pivote fijo (el eje Y apunta hacia afuera del círculo), la estrella 3D que gira sobre ese eje y su luz por shader
  function destello(padre, ang, r, tam, color, fase) {
    const piv = new THREE.Group(); piv.position.set(Math.cos(ang) * r, Math.sin(ang) * r, .14); piv.rotation.z = ang - Math.PI / 2;
    const luzD = new THREE.Mesh(geoD, new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending,
      uniforms: { uT: { value: 0 }, uF: { value: fase }, uP: { value: 0 }, uFl: { value: 0 }, uC: { value: new THREE.Color(...color) } },
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv * 2. - 1.; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: DESTELLO_FS,
    }));
    luzD.scale.setScalar(tam); luzD.renderOrder = 2;
    piv.add(luzD); padre.add(piv);
    return { luzD, fase };
  }
  const cards = [0, 1, 2, 3].map((i) => destello(runa, i * Math.PI / 2 + Math.PI / 2, .94, i % 2 ? .62 : .7, [1, .78, .5], i * 1.7));
  // los moraditos del anillo exterior: van pegados a esa capa (giran con ella) y también son 3D y lanzan flashes
  const capaExt = planos[3];
  const moras = [0, 1, 2, 3].map((i) => destello(capaExt, rad(-135 + i * 90), .94, .56, [.7, .52, 1], 3.1 + i * 2.3));
  const destellos = [...cards, ...moras];
  // polvo mágico que orbita y sube despacio
  const N = 70, pos = new Float32Array(N * 3), sem = new Float32Array(N * 4);
  for (let i = 0; i < N; i++) { sem.set([Math.random() * TAU, .55 + Math.random() * .5, .2 + Math.random() * .8, Math.random()], i * 4); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('aSem', new THREE.BufferAttribute(sem, 4));
  const polvo = new THREE.Points(geo, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uT: { value: 0 }, uPx: { value: 1 } },
    vertexShader: `attribute vec4 aSem; uniform float uT, uPx; varying float vA; varying float vOro;
      void main(){ float a = aSem.x + uT * (.05 + aSem.z * .08) * (aSem.w > .5 ? 1. : -1.);
        float ciclo = fract(uT * .04 * (.6 + aSem.z) + aSem.w);
        vec3 p = vec3(cos(a) * aSem.y, sin(a) * aSem.y + ciclo * .25, .15 + aSem.z * .2);
        vA = sin(ciclo * 3.1416) * (.4 + .6 * abs(sin(uT * (1.2 + aSem.z * 2.) + aSem.x * 9.)));
        vOro = step(.55, aSem.w);
        vec4 mv = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * mv; gl_PointSize = (2. + aSem.z * 3.) * uPx * (4.2 / -mv.z); }`,
    fragmentShader: `varying float vA; varying float vOro;
      void main(){ vec2 q = gl_PointCoord - .5; float d = length(q); float c = smoothstep(.5, 0., d); c *= c;
        float cruz = max(smoothstep(.06, 0., abs(q.x)), smoothstep(.06, 0., abs(q.y))) * smoothstep(.5, .1, d) * .5;
        vec3 col = mix(vec3(.80, .70, 1.), vec3(1., .9, .72), vOro); float v = clamp((c + cruz) * vA, 0., 1.); gl_FragColor = vec4(col * v, v); }`,
  }));
  runa.add(polvo);
  const estrella = makeMerkaba(texDestello(128)); runa.add(estrella.grupo);

  let giro = 0, fase = 0, alineada = false, avisada = -1;
  // giro extra al tocar la carta: los triángulos aceleran ~0.5 s y frenan suave; avanzan 240° (múltiplo de 120°, la alineación no se pierde)
  let extra = 0, extraBase = 0, extraT = -1; const EXTRA = TAU * 2 / 3, EXTRA_T = 1.4;
  let q = DPR_MAX, medT = 0, medN = 0, W = 1, H = 1, t = 0, last = 0, raf = 0, on = false, look = { x: 0, y: 0 }, lx = 0, ly = 0, pulso = 0;
  function fit() {
    const r = canvas.getBoundingClientRect(); if (!r.width) return;
    W = r.width; H = r.height;
    renderer.setPixelRatio(q); renderer.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix();
    // la runa ocupa todo el ancho del lienzo
    const ancho = 2 * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)) * cam.position.z * cam.aspect; runa.scale.setScalar(ancho / (2.12 * 1.3)); // el lienzo es 1.3× la runa (margen para la luz)
    polvo.material.uniforms.uPx.value = q * Math.min(W, H) / 360;
    estrella.mat.uniforms.uRes.value.set(W * q / 2, H * q / 2); estrella.mat.uniforms.uW.value = Math.max(3.5, W * q / 100);
  }
  function frame(now) {
    raf = on ? requestAnimationFrame(frame) : 0;
    const dtR = last ? now - last : 16, dt = Math.min(.05, dtR / 1000); last = now; t += reducido ? dt * .25 : dt;
    // resolución adaptable: si el teléfono no llega a ~45 fps, la runa baja su densidad de píxeles (hasta 1×)
    medT += dtR; medN++; if (medT > 1500) { const avg = medT / medN; medT = medN = 0;
      if (avg > 22 && q > 1) { q = Math.max(1, q - .25); fit(); } else if (avg < 15 && q < DPR_MAX) { q = Math.min(DPR_MAX, q + .25); fit(); } }
    planos.forEach((m) => { m.rotation.z += m.userData.v * dt * (reducido ? .25 : 1) * (1 + pulso * 6); });
    // la estrella 3D gira sin parar (al revés que el anillo crema) y se mece para mostrar su volumen
    const vel = reducido ? .25 : 1; giro += .02 * dt * vel * (1 + pulso * 4); fase += dt * vel / 16; // un ciclo cada 16 s
    // cada triángulo avanza 120° (o 240°) por ciclo en su sentido, frena y se alinea con los otros en la estrella de 9 puntas
    { const c = Math.floor(fase), q = Math.min(1, Math.max(0, (fase - c - .14) / .86)), e = q * q * q * (q * (q * 6 - 15) + 10);
      const al = 1 - Math.min(1, Math.min(fase - c, c + 1 - fase) * 14); if (al > .6 && !alineada) { alineada = true; pulso = Math.min(1.5, pulso + .35); } else if (al < .2) alineada = false;
      if (extraT >= 0) { extraT += dt; const u = Math.min(1, extraT / EXTRA_T); extra = extraBase + EXTRA * (1 - Math.pow(1 - u, 4)); if (u >= 1) { extraBase += EXTRA; extra = extraBase; extraT = -1; } }
      estrella.tris.forEach((g, i) => { g.rotation.z = giro + [1, -1, 2][i] * (c + e) * TAU / 3 + [1, -1, 1.5][i] * extra; }); // derecha, izquierda, derecha (más rápido)
      // aviso del sonido de alineación: «adelanto» segundos antes del pulso de luz (el ciclo es determinista)
      const falta = (c + 1 - 1 / 35 - fase) * 16 / vel; if (onAlinea && falta > 0 && falta <= adelanto && avisada !== c) { avisada = c; onAlinea(); } }
    estrella.mat.uniforms.uT.value = t; estrella.mat.uniforms.uLuz.value = 1 + pulso * .8;
    // respiración: la runa sube y baja su brillo, y cada capa late un poco desfasada
    planos.forEach((m, i) => { m.material.opacity = m.userData.op * (.9 + .1 * Math.sin(t * .9 + i * 1.3)) * (1 + pulso * .6); });
    // destellos 3D: giran sobre su propio eje (las facetas atrapan la luz) y cada tanto lanzan un flash
    destellos.forEach((d, j) => {
      const ft = t + d.fase, fl = Math.pow(Math.max(0, Math.sin(ft * .9)), 40); // un flash cada ~7 s, desfasados
      const u = d.luzD.material.uniforms; u.uT.value = t; u.uP.value = pulso; u.uFl.value = fl;
      if (onDestello && fl >= .9 && !(d.prev >= .9)) onDestello(j); d.prev = fl;
    });
    pulso *= Math.pow(.2, dt);
    // inclinación 3D: idle lento + el dedo / giroscopio
    lx += (look.x - lx) * Math.min(1, dt * 3); ly += (look.y - ly) * Math.min(1, dt * 3);
    runa.rotation.x = .1 * Math.sin(t * .35) - ly * .3; runa.rotation.y = .08 * Math.cos(t * .27) + lx * .3;
    polvo.material.uniforms.uT.value = t;
    renderer.render(scene, cam);
  }
  const ro = new ResizeObserver(fit); ro.observe(canvas); fit();
  return {
    play() { if (on) return; on = true; last = 0; medT = medN = 0; fit(); raf = requestAnimationFrame(frame); },
    pause() { on = false; cancelAnimationFrame(raf); raf = 0; },
    look(o) { look = { x: Math.max(-1, Math.min(1, o.x || 0)), y: Math.max(-1, Math.min(1, o.y || 0)) }; },
    pulso(k = 1) { pulso = Math.min(1.5, pulso + k); },
    gira() { if (extraT < 0) extraT = 0; },
    // segundos que faltan para el próximo pulso de alineación
    hastaAlinear() { const c = Math.floor(fase), f = (c + 1 - 1 / 35 - fase); return (f > 0 ? f : f + 1) * 16 / (reducido ? .25 : 1); },
    fit,
  };
}
