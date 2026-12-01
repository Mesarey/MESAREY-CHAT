// L02 · Horóscopo: pantalla completa sobre el mundo de Alaira (se abre desde «Horóscopo» en el carrusel de la L01).
// Capas con paralaje: cielo (lejos), aurora (aparte, para animarla), nubes del frente (cerca).
// Media rueda zodiacal interactiva: se arrastra con el dedo y se acomoda en el signo más cercano; empieza en el
// signo de la persona (fecha de nacimiento de A08). Debajo: signo, fechas, tu fecha de nacimiento, Hoy · Semana · Mes,
// la lectura del periodo y los accesos a Por área (L02.02, en l022.js) y Compatibilidad (L02.03, en l023.js).
import { GLIFOS, signoDe } from './signos.js';
import { setupL023 } from './l023.js';
import { areasDeLectura, montaAreas, detalleArea } from './l022.js';
import { lectura, etiquetaPeriodo } from './horoscopo.js';
import { setupPop, setupL024, guardados, estadoGuardar, guardaLectura } from './l024.js';
import { setupL021 } from './l021.js';
import { fundido } from './fundido.js';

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
// estrellas que titilan: [x, y, brillo] en porcentaje del arte (las más brillantes del cielo)
const TITILAN = [[4.81, 2.14, 208], [11.53, 0.39, 205], [19.12, 2.27, 208], [27.31, 2.14, 207], [46.53, 3.75, 201], [45.28, 0.86, 201], [64.49, 1.56, 207], [50.32, 3.72, 203], [78.94, 0.62, 208], [66.81, 0.36, 208], [84.21, 4.01, 208], [90.23, 2.71, 203], [5.19, 8.49, 201], [7.27, 6.48, 199], [32.59, 11.43, 198], [18.1, 9.19, 197], [43.01, 11.17, 198], [49.58, 8.23, 197], [65.42, 10.26, 201], [59.03, 6.61, 199], [76.02, 8.2, 205], [71.53, 9.11, 203], [95.32, 6.85, 202], [98.66, 7.53, 198], [7.59, 13.31, 199], [12.78, 13.2, 190], [27.36, 16.15, 198], [28.1, 16.33, 194], [37.55, 17.11, 200], [36.16, 14.95, 199], [50.93, 16.8, 198], [55.93, 16.54, 196], [70.6, 14.45, 198], [71.2, 16.17, 197], [83.7, 12.55, 198], [98.98, 18.31, 185], [3.84, 19.45, 197], [16.02, 21.64, 193], [19.31, 22.34, 193], [33.24, 22.97, 193], [34.03, 20.81, 195], [40.51, 20.65, 190], [66.06, 18.62, 183], [63.01, 21.59, 180], [75.79, 19.19, 186], [71.81, 18.78, 180], [98.7, 21.64, 195], [93.8, 19.19, 191], [10.83, 25.86, 188], [2.92, 26.33, 184], [21.62, 26.17, 188], [17.08, 25.91, 188], [37.5, 25.21, 190], [43.66, 25.44, 173], [65.46, 27.19, 168], [63.38, 26.56, 165], [76.34, 27.19, 178], [76.34, 26.85, 173], [89.12, 25.7, 189], [88.61, 26.77, 186]];
const PASO = 14.4;    // grados entre signos en la media rueda (11 visibles, como el diseño)
const VISIBLE = 80;  // se dibujan los signos hasta ±112° del centro (abajo los tapan las nubes)
const CX = 200, CY = 232, R_OUT = 186, R_IN = 124, R_GLIFO = 155;

export function setupL02({ $, t, lang, sfx, motion, toast }) {
  const root = $('l02'), arco = $('l02-arco'), signosG = $('l02-signos'), divs = $('l02-divs');
  const L = () => (lang() === 'en' ? 'en' : 'es');
  let sel = 8, off = 8, per = 'hoy', abierta = false, area = false, tapaT = 0;
  const pop = setupPop({ $, sfx });
  const perTxt = () => t(per === 'hoy' ? 'l02Hoy' : per === 'semana' ? 'l02Semana' : 'l02Mes');
  // L02.02: al tocar un área se abre su lectura completa en la hoja emergente
  const pintaArea = montaAreas($('l022-lista'), (d) => { if (!d) return; sfx?.('l02Categoria'); pop.abre(detalleArea(d, { t, sub: `${NOMBRE[L()][sel]} · ${etiquetaPeriodo(per, L())}`, sfx, toast, nombre: NOMBRE[L()][sel] })); });
  let entradaH = null;

  // destellos: cada estrella brillante del cielo late a su ritmo; las más fuertes con cruz de luz
  $('l02-titilan').innerHTML = TITILAN.map(([x, y, v], i) => {
    const t = (3 + (v - 35) / 45).toFixed(1), d = (2.4 + ((i * 37) % 23) / 10).toFixed(1), de = (-((i * 53) % 40) / 10).toFixed(1);
    return `<i class="${v > 170 && i % 4 === 0 ? 'c' : ''}" style="left:${x}%;top:${y}%;--t:${t}px;--d:${d}s;--de:${de}s"></i>`;
  }).join('');

  // glifos de la rueda (uno por signo; su posición se recalcula al girar)
  signosG.innerHTML = ORDEN.map((id, i) => `<g class="l02-g" data-i="${i}"><g class="l02-gi">${GLIFOS[id]}</g></g>`).join('');
  // tu signo (el de tu perfil)
  const miSigno = () => { let iso = ''; try { iso = localStorage.getItem('kura.nacimiento') || ''; } catch {} const s = signoDe(iso); return s ? ORDEN.indexOf(s.id) : -1; };
  let mio = miSigno();
  const glifos = [...signosG.children];

  // 13 divisores creados una sola vez; en cada cuadro solo cambian sus coordenadas (antes se reconstruían con innerHTML)
  const NS = 'http://www.w3.org/2000/svg';
  const lineas = Array.from({ length: 13 }, () => divs.appendChild(document.createElementNS(NS, 'line')));
  // tu signo, cuando no está enfrente: su casilla se marca como la elegida pero más tenue (relleno, borde interior y lados)
  const mioG = divs.parentNode.insertBefore(document.createElementNS(NS, 'g'), divs);
  mioG.setAttribute('class', 'l02-mio');
  mioG.innerHTML = '<path class="l02-mio-f"/><path class="l02-mio-in"/><path class="l02-mio-l"/>';
  const [mioF, mioIn, mioL] = mioG.children;
  const pt = (ang, r) => { const t = (ang - 90) * Math.PI / 180; return `${(CX + Math.cos(t) * r).toFixed(1)} ${(CY + Math.sin(t) * r).toFixed(1)}`; };
  const pintaMio = (a, ver) => {
    mioG.classList.toggle('ver', ver); if (!ver) return;
    const a0 = a - PASO / 2, a1 = a + PASO / 2;
    mioF.setAttribute('d', `M${pt(a0, R_OUT)} A${R_OUT} ${R_OUT} 0 0 1 ${pt(a1, R_OUT)} L${pt(a1, R_IN)} A${R_IN} ${R_IN} 0 0 0 ${pt(a0, R_IN)}Z`);
    mioIn.setAttribute('d', `M${pt(a0, R_IN)} A${R_IN} ${R_IN} 0 0 1 ${pt(a1, R_IN)}`);
    mioL.setAttribute('d', `M${pt(a0, R_OUT)} L${pt(a0, R_IN)} M${pt(a1, R_OUT)} L${pt(a1, R_IN)}`);
  };
  const pintaRueda = () => {
    // divisores entre signos: giran con la rueda y se desvanecen hacia el horizonte
    const fr = off - Math.round(off);
    lineas.forEach((ln, n) => {
      const ang = (n - 6 - fr) * PASO + PASO / 2;
      if (Math.abs(ang) > 80) { ln.style.display = 'none'; return; }
      const r = (ang - 90) * Math.PI / 180, c = Math.cos(r), sn = Math.sin(r);
      ln.style.display = ''; ln.style.opacity = Math.abs(ang) < PASO ? 1 : .8;
      ln.setAttribute('x1', (CX + c * R_IN).toFixed(1)); ln.setAttribute('y1', (CY + sn * R_IN).toFixed(1));
      ln.setAttribute('x2', (CX + c * R_OUT).toFixed(1)); ln.setAttribute('y2', (CY + sn * R_OUT).toFixed(1));
    });
    // en el eje: estrella que gira si el signo de enfrente es el tuyo; si no, la bolita de siempre
    root.classList.toggle('es-mio', ((Math.round(off) % 12) + 12) % 12 === mio);
    if (mio < 0) mioG.classList.remove('ver');
    glifos.forEach((g, i) => {
      let d = ((i - off) % 12 + 18) % 12 - 6;             // distancia en signos, de -6 a 6
      const a = d * PASO, vis = Math.abs(a) <= VISIBLE;
      const rad = (a - 90) * Math.PI / 180, x = CX + Math.cos(rad) * R_GLIFO, y = CY + Math.sin(rad) * R_GLIFO;
      g.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)})`);
      g.style.opacity = vis ? Math.max(0, 1 - Math.max(0, Math.abs(a) - 70) / 12) : 0;
      g.classList.toggle('on', ((Math.round(off) % 12) + 12) % 12 === i);
      g.classList.toggle('mio', i === mio);
      if (i === mio) pintaMio(a, vis && !g.classList.contains('on'));
    });
  };

  // nombre, fechas y nacimiento: baratos, se pintan al instante mientras giras
  const pintaNombre = () => {
    const l = L(), i = sel;
    $('l02-nombre').textContent = NOMBRE[l][i];
    $('l02-rango').textContent = RANGO[l][i];
    $('l022-nombre').textContent = NOMBRE[l][i];
    let iso = ''; try { iso = localStorage.getItem('kura.nacimiento') || ''; } catch {}
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso), nac = $('l02-nac');
    // la fecha de nacimiento solo se muestra si estás viendo tu propio signo
    const tuyo = m && signoDe(iso)?.id === ORDEN[i];
    if (tuyo) {
      const f = new Date(+m[1], +m[2] - 1, +m[3]).toLocaleDateString(l === 'en' ? 'en-US' : 'es-MX', { day: 'numeric', month: 'short', year: 'numeric' }).replace('.', '');
      nac.textContent = t('l02Nacimiento').replace('{f}', f); nac.hidden = false;
    } else nac.hidden = true;
  };
  // lectura del signo y periodo (horoscopo.js): tarjeta, cuatro áreas y estado del marcador
  let lecturaActual = null;
  const pintaLectura = () => {
    const l = L(), i = sel, r = lectura(i, per, l); lecturaActual = r;
    $('l02-titulo-card').textContent = perTxt();
    $('l02-texto').textContent = r.resumen;
    // la fecha del periodo, para no perder la noción del tiempo
    const cuando = etiquetaPeriodo(per, l); $('l02-fecha').textContent = cuando; $('l022-fecha').textContent = cuando;
    // el cielo en una línea: fecha especial, Luna y temporada (Hoy) o lunas del periodo; el detalle está en Mi día
    const fc = (x) => new Date(x + 'T12:00:00').toLocaleDateString(l === 'en' ? 'en-US' : 'es-MX', { day: 'numeric', month: 'short' }).replace('.', '');
    const cielo = r.cielo.filter((c) => per === 'hoy' || c.tipo !== 'temporada').map((c) => c.titulo + (c.tipo === 'luna' && per !== 'hoy' ? ` ${fc(c.fecha)}` : ''));
    if (r.especial) cielo.unshift(r.especial.titulo);
    $('l02-cielo').textContent = cielo.join(' · ');
    $('l02-ver').textContent = t(per === 'hoy' ? 'l02VerDia' : per === 'semana' ? 'l02VerSemana' : 'l02VerMes');
    // guardar por id estable, con copia del texto y su revisión
    entradaH = { clave: r.id, tipo: 'horoscopo', titulo: `${NOMBRE[l][i]} · ${perTxt()}`, sub: `${r.titulo} · ${cuando}`, revision: r.revision, bloques: [{ p: r.resumen }] };
    estadoGuardar($('l02-marca'), guardados.existe(entradaH.clave), t, { icono: true });
    pintaArea(areasDeLectura(r, l, t), t);
  };
  const pintaTexto = () => { pintaNombre(); pintaLectura(); };
  // los accesos (Por área, Compatibilidad, Guardados) van siempre debajo de la tarjeta, mida lo que mida su texto
  const acc = root.querySelector('.l02-acc'), card = $('l02-card');
  const acomodaAcc = () => {
    const hud = root.querySelector('.l02-hud'), h = hud.clientHeight; if (!h) return;
    const fin = card.offsetTop + card.offsetHeight, gap = Math.max(8, h * .012);
    acc.style.top = `${Math.max(h * .826, fin + gap)}px`;
  };
  new ResizeObserver(acomodaAcc).observe(card);
  // mientras se arrastra, la lectura se actualiza en el siguiente respiro (no en cada signo que pasa)
  let lecturaT = 0;
  const lecturaLuego = () => { clearTimeout(lecturaT); lecturaT = setTimeout(pintaLectura, 140); };

  // arrastre: girar la media rueda con el dedo (o el cursor) y acomodarse en el signo más cercano
  let drag = null;
  let rafGiro = 0;
  arco.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, o: off, moved: false, paso: arco.getBoundingClientRect().width / 9, dx: 0 }; arco.setPointerCapture(e.pointerId); arco.classList.add('girando'); });
  arco.addEventListener('pointermove', (e) => {
    if (!drag) return;
    drag.dx = e.clientX - drag.x; if (Math.abs(drag.dx) > 3) drag.moved = true;
    if (rafGiro) return;
    rafGiro = requestAnimationFrame(() => {
      rafGiro = 0; if (!drag) return;
      off = drag.o - drag.dx / drag.paso;
      const n = ((Math.round(off) % 12) + 12) % 12;
      if (n !== sel) { sel = n; navigator.vibrate?.(6); sfx?.('l02Ruleta'); pintaNombre(); lecturaLuego(); }
      pintaRueda();
    });
  });
  const suelta = (e) => {
    if (!drag) return;
    // un toque sin arrastre sobre un signo lo lleva al centro
    if (!drag.moved) {
      const g = e.target.closest?.('.l02-g'); if (g) { const i = +g.dataset.i; let d = ((i - off) % 12 + 18) % 12 - 6; off += d; if (Math.round(d)) { navigator.vibrate?.(6); sfx?.('l02Ruleta'); } }
    }
    drag = null; arco.classList.remove('girando'); acomoda();
  };
  arco.addEventListener('pointerup', suelta); arco.addEventListener('pointercancel', suelta);
  const acomoda = (meta = Math.round(off)) => {
    const de = off, t0 = performance.now();
    const paso = (now) => {
      const k = Math.min(1, (now - t0) / 380), e = 1 - Math.pow(1 - k, 3);
      off = de + (meta - de) * e; pintaRueda();
      if (k < 1 && !motion?.reduced) requestAnimationFrame(paso); else { off = meta; const n = ((meta % 12) + 12) % 12; const cambio = n !== sel || !lecturaActual || lecturaActual.signo !== ORDEN[n]; sel = n; pintaRueda(); pintaNombre(); if (cambio) { clearTimeout(lecturaT); pintaLectura(); } }
    };
    requestAnimationFrame(paso);
  };
  // flechas a los lados del nombre: un signo a la izquierda o a la derecha, con el mismo giro suave
  let giroT = 0;
  const gira = (d) => {
    const meta = Math.round(off) + d; sel = ((meta % 12) + 12) % 12;
    navigator.vibrate?.(6); sfx?.('l02Ruleta'); pintaNombre(); lecturaLuego(); acomoda(meta);
  };
  root.querySelectorAll('[data-gira]').forEach((b) => b.addEventListener('click', () => {
    const now = performance.now(); if (now - giroT < 120) return; giroT = now; gira(+b.dataset.gira);
  }));
  arco.addEventListener('keydown', (e) => {
    const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!d) return;
    e.preventDefault(); off = Math.round(off) + d; sel = ((off % 12) + 12) % 12; sfx?.('l02Ruleta'); pintaRueda(); pintaTexto();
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
  const datosDia = () => ({ i: sel, id: ORDEN[sel], nombre: NOMBRE[L()][sel], per, l: L() });
  $('l02-ver').addEventListener('click', () => { sfx?.('l02Ver'); dia.abrir(datosDia()); });
  // L02.03 · Compatibilidad: tu signo (de tu fecha de nacimiento; si no hay, el de la rueda) con otro
  const tuSigno = () => { let iso = ''; try { iso = localStorage.getItem('kura.nacimiento') || ''; } catch {} const s = signoDe(iso); return s ? ORDEN.indexOf(s.id) : sel; };
  const compat = setupL023({ $, t, lang, sfx, toast, nombre: (i) => NOMBRE[L()][i], tuSigno });
  root.querySelectorAll('.l02-acc button').forEach((b) => b.addEventListener('click', () => {
    sfx?.({ area: 'l02Area', compat: 'l023Entrar' }[b.dataset.acc] || 'tap');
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
    const s = signoDe(iso); mio = s ? ORDEN.indexOf(s.id) : -1; sel = s ? ORDEN.indexOf(s.id) : 8; off = sel;
  };
  const abrir = () => {
    // si ya está abierto (por ejemplo desde L02.02 o L02.03), vuelve a la L02 principal sin encimar las sub-páginas
    if (abierta) { pop.cierra(); compat.cerrar(); cerrarArea(); dia.cerrar(); g24.cerrar(); if (location.hash !== '#l02') history.replaceState(null, '', '#l02'); return; }
    root.scrollLeft = root.scrollTop = 0;
    abierta = true; alSigno(); per = 'hoy'; sfx?.('l02Entrar');
    root.querySelectorAll('.l02-tab').forEach((x) => x.setAttribute('aria-selected', String(x.dataset.per === 'hoy')));
    pintaRueda(); pintaTexto(); root.hidden = false; void root.offsetWidth; root.classList.add('abierta');
    document.body.classList.add('en-l02');
    // cuando el Horóscopo ya tapa todo, lo de abajo deja de dibujarse (la rueda va más fluida)
    clearTimeout(tapaT); tapaT = setTimeout(() => { if (abierta) document.dispatchEvent(new CustomEvent('kura:l02', { detail: true })); }, motion?.reduced ? 0 : 460);
    if (location.hash !== '#l02') history.replaceState(null, '', '#l02');
  };
  const cerrar = () => {
    if (!abierta) return; clearTimeout(tapaT); document.dispatchEvent(new CustomEvent('kura:l02', { detail: false })); pop.cierra(); compat.cerrar(); cerrarArea(); dia.cerrar(); g24.cerrar(); abierta = false; sfx?.('entrarMundo'); root.classList.remove('abierta'); document.body.classList.remove('en-l02'); if (location.hash === '#l02') history.replaceState(null, '', '#l01');
    setTimeout(() => { if (!abierta) root.hidden = true; }, motion?.reduced ? 0 : 420);
  };
  // «Atrás» y Escape: primero cierran el selector de signo, luego Compatibilidad y al final el Horóscopo
  const atras = () => {
    if (pop.abierta()) { sfx?.('closeLegal'); pop.cierra(); return; }
    if (compat.hojaAbierta()) { sfx?.('closeLegal'); compat.cerrarHoja(); return; }
    if (compat.activa()) { sfx?.('l02Volver'); compat.cerrar(); return; }
    if (area) { sfx?.('l02Volver'); cerrarArea(); return; }
    if (dia.activa()) { sfx?.('closeLegal'); dia.cerrar(); return; }
    if (g24.activa()) { sfx?.('l02Volver'); g24.cerrar(); return; }
    cerrar();
  };
  // mientras el Horóscopo se desvanece al cerrar, ningún toque llega a sus botones (antes podía abrir una sub-página «fantasma»)
  // fundido parejo: el Horóscopo y cada sub-página aparecen y se van con el cristal desenfocado desde el primer cuadro
  const ESTADOS = { abierta: root, 'en-dia': $('l021'), 'en-area': $('l022'), 'en-compat': $('l023'), 'en-guardados': $('l024') };
  let previo = new Set(Object.keys(ESTADOS).filter((k) => root.classList.contains(k)));
  new MutationObserver(() => {
    const ahora = new Set(Object.keys(ESTADOS).filter((k) => root.classList.contains(k)));
    for (const k of Object.keys(ESTADOS)) {
      if (ahora.has(k) === previo.has(k)) continue;
      const on = ahora.has(k);
      if (k !== 'abierta' && !ahora.has('abierta')) continue; // al cerrar el Horóscopo entero basta con su propio fundido
      fundido(ESTADOS[k], on, { dur: on ? 450 : 380, reducido: motion?.reduced });
    }
    previo = ahora;
  }).observe(root, { attributes: true, attributeFilter: ['class'] });
  root.addEventListener('click', (e) => { if (!abierta) { e.stopPropagation(); e.preventDefault(); } }, true);
  $('l02-atras').addEventListener('click', atras);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && abierta && !document.querySelector('dialog[open]')) atras(); });
  // el KURA Visor puede mover la fecha: se repinta todo lo abierto con la lectura de ese día
  document.addEventListener('kura:fecha', () => { pop.cierra(); pintaTexto(); if (dia.activa()) dia.pinta(datosDia()); compat.repinta?.(); });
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
