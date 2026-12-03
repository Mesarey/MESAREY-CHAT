// L03 · Runa mágica detrás de la carta (three.js).
// El círculo del diseño se dibuja con código en capas (anillo exterior, anillo de oro con nodos, hexagrama,
// círculos punteados, estrella interior). Cada capa es un plano con su textura, a distinta profundidad,
// y gira a su propio ritmo como una runa de videojuego. Las líneas no son de un solo tono: cada trazo
// empieza tenue y termina más fuerte, así que al girar la luz «recorre» la runa.
// Todo se dibuja una vez en lienzos 2D (trazo nítido + resplandor desenfocado) y luego solo se mueve en la GPU.
import * as THREE from 'three';

const ORO = [255, 226, 178], LAV = [196, 168, 255], VIO = [150, 110, 255];
const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
const TAU = Math.PI * 2;

// lienzo cuadrado de una capa: dibuja la forma dos veces, primero desenfocada (resplandor) y luego nítida
function capa(S, dibuja, glow = 1) {
  const cv = document.createElement('canvas'); cv.width = cv.height = S;
  const g = cv.getContext('2d'), k = S / 1000; // todas las medidas en una caja de 1000 × 1000
  // resplandor: se dibuja en un lienzo 4 veces más chico (desenfocar ahí es barato) y se estira debajo del trazo
  const q = Math.round(S / 4), cg = document.createElement('canvas'); cg.width = cg.height = q;
  const h = cg.getContext('2d'); h.translate(q / 2, q / 2); h.lineCap = 'round'; h.lineJoin = 'round';
  h.filter = 'blur(1px)'; const conFiltro = h.filter === 'blur(1px)';
  h.filter = conFiltro ? `blur(${Math.max(1.5, q / 190).toFixed(1)}px)` : 'none';
  if (!conFiltro) { h.shadowColor = 'rgba(170,130,255,.9)'; h.shadowBlur = 4; }
  h.lineWidth = 1; dibuja(h, q / 1000, true);
  g.globalAlpha = .95 * glow; g.drawImage(cg, 0, 0, S, S); g.drawImage(cg, 0, 0, S, S); g.globalAlpha = 1;
  g.translate(S / 2, S / 2); g.lineCap = 'round'; g.lineJoin = 'round';
  dibuja(g, k, false); g.globalAlpha = .55; dibuja(g, k, false); g.globalAlpha = 1;
  const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4;
  return tx;
}

// arco cuya intensidad va de tenue a fuerte (en tramos), para que el trazo «crezca» a lo largo del giro
function arcoDegradado(g, r, a0, a1, c, w, aMin, aMax, tramos = 48) {
  for (let i = 0; i < tramos; i++) {
    const u = i / tramos, t0 = a0 + (a1 - a0) * u, t1 = a0 + (a1 - a0) * (u + 1 / tramos) + .002;
    g.strokeStyle = rgba(c, aMin + (aMax - aMin) * u ** 1.6); g.lineWidth = w * (.55 + .45 * u);
    g.beginPath(); g.arc(0, 0, r, t0, t1); g.stroke();
  }
}
// línea recta de tenue a fuerte (degradado lineal + grosor creciente con dos pasadas)
function lineaDegradada(g, x0, y0, x1, y1, c, w, aMin, aMax) {
  const gr = g.createLinearGradient(x0, y0, x1, y1);
  gr.addColorStop(0, rgba(c, aMin)); gr.addColorStop(.55, rgba(c, (aMin + aMax) / 2)); gr.addColorStop(1, rgba(c, aMax));
  g.strokeStyle = gr; g.lineWidth = w * .6; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
  const mx = x0 + (x1 - x0) * .5, my = y0 + (y1 - y0) * .5; // la mitad final, más gruesa
  g.lineWidth = w; g.beginPath(); g.moveTo(mx, my); g.lineTo(x1, y1); g.stroke();
}
// destello de cuatro puntas (estrellas del anillo)
function destello(g, x, y, r, c, a = 1, fino = .16) {
  g.fillStyle = rgba(c, a); g.beginPath();
  for (let i = 0; i < 8; i++) { const ang = i * Math.PI / 4 - Math.PI / 2, rr = i % 2 ? r * fino : r; g.lineTo(x + Math.cos(ang) * rr, y + Math.sin(ang) * rr); }
  g.closePath(); g.fill();
}
const punto = (g, x, y, r, c, a) => { g.fillStyle = rgba(c, a); g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };

// ---------- las capas (en una caja de 1000: radio máximo 500) ----------
const DIBUJOS = {
  // anillo exterior violeta + arco de puntos + rombos lavanda en diagonales
  exterior(g, k, glow) {
    const R = 452 * k;
    arcoDegradado(g, R, -Math.PI / 2, Math.PI / 2, LAV, 4.4 * k, .3, 1);           // cada mitad crece hacia abajo
    arcoDegradado(g, R, Math.PI / 2, Math.PI * 1.5, LAV, 4.4 * k, .3, 1);
    arcoDegradado(g, R - 7 * k, 0, TAU, LAV, 1 * k, .1, .55, 64);
    for (let i = 0; i < 90; i++) { const a = -Math.PI * .92 + i * .0205; const u = Math.abs(i - 45) / 45; punto(g, Math.cos(a) * (R + 22 * k), Math.sin(a) * (R + 22 * k), (1.6 - u) * 1.5 * k, ORO, .9 - u * .75); }
    if (!glow) for (let i = 0; i < 4; i++) { const a = Math.PI / 4 + i * Math.PI / 2; const x = Math.cos(a) * R, y = Math.sin(a) * R; destello(g, x, y, 17 * k, LAV, .95, .3); punto(g, x, y, 3.2 * k, [255, 255, 255], 1); }
    else for (let i = 0; i < 4; i++) { const a = Math.PI / 4 + i * Math.PI / 2; destello(g, Math.cos(a) * R, Math.sin(a) * R, 20 * k, LAV, .9, .35); }
  },
  // círculo de oro con nodos y radios finos
  oro(g, k) {
    const R = 418 * k;
    arcoDegradado(g, R, 0, Math.PI, ORO, 3.4 * k, .25, 1); arcoDegradado(g, R, Math.PI, TAU, ORO, 3.4 * k, .25, 1);
    for (let i = 0; i < 24; i++) { const a = i * TAU / 24 + .07; punto(g, Math.cos(a) * R, Math.sin(a) * R, (i % 3 ? 2.2 : 4) * k, ORO, i % 3 ? .65 : 1); }
    for (let i = 0; i < 12; i++) { const a = i * TAU / 12 + .26; lineaDegradada(g, Math.cos(a) * 120 * k, Math.sin(a) * 120 * k, Math.cos(a) * (R - 6 * k), Math.sin(a) * (R - 6 * k), ORO, .9 * k, 0, .38); }
  },
  // hexagrama inscrito (dos triángulos) y el eje vertical
  hexagrama(g, k) {
    const R = 410 * k;
    for (const giro of [-Math.PI / 2, Math.PI / 2]) {
      const p = [0, 1, 2].map((i) => [Math.cos(giro + i * TAU / 3) * R, Math.sin(giro + i * TAU / 3) * R]);
      for (let i = 0; i < 3; i++) { const [x0, y0] = p[i], [x1, y1] = p[(i + 1) % 3]; lineaDegradada(g, x0, y0, x1, y1, ORO, 3.6 * k, .38, 1); }
      for (const [x, y] of p) { destello(g, x, y, 9 * k, ORO, .9, .25); }
    }
    lineaDegradada(g, 0, -R, 0, 0, ORO, 1.4 * k, .1, .6); lineaDegradada(g, 0, R, 0, 0, ORO, 1.4 * k, .1, .6);
  },
  // dos círculos punteados interiores
  puntos(g, k) {
    for (const [R, n, a] of [[318 * k, 120, .75], [232 * k, 84, .6]]) {
      for (let i = 0; i < n; i++) { const t = i * TAU / n, u = (Math.sin(t * 2) + 1) / 2; punto(g, Math.cos(t) * R, Math.sin(t) * R, (.9 + u * 1.3) * k, i % 2 ? LAV : ORO, a * (.35 + u * .65)); }
    }
    for (let i = 0; i < 40; i++) { const t = i * 2.399, r = (150 + (i * 37) % 290) * k; punto(g, Math.cos(t) * r, Math.sin(t) * r, 1.4 * k, [255, 245, 230], .55); } // polvo de estrellas
  },
  // estrella interior: dos cuadrados girados, rombo central (casi tapada por la carta)
  interior(g, k) {
    const sq = (r, rot, a) => { const p = [0, 1, 2, 3].map((i) => [Math.cos(rot + i * Math.PI / 2) * r, Math.sin(rot + i * Math.PI / 2) * r]); for (let i = 0; i < 4; i++) lineaDegradada(g, ...p[i], ...p[(i + 1) % 4], ORO, 1.8 * k, .15, a); };
    sq(215 * k, 0, .95); sq(215 * k, Math.PI / 4, .95); sq(150 * k, Math.PI / 8, .7); sq(150 * k, Math.PI / 8 + Math.PI / 4, .7);
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; lineaDegradada(g, 0, 0, Math.cos(a) * 215 * k, Math.sin(a) * 215 * k, LAV, 1 * k, .05, .5); }
    sq(50 * k, Math.PI / 4, 1);
  },
};

// destellos grandes en los cuatro puntos cardinales (sprites que laten, no giran)
function texDestello(S = 256) {
  const cv = document.createElement('canvas'); cv.width = cv.height = S; const g = cv.getContext('2d'); g.translate(S / 2, S / 2);
  const h = g.createRadialGradient(0, 0, 0, 0, 0, S / 2); h.addColorStop(0, 'rgba(255,236,200,.55)'); h.addColorStop(.25, 'rgba(200,160,255,.18)'); h.addColorStop(1, 'rgba(120,80,255,0)');
  g.fillStyle = h; g.fillRect(-S / 2, -S / 2, S, S);
  g.filter = 'blur(3px)'; destello(g, 0, 0, S * .46, [255, 230, 190], .8, .07); g.filter = 'none';
  destello(g, 0, 0, S * .44, [255, 248, 232], 1, .05); destello(g, 0, 0, S * .16, [255, 255, 255], 1, .3);
  const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; return tx;
}

export function makeRuna(canvas, { reducido = false } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, premultipliedAlpha: true });
  renderer.setClearColor(0x000000, 0);
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, .1, 50); cam.position.set(0, 0, 4.2);
  const runa = new THREE.Group(); scene.add(runa);
  const S = Math.min(1536, (renderer.capabilities.maxTextureSize || 2048));
  const mat = (map, op = 1) => new THREE.MeshBasicMaterial({ map, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false });
  // capa: [nombre, z (profundidad), velocidad (rad/s), escala, opacidad]
  const CAPAS = [['interior', -.12, .055, .98, .9], ['puntos', -.06, -.03, 1, .9], ['hexagrama', 0, .018, 1, 1], ['oro', .05, -.012, 1, 1], ['exterior', .1, .008, 1.02, 1]];
  const planos = CAPAS.map(([n, z, v, s, op]) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat(capa(n === 'exterior' ? S : Math.round(S * .9), DIBUJOS[n]), op));
    m.position.z = z; m.scale.setScalar(s); m.userData = { v, op }; runa.add(m); return m;
  });
  // destellos cardinales
  const tD = texDestello(); const cards = [0, 1, 2, 3].map((i) => {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tD, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
    const a = i * Math.PI / 2 + Math.PI / 2, r = i % 2 ? 1 : .96; sp.position.set(Math.cos(a) * r, Math.sin(a) * r, .14); sp.scale.setScalar(i % 2 ? .3 : .26); sp.userData.f = i * 1.7; runa.add(sp); return sp;
  });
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

  let W = 1, H = 1, t = 0, last = 0, raf = 0, on = false, look = { x: 0, y: 0 }, lx = 0, ly = 0, pulso = 0;
  function fit() {
    const r = canvas.getBoundingClientRect(); if (!r.width) return;
    const q = Math.min(2, devicePixelRatio || 1); W = r.width; H = r.height;
    renderer.setPixelRatio(q); renderer.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix();
    // la runa ocupa todo el ancho del lienzo
    const ancho = 2 * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)) * cam.position.z * cam.aspect; runa.scale.setScalar(ancho / 2.12);
    polvo.material.uniforms.uPx.value = q * Math.min(W, H) / 360;
  }
  function frame(now) {
    raf = on ? requestAnimationFrame(frame) : 0;
    const dt = Math.min(.05, (now - (last || now)) / 1000); last = now; t += reducido ? dt * .25 : dt;
    planos.forEach((m) => { m.rotation.z += m.userData.v * dt * (reducido ? .25 : 1) * (1 + pulso * 6); });
    // respiración: la runa sube y baja su brillo, y cada capa late un poco desfasada
    planos.forEach((m, i) => { m.material.opacity = m.userData.op * (.82 + .18 * Math.sin(t * .9 + i * 1.3)) * (1 + pulso * .6); });
    cards.forEach((s) => { const k = .75 + .25 * Math.sin(t * 1.6 + s.userData.f) + pulso; s.material.opacity = Math.min(1, k); s.material.rotation = Math.sin(t * .4 + s.userData.f) * .08; });
    pulso *= Math.pow(.2, dt);
    // inclinación 3D: idle lento + el dedo / giroscopio
    lx += (look.x - lx) * Math.min(1, dt * 3); ly += (look.y - ly) * Math.min(1, dt * 3);
    runa.rotation.x = .1 * Math.sin(t * .35) - ly * .3; runa.rotation.y = .08 * Math.cos(t * .27) + lx * .3;
    polvo.material.uniforms.uT.value = t;
    renderer.render(scene, cam);
  }
  const ro = new ResizeObserver(fit); ro.observe(canvas); fit();
  return {
    play() { if (on) return; on = true; last = 0; fit(); raf = requestAnimationFrame(frame); },
    pause() { on = false; cancelAnimationFrame(raf); raf = 0; },
    look(o) { look = { x: Math.max(-1, Math.min(1, o.x || 0)), y: Math.max(-1, Math.min(1, o.y || 0)) }; },
    pulso(k = 1) { pulso = Math.min(1.5, pulso + k); },
    fit,
  };
}
