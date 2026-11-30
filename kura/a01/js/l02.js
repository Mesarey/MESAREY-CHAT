// L02 · Horóscopo: pantalla completa sobre el mundo de Alaira (se abre desde «Horóscopo» en el carrusel de la L01).
// Capas con paralaje: cielo (lejos), aurora (aparte, para animarla), nubes del frente (cerca).
// Media rueda zodiacal interactiva: se arrastra con el dedo y se acomoda en el signo más cercano; empieza en el
// signo de la persona (fecha de nacimiento de A08). Debajo: signo, fechas, tu fecha de nacimiento, Hoy · Semana · Mes,
// la lectura del periodo y los accesos a Por área (L02.02, en l022.js) y Compatibilidad (L02.03, en l023.js).
import { GLIFOS, signoDe } from './signos.js';
import { setupL023 } from './l023.js';
import { areasDe, montaAreas, detalleArea } from './l022.js';
import { setupPop, setupL024, guardados, estadoGuardar, guardaLectura } from './l024.js';
import { setupL021 } from './l021.js';

const ORDEN = ['aries', 'tauro', 'geminis', 'cancer', 'leo', 'virgo', 'libra', 'escorpio', 'sagitario', 'capricornio', 'acuario', 'piscis'];
const NOMBRE = {
  es: ['Aries', 'Tauro', 'Géminis', 'Cáncer', 'Leo', 'Virgo', 'Libra', 'Escorpio', 'Sagitario', 'Capricornio', 'Acuario', 'Piscis'],
  en: ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'],
};
const RANGO = {
  es: ['21 mar – 19 abr', '20 abr – 20 may', '21 may – 20 jun', '21 jun – 22 jul', '23 jul – 22 ago', '23 ago – 22 sep', '23 sep – 22 oct', '23 oct – 21 nov', '22 nov – 21 dic', '22 dic – 19 ene', '20 ene – 18 feb', '19 feb – 20 mar'],
  en: ['Mar 21 – Apr 19', 'Apr 20 – May 20', 'May 21 – Jun 20', 'Jun 21 – Jul 22', 'Jul 23 – Aug 22', 'Aug 23 – Sep 22', 'Sep 23 – Oct 22', 'Oct 23 – Nov 21', 'Nov 22 – Dec 21', 'Dec 22 – Jan 19', 'Jan 20 – Feb 18', 'Feb 19 – Mar 20'],
};
// Lecturas sencillas (versión inicial): se elige una por signo y por día / semana / mes, siempre la misma en ese periodo.
const LECTURAS = {
  hoy: [
    ['Tu impulso te acerca a una oportunidad valiosa. Confía en tu visión y da un paso.', 'Your drive brings you closer to a valuable chance. Trust your vision and take a step.'],
    ['Hoy, elige una cosa que merezca toda tu atención.', 'Today, choose one thing that deserves all your attention.'],
    ['Una conversación sincera aclara lo que venías sintiendo.', 'An honest conversation clears up what you have been feeling.'],
    ['Escucha tu calma: ahí está la respuesta que buscas.', 'Listen to your calm: the answer you seek is there.'],
    ['Un pequeño gesto de cuidado cambia el tono de tu día.', 'A small act of care changes the tone of your day.'],
    ['Tu creatividad está despierta; dale forma a una idea.', 'Your creativity is awake; give shape to an idea.'],
    ['Suelta lo que no depende de ti y avanza ligero.', 'Let go of what is not up to you and move on lightly.'],
    ['Alguien cercano valora más de lo que dice tu presencia.', 'Someone close values your presence more than they say.'],
  ],
  semana: [
    ['Semana para ordenar prioridades: menos ruido, más intención.', 'A week to sort priorities: less noise, more intention.'],
    ['Los vínculos se fortalecen cuando compartes lo que sientes.', 'Bonds grow stronger when you share what you feel.'],
    ['Un proyecto toma fuerza a mitad de semana; mantén el ritmo.', 'A project gains strength midweek; keep the rhythm.'],
    ['Descansa sin culpa: tu energía vuelve con más claridad.', 'Rest without guilt: your energy returns clearer.'],
    ['Buen momento para aprender algo nuevo y salir de la rutina.', 'A good time to learn something new and break the routine.'],
    ['Tu intuición te guía mejor que cualquier plan rígido.', 'Your intuition guides you better than any rigid plan.'],
  ],
  mes: [
    ['Un mes de crecimiento tranquilo: siembra hoy lo que quieres cosechar.', 'A month of quiet growth: sow today what you want to reap.'],
    ['Cerrar ciclos te abre espacio para algo más alineado contigo.', 'Closing cycles makes room for something more aligned with you.'],
    ['Tu constancia se nota; el reconocimiento llega a su tiempo.', 'Your consistency shows; recognition comes in its time.'],
    ['Mes para cuidar tu cuerpo y escuchar lo que te pide.', 'A month to care for your body and listen to what it asks.'],
    ['Nuevas personas traen ideas frescas; ábrete a conocerlas.', 'New people bring fresh ideas; open up to meeting them.'],
  ],
};
// estrellas que titilan: [x, y, brillo] en porcentaje del arte (las más brillantes del cielo)
const TITILAN = [[4.81, 2.14, 208], [11.53, 0.39, 205], [19.12, 2.27, 208], [27.31, 2.14, 207], [46.53, 3.75, 201], [45.28, 0.86, 201], [64.49, 1.56, 207], [50.32, 3.72, 203], [78.94, 0.62, 208], [66.81, 0.36, 208], [84.21, 4.01, 208], [90.23, 2.71, 203], [5.19, 8.49, 201], [7.27, 6.48, 199], [32.59, 11.43, 198], [18.1, 9.19, 197], [43.01, 11.17, 198], [49.58, 8.23, 197], [65.42, 10.26, 201], [59.03, 6.61, 199], [76.02, 8.2, 205], [71.53, 9.11, 203], [95.32, 6.85, 202], [98.66, 7.53, 198], [7.59, 13.31, 199], [12.78, 13.2, 190], [27.36, 16.15, 198], [28.1, 16.33, 194], [37.55, 17.11, 200], [36.16, 14.95, 199], [50.93, 16.8, 198], [55.93, 16.54, 196], [70.6, 14.45, 198], [71.2, 16.17, 197], [83.7, 12.55, 198], [98.98, 18.31, 185], [3.84, 19.45, 197], [16.02, 21.64, 193], [19.31, 22.34, 193], [33.24, 22.97, 193], [34.03, 20.81, 195], [40.51, 20.65, 190], [66.06, 18.62, 183], [63.01, 21.59, 180], [75.79, 19.19, 186], [71.81, 18.78, 180], [98.7, 21.64, 195], [93.8, 19.19, 191], [10.83, 25.86, 188], [2.92, 26.33, 184], [21.62, 26.17, 188], [17.08, 25.91, 188], [37.5, 25.21, 190], [43.66, 25.44, 173], [65.46, 27.19, 168], [63.38, 26.56, 165], [76.34, 27.19, 178], [76.34, 26.85, 173], [89.12, 25.7, 189], [88.61, 26.77, 186]];
const PASO = 14.4;    // grados entre signos en la media rueda (11 visibles, como el diseño)
const VISIBLE = 80;  // se dibujan los signos hasta ±112° del centro (abajo los tapan las nubes)
const CX = 200, CY = 232, R_OUT = 186, R_IN = 124, R_GLIFO = 155;

const hash = (s) => { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
const periodo = (p) => {
  const d = new Date();
  if (p === 'hoy') return d.toISOString().slice(0, 10);
  if (p === 'mes') return `${d.getFullYear()}-${d.getMonth()}`;
  const s = new Date(d); s.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return `s${s.toISOString().slice(0, 10)}`;
};

export function setupL02({ $, t, lang, sfx, motion, toast }) {
  const root = $('l02'), arco = $('l02-arco'), signosG = $('l02-signos'), divs = $('l02-divs');
  const L = () => (lang() === 'en' ? 'en' : 'es');
  let sel = 8, off = 8, per = 'hoy', abierta = false, area = false;
  const pop = setupPop({ $, sfx });
  const perTxt = () => t(per === 'hoy' ? 'l02Hoy' : per === 'semana' ? 'l02Semana' : 'l02Mes');
  // L02.02: al tocar un área se abre su lectura completa en la hoja emergente
  const pintaArea = montaAreas($('l022-lista'), (d) => { if (!d) return; sfx?.('tap'); pop.abre(detalleArea(d, { t, sub: `${NOMBRE[L()][sel]} · ${perTxt()}` })); });
  let entradaH = null;

  // destellos: cada estrella brillante del cielo late a su ritmo; las más fuertes con cruz de luz
  $('l02-titilan').innerHTML = TITILAN.map(([x, y, v], i) => {
    const t = (3 + (v - 35) / 45).toFixed(1), d = (2.4 + ((i * 37) % 23) / 10).toFixed(1), de = (-((i * 53) % 40) / 10).toFixed(1);
    return `<i class="${v > 170 && i % 4 === 0 ? 'c' : ''}" style="left:${x}%;top:${y}%;--t:${t}px;--d:${d}s;--de:${de}s"></i>`;
  }).join('');

  // glifos de la rueda (uno por signo; su posición se recalcula al girar)
  signosG.innerHTML = ORDEN.map((id, i) => `<g class="l02-g" data-i="${i}"><g class="l02-gi">${GLIFOS[id]}</g></g>`).join('');
  const glifos = [...signosG.children];

  const pintaRueda = () => {
    // divisores entre signos: giran con la rueda y se desvanecen hacia el horizonte
    const fr = off - Math.round(off); let h = '';
    for (let k = -6; k <= 6; k++) {
      const ang = (k - fr) * PASO + PASO / 2; if (Math.abs(ang) > 80) continue;
      const r = (ang - 90) * Math.PI / 180, c = Math.cos(r), sn = Math.sin(r), op = Math.abs(ang) < PASO ? 1 : .8;
      h += `<line x1="${(CX + c * R_IN).toFixed(1)}" y1="${(CY + sn * R_IN).toFixed(1)}" x2="${(CX + c * R_OUT).toFixed(1)}" y2="${(CY + sn * R_OUT).toFixed(1)}" style="opacity:${op.toFixed(2)}"/>`;
    }
    divs.innerHTML = h;
    glifos.forEach((g, i) => {
      let d = ((i - off) % 12 + 18) % 12 - 6;             // distancia en signos, de -6 a 6
      const a = d * PASO, vis = Math.abs(a) <= VISIBLE;
      const rad = (a - 90) * Math.PI / 180, x = CX + Math.cos(rad) * R_GLIFO, y = CY + Math.sin(rad) * R_GLIFO;
      g.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)})`);
      g.style.opacity = vis ? Math.max(0, 1 - Math.max(0, Math.abs(a) - 70) / 12) : 0;
      g.classList.toggle('on', Math.round(off) % 12 === i || (Math.round(off) % 12 + 12) % 12 === i);
    });
  };

  const pintaTexto = () => {
    const l = L(), i = sel;
    $('l02-nombre').textContent = NOMBRE[l][i];
    $('l02-rango').textContent = RANGO[l][i];
    let iso = ''; try { iso = localStorage.getItem('kura.nacimiento') || ''; } catch {}
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
    const nac = $('l02-nac');
    if (m) {
      const f = new Date(+m[1], +m[2] - 1, +m[3]).toLocaleDateString(l === 'en' ? 'en-US' : 'es-MX', { day: 'numeric', month: 'short', year: 'numeric' }).replace('.', '');
      nac.textContent = t('l02Nacimiento').replace('{f}', f); nac.hidden = false;
    } else nac.hidden = true;
    const lista = LECTURAS[per], k = hash(`${ORDEN[i]}|${periodo(per)}`) % lista.length;
    $('l02-titulo-card').textContent = t(per === 'hoy' ? 'l02Hoy' : per === 'semana' ? 'l02Semana' : 'l02Mes');
    $('l02-texto').textContent = lista[k][l === 'en' ? 1 : 0];
    $('l02-ver').textContent = t(per === 'hoy' ? 'l02VerDia' : per === 'semana' ? 'l02VerSemana' : 'l02VerMes');
    // guardar la lectura del periodo (marcador en la tarjeta)
    entradaH = { clave: `h|${ORDEN[i]}|${per}|${periodo(per)}`, tipo: 'horoscopo', titulo: `${NOMBRE[l][i]} · ${perTxt()}`, sub: RANGO[l][i], bloques: [{ p: $('l02-texto').textContent }] };
    estadoGuardar($('l02-marca'), guardados.existe(entradaH.clave), t, { icono: true });
    // L02.02 · Por área: el nombre del signo y sus cuatro tarjetas siguen a la rueda y al periodo
    $('l022-nombre').textContent = NOMBRE[l][i];
    pintaArea(areasDe(ORDEN[i], `${per}|${periodo(per)}`, l, t), t);
  };

  // arrastre: girar la media rueda con el dedo (o el cursor) y acomodarse en el signo más cercano
  let drag = null;
  arco.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, o: off, moved: false }; arco.setPointerCapture(e.pointerId); arco.classList.add('girando'); });
  arco.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x; if (Math.abs(dx) > 3) drag.moved = true;
    off = drag.o - dx / (arco.getBoundingClientRect().width / 9);
    const n = ((Math.round(off) % 12) + 12) % 12; if (n !== sel) { sel = n; navigator.vibrate?.(6); sfx?.('tap'); pintaTexto(); }
    pintaRueda();
  });
  const suelta = (e) => {
    if (!drag) return;
    // un toque sin arrastre sobre un signo lo lleva al centro
    if (!drag.moved) {
      const g = e.target.closest?.('.l02-g'); if (g) { const i = +g.dataset.i; let d = ((i - off) % 12 + 18) % 12 - 6; off += d; }
    }
    drag = null; arco.classList.remove('girando'); acomoda();
  };
  arco.addEventListener('pointerup', suelta); arco.addEventListener('pointercancel', suelta);
  const acomoda = (meta = Math.round(off)) => {
    const de = off, t0 = performance.now();
    const paso = (now) => {
      const k = Math.min(1, (now - t0) / 380), e = 1 - Math.pow(1 - k, 3);
      off = de + (meta - de) * e; pintaRueda();
      if (k < 1 && !motion?.reduced) requestAnimationFrame(paso); else { off = meta; sel = ((meta % 12) + 12) % 12; pintaRueda(); pintaTexto(); }
    };
    requestAnimationFrame(paso);
  };
  // flechas a los lados del nombre: un signo a la izquierda o a la derecha, con el mismo giro suave
  let giroT = 0;
  const gira = (d) => {
    const meta = Math.round(off) + d; sel = ((meta % 12) + 12) % 12;
    navigator.vibrate?.(6); sfx?.('tap'); pintaTexto(); acomoda(meta);
  };
  root.querySelectorAll('[data-gira]').forEach((b) => b.addEventListener('click', () => {
    const now = performance.now(); if (now - giroT < 120) return; giroT = now; gira(+b.dataset.gira);
  }));
  arco.addEventListener('keydown', (e) => {
    const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!d) return;
    e.preventDefault(); off = Math.round(off) + d; sel = ((off % 12) + 12) % 12; sfx?.('tap'); pintaRueda(); pintaTexto();
  });

  // Hoy · Semana · Mes
  root.querySelectorAll('.l02-tab').forEach((b) => b.addEventListener('click', () => {
    per = b.dataset.per; sfx?.('tap');
    root.querySelectorAll('.l02-tab').forEach((x) => x.setAttribute('aria-selected', String(x === b)));
    const c = $('l02-card'); c.classList.remove('cambia'); void c.offsetWidth; c.classList.add('cambia');
    const a = $('l022'); a.classList.remove('cambia'); void a.offsetWidth; a.classList.add('cambia');
    pintaTexto();
  }));
  $('l02-marca').addEventListener('click', () => { if (entradaH) guardaLectura($('l02-marca'), entradaH, { t, sfx, toast, icono: true }); });
  // L02.04 · Guardados
  const g24 = setupL024({ $, t, lang, sfx, toast, pop, volver: () => { g24.cerrar(); } });
  const cuenta = () => { const n = guardados.lista().length, b = $('l02-guardados-n'); b.textContent = n > 99 ? '99+' : String(n); b.hidden = !n; if (entradaH) estadoGuardar($('l02-marca'), guardados.existe(entradaH.clave), t, { icono: true }); };
  document.addEventListener('kura:guardados', cuenta); cuenta();
  // L02.01 · Mi día / semana / mes: la lectura completa del periodo elegido
  const dia = setupL021({ $, t, sfx, toast });
  const datosDia = () => ({ id: ORDEN[sel], nombre: NOMBRE[L()][sel], per, clave: `${per}|${periodo(per)}`, l: L() });
  $('l02-ver').addEventListener('click', () => { sfx?.('tap'); dia.abrir(datosDia()); });
  // L02.03 · Compatibilidad: tu signo (de tu fecha de nacimiento; si no hay, el de la rueda) con otro
  const tuSigno = () => { let iso = ''; try { iso = localStorage.getItem('kura.nacimiento') || ''; } catch {} const s = signoDe(iso); return s ? ORDEN.indexOf(s.id) : sel; };
  const compat = setupL023({ $, t, lang, sfx, toast, nombre: (i) => NOMBRE[L()][i], tuSigno });
  root.querySelectorAll('.l02-acc button').forEach((b) => b.addEventListener('click', () => {
    sfx?.('tap');
    if (b.dataset.acc === 'compat') compat.abrir(); else if (b.dataset.acc === 'guardados') g24.abrir(); else abrirArea();
  }));
  // L02.02 · Por área
  const abrirArea = () => {
    area = true; pintaTexto(); root.classList.add('en-area'); $('l02-h').textContent = t('l02Area');
    const a = $('l022'); a.classList.remove('entra'); void a.offsetWidth; a.classList.add('entra');
    if (location.hash !== '#l02.02') history.replaceState(null, '', '#l02.02');
  };
  const cerrarArea = () => {
    if (!area) return; area = false; root.classList.remove('en-area'); $('l02-h').textContent = t('l01Horoscopo');
    if (location.hash === '#l02.02') history.replaceState(null, '', '#l02');
  };

  // abrir / cerrar
  const alSigno = () => {
    let iso = ''; try { iso = localStorage.getItem('kura.nacimiento') || ''; } catch {}
    const s = signoDe(iso); sel = s ? ORDEN.indexOf(s.id) : 8; off = sel;
  };
  const abrir = () => {
    // si ya está abierto (por ejemplo desde L02.02 o L02.03), vuelve a la L02 principal sin encimar las sub-páginas
    if (abierta) { pop.cierra(); compat.cerrar(); cerrarArea(); dia.cerrar(); g24.cerrar(); if (location.hash !== '#l02') history.replaceState(null, '', '#l02'); return; }
    abierta = true; alSigno(); per = 'hoy';
    root.querySelectorAll('.l02-tab').forEach((x) => x.setAttribute('aria-selected', String(x.dataset.per === 'hoy')));
    pintaRueda(); pintaTexto(); root.hidden = false; void root.offsetWidth; root.classList.add('abierta');
    document.body.classList.add('en-l02');
    if (location.hash !== '#l02') history.replaceState(null, '', '#l02');
  };
  const cerrar = () => {
    if (!abierta) return; pop.cierra(); compat.cerrar(); cerrarArea(); dia.cerrar(); g24.cerrar(); abierta = false; sfx?.('closeLegal'); root.classList.remove('abierta'); document.body.classList.remove('en-l02'); if (location.hash === '#l02') history.replaceState(null, '', '#l01');
    setTimeout(() => { if (!abierta) root.hidden = true; }, motion?.reduced ? 0 : 420);
  };
  // «Atrás» y Escape: primero cierran el selector de signo, luego Compatibilidad y al final el Horóscopo
  const atras = () => {
    if (pop.abierta()) { sfx?.('closeLegal'); pop.cierra(); return; }
    if (compat.hojaAbierta()) { sfx?.('closeLegal'); compat.cerrarHoja(); return; }
    if (compat.activa()) { sfx?.('closeLegal'); compat.cerrar(); return; }
    if (area) { sfx?.('closeLegal'); cerrarArea(); return; }
    if (dia.activa()) { sfx?.('closeLegal'); dia.cerrar(); return; }
    if (g24.activa()) { sfx?.('closeLegal'); g24.cerrar(); return; }
    cerrar();
  };
  $('l02-atras').addEventListener('click', atras);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && abierta && !document.querySelector('dialog[open]')) atras(); });
  document.addEventListener('kura:lang', () => { if (abierta) pintaTexto(); if (area) $('l02-h').textContent = t('l02Area'); if (dia.activa()) dia.pinta(datosDia()); });

  return {
    abrir, cerrar, abierta: () => abierta,
    /** abre L02.03 · Compatibilidad (abre antes el Horóscopo si hace falta) */
    compat() { abrir(); compat.abrir(); },
    /** abre L02.04 · Guardados */
    guardados() { abrir(); g24.abrir(); },
    /** abre L02.01 · Mi día (o la semana / el mes elegidos) */
    dia() { abrir(); dia.abrir(datosDia()); },
    /** abre L02.02 · Por área */
    area() { abrir(); compat.cerrar(); abrirArea(); },
    /** paralaje: n = [-1..1, -1..1] (cursor o giroscopio) */
    look([x, y]) { root.style.setProperty('--px', x.toFixed(3)); root.style.setProperty('--py', y.toFixed(3)); },
  };
}
