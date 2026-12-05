// L03 · Cartas: el tarot de Alaira (se abre desde «Cartas» en la L01).
// Fondo de cristales, runa mágica en three.js detrás de la carta (l03-runa.js), la carta con efecto 3D
// (flota, se inclina con el dedo o el giroscopio, aura y luz que recorre el borde, todo por código),
// los arcanos personales (Nacimiento y Año, método de Mary K. Greer; ver tarot/DISENO.md), Día / Mes y «Revelar carta».
import { makeRuna } from './l03-runa.js';
import { makeRevelado, reversoMes } from './l03-revelado.js';
import { makeGlobos } from './l03-globos.js';
import { SIGNIFICADO, DETALLE, ELEMENTO } from './l03-arcanos.js';
import { MAZO, CAMINOS, rangoDe, cartaDelDia, cartasDelMes, idiomaMazo } from './l03-mazo.js';
// símbolos de los elementos dibujados (los glifos alquímicos no existen en todas las fuentes)
const ELEM_SVG = { fuego: 'M12 4 20.5 19h-17Z', agua: 'M12 20 3.5 5h17Z', aire: 'M12 4 20.5 19h-17ZM6.6 13.5h10.8', tierra: 'M12 20 3.5 5h17ZM6.6 10.5h10.8' };

export const ARCANOS = {
  es: ['El Loco', 'El Mago', 'La Sacerdotisa', 'La Emperatriz', 'El Emperador', 'El Hierofante', 'Los Enamorados', 'El Carro', 'La Fuerza', 'El Ermitaño', 'La Rueda', 'La Justicia', 'El Colgado', 'La Muerte', 'La Templanza', 'El Diablo', 'La Torre', 'La Estrella', 'La Luna', 'El Sol', 'El Juicio', 'El Mundo'],
  en: ['The Fool', 'The Magician', 'The High Priestess', 'The Empress', 'The Emperor', 'The Hierophant', 'The Lovers', 'The Chariot', 'Strength', 'The Hermit', 'Wheel of Fortune', 'Justice', 'The Hanged Man', 'Death', 'Temperance', 'The Devil', 'The Tower', 'The Star', 'The Moon', 'The Sun', 'Judgement', 'The World'],
};
// Lectura del mes: cada mes tiene el color de su piedra; tiñe la carta, sus luces y sus partículas
export const MES_TEMA = [
  { hex: '#a3123a', es: 'Granate', en: 'Garnet' }, { hex: '#a463f2', es: 'Amatista', en: 'Amethyst' }, { hex: '#46d3c8', es: 'Aguamarina', en: 'Aquamarine' },
  { hex: '#dfe6ff', es: 'Diamante', en: 'Diamond' }, { hex: '#2fcf78', es: 'Esmeralda', en: 'Emerald' }, { hex: '#e07ad8', es: 'Alejandrita', en: 'Alexandrite' },
  { hex: '#ff2e6e', es: 'Rubí', en: 'Ruby' }, { hex: '#a6d936', es: 'Peridoto', en: 'Peridot' }, { hex: '#3a72ff', es: 'Zafiro', en: 'Sapphire' },
  { hex: '#ff7f5c', es: 'Ópalo de fuego', en: 'Fire opal' }, { hex: '#9cc8ee', es: 'Topacio azul', en: 'Blue topaz', sat: .5 }, { hex: '#36c6f4', es: 'Turquesa', en: 'Turquoise' },
].map((m) => {
  const n = parseInt(m.hex.slice(1), 16), r = (n >> 16) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
  const hue = d ? (mx === r ? ((g - b) / d + 6) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4) * 60 : 265, l = (mx + mn) / 2, sat = d ? d / (1 - Math.abs(2 * l - 1)) : 0;
  // el reverso es violeta (≈ 265°): se gira al tono del mes; el diamante casi sin color
  const poco = d < .3; // casi sin color (diamante): plateado
  const filtro = poco ? 'saturate(.18) brightness(1.18)' : `hue-rotate(${Math.round(hue - 265)}deg) saturate(1.15)`;
  return { ...m, hue: Math.round(hue), sat: poco ? .25 : m.sat ?? 1, filtro }; // topacio azul: azul hielo (menos saturado) para no confundirse con el zafiro
});
const ROMANO = ['0', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX', 'XXI'];
const MESES = { es: ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'], en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] };

// suma de dígitos hasta quedar en 1–22 (22 = 0, El Loco)
const reduce = (n) => { while (n > 22) n = String(n).split('').reduce((a, d) => a + +d, 0); return n === 22 ? 0 : n; };
export function arcanoNacimiento(d, m, a) { return reduce(d + m + a); }
export function arcanoAnio(d, m, anio) { return reduce(d + m + anio); }

export function setupL03({ $, t, lang, sfx: sfx0, loop, motion, toast }) {
  const sfx = sfx0;
  const root = $('l03'), carta = $('l03-carta'), L = () => { const l = lang() === 'en' ? 'en' : 'es'; idiomaMazo(l); return l; };
  // la runa se crea al abrir Cartas por primera vez (dibujar sus capas cuesta; no se paga si nunca se abre)
  let runaR = null; const NADA = { play() {}, pause() {}, look() {}, pulso() {}, gira() {} };
  const runa = new Proxy({}, { get: (_, k) => (runaR || NADA)[k] });
  let abierta = false, modo = 'dia', fechaOtra = '', raf = 0, tapaT = 0;
  const tx = (k, f) => { const v = t(k); return v && v !== k ? v : f; };

  const hoy = () => { let s = ''; try { s = localStorage.getItem('kura.fecha.sim') || ''; } catch {} const d = s ? new Date(`${s}T12:00`) : new Date(); return isNaN(d) ? new Date() : d; };
  const nacimiento = () => { if (fechaOtra) return fechaOtra; try { return localStorage.getItem('kura.nacimiento') || ''; } catch { return ''; } };
  const nombre = (i) => `${ROMANO[i]} · ${ARCANOS[L()][i]}`;
  // ajusta el tamaño de letra para que el texto quepa en su botón (cualquier resolución e idioma)
  const ajusta = (el, min = .6) => { if (!el || !el.clientWidth) return; el.style.fontSize = ''; let fs = parseFloat(getComputedStyle(el).fontSize); const tope = fs * min; while (el.scrollWidth > el.clientWidth + .5 && fs > tope) { fs -= .5; el.style.fontSize = `${fs}px`; } };
  const ajustaTodo = () => { root.querySelectorAll('.l03-arcano b, .l03-arcano small').forEach((e) => ajusta(e)); ajusta($('l03-revelar-txt'), .7); };
  new ResizeObserver(() => ajustaTodo()).observe(root.querySelector('.l03-arcanos'));
  document.fonts?.ready.then(ajustaTodo);
  function pinta() {
    const iso = nacimiento(), m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso), anio = hoy().getFullYear();
    $('l03-anio-t').textContent = `${tx('l03Anio', L() === 'en' ? 'Year' : 'Año')} · ${anio}`;
    if (!m) { $('l03-fecha-txt').textContent = tx('l03SinFecha', L() === 'en' ? 'Your birth date' : 'Tu fecha de nacimiento'); $('l03-nac').textContent = $('l03-anio').textContent = '—'; return; }
    const [a, mm, d] = [+m[1], +m[2], +m[3]];
    $('l03-fecha-txt').textContent = L() === 'en' ? `${MESES.en[mm - 1]} ${d}, ${a}` : `${d} ${MESES.es[mm - 1]} ${a}`;
    $('l03-nac').textContent = nombre(arcanoNacimiento(d, mm, a));
    $('l03-anio').textContent = nombre(arcanoAnio(d, mm, anio)); requestAnimationFrame(ajustaTodo);
  }
  function pintaModo() {
    const dia = modo === 'dia', en = L() === 'en';
    root.querySelector('.l03-modo-sw').classList.toggle('mes', !dia);
    root.querySelectorAll('.l03-tab').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.modo === modo)));
    const cum = dia ? esCumple() : esMesCumple(); carta.classList.toggle('cumple', cum);
    $('l03-sub').textContent = cum
      ? (dia ? (en ? 'Happy birthday! Your birthday card' : '¡Feliz cumpleaños! Tu carta especial') : (en ? 'Your birthday month reading' : 'Tu lectura del mes de tu cumpleaños'))
      : dia ? tx('l03SubDia', en ? 'Your card for today' : 'Tu carta de hoy') : tx('l03SubMes', en ? 'Your reading for the month' : 'Tu lectura del mes');
    $('l03-revelar-txt').textContent = dia ? tx('l03Revelar', en ? 'Reveal card' : 'Revelar carta') : tx('l03RevelarMes', en ? 'Reveal reading' : 'Revelar lectura'); requestAnimationFrame(ajustaTodo);
    const tm = MES_TEMA[hoy().getMonth()]; carta.classList.toggle('mes', !dia); carta.style.setProperty('--mes-f', tm.filtro); carta.style.setProperty('--mes-c', tm.hex);
    pintaReverso(dia ? null : tm, cum);
    globos().set(abierta && esCumple()); // en tu cumpleaños suben globos por el fondo (en Día y en Mes)
    pintaBloqueo();
  }

  // cumpleaños: el día de tu cumpleaños la carta del día usa el reverso de cumpleaños (pastel de cristal, globos, banderines y confeti; marco de perla);
  // en el mes de tu cumpleaños la lectura del mes también, teñida con el color de la piedra del mes
  const SRC_CUMPLE = 'assets/l03/reverso-cumple.webp';
  const esCumple = () => { const f = fechaPartes(), h = hoy(); return !!f && f[0] === h.getDate() && f[1] === h.getMonth() + 1; };
  const esMesCumple = () => { const f = fechaPartes(); return !!f && f[1] === hoy().getMonth() + 1; };
  // reverso de la carta en la pantalla: el original en Día; en Mes, teñido con el color de la piedra del mes (se calcula una vez por mes)
  const imgCarta = carta.querySelector('.l03-cuerpo img'), srcOrig = imgCarta.getAttribute('src'), urlMes = new Map();
  function pintaReverso(tm, cum = false) {
    const src = cum ? SRC_CUMPLE : srcOrig;
    if (!tm) { imgCarta.src = src; return; }
    const k = `${src}|${tm.hex}`, m0 = modo;
    const pon = () => { if (modo !== m0) return; let u = urlMes.get(k); if (!u) { try { u = reversoMes(base, tm, 450, 675).toDataURL('image/webp', .92); } catch { u = src; } urlMes.set(k, u); } imgCarta.src = u; };
    const base = new Image(); base.src = src; if (base.complete) pon(); else base.onload = pon;
  }
  // carta 3D: flota sola y se inclina hacia el dedo / el giroscopio
  let tilt = [0, 0], dedo = null, t0 = 0;
  const sm = { x: 0, y: 0 };
  function anima(now) {
    raf = abierta ? requestAnimationFrame(anima) : 0; if (!t0) t0 = now;
    const s = (now - t0) / 1000, quieto = motion?.reduced;
    const ox = dedo ? dedo[0] : tilt[0], oy = dedo ? dedo[1] : tilt[1];
    sm.x += (ox - sm.x) * .08; sm.y += (oy - sm.y) * .08;
    const fx = quieto ? 0 : Math.sin(s * .8) * 3.2, fy = quieto ? 0 : Math.cos(s * .63) * 2.4;
    const z = zona.style; // la carta y el reloj de encima heredan la misma inclinación (el reloj flota más al frente: paralaje)
    z.setProperty('--ry', `${(sm.x * 16 + fx).toFixed(2)}deg`);
    z.setProperty('--rx', `${(-sm.y * 14 + fy).toFixed(2)}deg`);
    z.setProperty('--flota', `${quieto ? 0 : (Math.sin(s * 1.1) * 4).toFixed(2)}px`);
    z.setProperty('--sx', (sm.x * 40 + fx * 4).toFixed(1)); z.setProperty('--sy', (sm.y * 40).toFixed(1));
  }
  const zona = root.querySelector('.l03-carta-zona');
  const mueve = (e) => { const r = zona.getBoundingClientRect(); dedo = [Math.max(-1, Math.min(1, (e.clientX - r.left - r.width / 2) / (r.width * .9))), Math.max(-1, Math.min(1, (e.clientY - r.top - r.height / 2) / (r.height * .9)))]; runa.look({ x: dedo[0] * .6, y: dedo[1] * .6 }); };
  root.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse' || e.buttons) mueve(e); });
  root.addEventListener('pointerleave', () => { dedo = null; });
  root.addEventListener('pointerup', () => { if (dedo) setTimeout(() => { dedo = null; }, 300); });

  // revelar: la runa late y los triángulos giran rápido un momento (la animación de revelado llega en la siguiente fase).
  // Una carta por día y una lectura por mes: ya revelada, la carta queda en blanco y negro y no se puede tocar hasta mañana / el próximo mes.
  const CLAVE_REV = 'kura.l03.revelada';
  const leeRev = () => { try { return JSON.parse(localStorage.getItem(CLAVE_REV) || '{}') || {}; } catch { return {}; } };
  const periodo = (m) => (m === 'dia' ? isoDe(hoy()) : isoDe(hoy()).slice(0, 7));
  const bloqueada = () => leeRev()[modo] === periodo(modo);
  // tiempo que falta para la siguiente carta (medianoche) o lectura (día 1 del próximo mes)
  function restante() {
    const a = new Date(), h = hoy(), d0 = new Date(h.getFullYear(), h.getMonth(), h.getDate());
    const fin = modo === 'dia' ? new Date(h.getFullYear(), h.getMonth(), h.getDate() + 1) : new Date(h.getFullYear(), h.getMonth() + 1, 1);
    const med = new Date(a); med.setHours(24, 0, 0, 0);
    return Math.max(0, (med - a) + (Math.round((fin - d0) / 864e5) - 1) * 864e5);
  }
  function falta() {
    const en = L() === 'en', s = Math.ceil(restante() / 1000), d = Math.floor(s / 86400), h = Math.floor(s / 3600) % 24, m = Math.floor(s / 60) % 60;
    const t = modo === 'mes' && d ? `${d} ${en ? (d === 1 ? 'day' : 'days') : (d === 1 ? 'día' : 'días')} ${h} h` : `${Math.floor(s / 3600)} h ${m} min`;
    return modo === 'dia' ? (en ? `New card in ${t}` : `Nueva carta en ${t}`) : (en ? `New reading in ${t}` : `Nueva lectura en ${t}`);
  }
  // reloj HUD sobre la carta: horas, minutos y segundos (y días en la lectura del mes)
  const reloj = $('l03-reloj'), relojNum = $('l03-reloj-num');
  let relojClave = '';
  function pintaReloj() {
    const en = L() === 'en', mes = modo === 'mes', s = Math.ceil(restante() / 1000);
    const d = Math.floor(s / 86400), h = mes ? Math.floor(s / 3600) % 24 : Math.floor(s / 3600), m = Math.floor(s / 60) % 60, ss = s % 60;
    const grupos = [...(mes ? [[d, en ? 'days' : 'días']] : []), [h, en ? 'hours' : 'horas'], [m, 'min'], [ss, en ? 'sec' : 'seg']];
    const clave = `${modo}|${L()}`, nuevo = relojClave !== clave;
    if (nuevo) {
      relojClave = clave; relojNum.replaceChildren();
      grupos.forEach(([, u], i) => {
        if (i) relojNum.append(el('i', 'l03-reloj-sep', ':'));
        const g = el('span', 'l03-reloj-g'), dg = el('span', 'l03-reloj-d'); dg.append(el('b'), el('b')); g.append(dg, el('small', '', u)); relojNum.append(g);
      });
      $('l03-reloj-t').textContent = mes ? (en ? 'Next reading in' : 'Nueva lectura en') : (en ? 'New card in' : 'Nueva carta en');
    }
    relojNum.querySelectorAll('.l03-reloj-d').forEach((dg, i) => {
      String(Math.min(99, grupos[i][0])).padStart(2, '0').split('').forEach((c, k) => {
        const b = dg.children[k]; if (b.textContent === c) return; b.textContent = c;
        if (!nuevo && !motion?.reduced) { b.classList.remove('rueda'); void b.offsetWidth; b.classList.add('rueda'); }
      });
    });
    relojNum.setAttribute('aria-label', falta());
  }
  function pintaBloqueo() {
    const b = bloqueada(), rv = $('l03-revelar'), en = L() === 'en';
    carta.classList.toggle('bloq', b); rv.classList.toggle('bloq', b); rv.disabled = b; carta.setAttribute('aria-disabled', String(b));
    reloj.classList.toggle('on', b); reloj.setAttribute('aria-hidden', String(!b));
    if (b) {
      pintaReloj();
      $('l03-revelar-txt').textContent = modo === 'dia' ? (en ? 'Card revealed' : 'Carta revelada') : (en ? 'Reading revealed' : 'Lectura revelada');
      requestAnimationFrame(ajustaTodo);
    }
  }
  let revR = null;
  let globosR = null; const globos = () => (globosR ||= makeGlobos($('l03-globos'), { reducido: !!motion?.reduced }));
  // mientras se ve el revelado, lo de atrás (runa, globos, carta flotante) queda quieto: un solo WebGL dibujando a la vez
  let enRev = false, pausaT = 0;
  function fondoPausa(v) {
    enRev = v; clearTimeout(pausaT);
    if (v) { runa.pause(); globos().pause(); cancelAnimationFrame(raf); raf = 0; }
    else if (abierta && !document.hidden) { runa.play(); globos().play(); if (!raf) raf = requestAnimationFrame(anima); }
  }
  const rev = () => (revR ||= makeRevelado(root, { reducido: !!motion?.reduced, sfx }));
  const revela = () => {
    if (bloqueada()) { sfx?.('decline'); carta.classList.remove('l03-no'); void carta.offsetWidth; carta.classList.add('l03-no'); toast?.(falta()); return; }
    if (revR?.activo()) return;
    sfx?.('portal'); runa.pulso(1); runa.gira(); carta.classList.remove('l03-tap');
    const r = leeRev(); r[modo] = periodo(modo); try { localStorage.setItem(CLAVE_REV, JSON.stringify(r)); } catch {}
    const en = L() === 'en', h = hoy(), m0 = modo, dia = m0 === 'dia', cum = dia ? esCumple() : esMesCumple();
    // Cartas de Alaira: una carta en Día; tres en Mes (la del centro, «lo que vas a practicar», es la que se voltea y da el foco del mes)
    const cs = dia ? [lecturaDia()] : lecturaMes(), c = dia ? cs[0] : cs[1], mesN = MESES_L[L()][h.getMonth()];
    const g = { tipo: m0, mazo: cs.map((x) => x.id), periodo: periodo(m0), base: nacimiento() };
    rev().play({
      i: c.id - 1, en, romano: rangoDe(c, L()), nombre: c.nombre, sim: simDe(c), elem: elemDe(c), color: CAMINOS[c.camino].c,
      num: dia ? etiqueta(c) : (en ? `Your focus for ${mesN}` : `Tu foco de ${mesN}`), clave: dia ? c.esencia : '',
      texto: dia ? c.mensaje : c.accionMes, movT: dia ? (en ? 'Your move today' : 'Movimiento de hoy') : (en ? 'Along with you' : 'Te acompañan'), mov: dia ? c.accion : lista(cs),
      verT: dia ? (en ? 'Behind the card' : 'Detrás de la carta') : (en ? 'Full reading' : 'Ver lectura completa'),
      modo: m0, tema: m0 === 'mes' ? MES_TEMA[h.getMonth()] : null, mesI: h.getMonth(), colores: MES_TEMA.map((x) => x.hex), cumple: cum, cumpleHoy: esCumple(), edad: fechaPartes() ? h.getFullYear() - fechaPartes()[2] : 0, reverso: cum ? SRC_CUMPLE : null,
      tipo: m0 === 'dia'
        ? `${cum ? (en ? 'Your birthday card' : 'Tu carta de cumpleaños') : (en ? 'Your card for today' : 'Tu carta de hoy')} · ${h.getDate()} ${MESES[L()][h.getMonth()]}`
        : `${cum ? (en ? 'Your birthday month' : 'Tu mes de cumpleaños') : (en ? 'Your reading for' : 'Tu lectura de')} ${MESES[L()][h.getMonth()]} ${h.getFullYear()} · ${MES_TEMA[h.getMonth()][L()]}`,
    }, {
      desde: carta.querySelector('.l03-cuerpo'), guardada: yaGuardada(g),
      onGuardar: () => { const ok = alterna(g); sfx?.(ok ? 'guardar' : 'desguardar'); toast?.(ok ? (en ? 'Saved in Saved cards' : 'Guardada en Guardadas') : (en ? 'Removed from Saved' : 'Quitada de Guardadas')); return ok; },
      onVer: () => abreHoja(TIPOS()[m0], dia ? fichaCarta(c) : fichaMes(cs, h.getMonth()), true),
      onCerrar: () => { fondoPausa(false); pintaBloqueo(); runa.pulso(.4); },
    });
    clearTimeout(pausaT); pausaT = setTimeout(() => { if (revR?.activo()) fondoPausa(true); }, motion?.reduced ? 0 : 650); // ya cubierto por el velo
  };
  // viaje en el tiempo del visor (fecha simulada): se vuelve a pintar todo (arcano del año, color del mes, bloqueo y reloj)
  document.addEventListener('kura:fecha', () => { if (!abierta) return; relojClave = ''; pinta(); pintaModo(); });
  // cada segundo: avanza el reloj; al llegar a cero (o al cambiar el día / el mes) la carta se libera sola
  setInterval(() => { if (!abierta || !carta.classList.contains('bloq')) return; if (!bloqueada() || restante() <= 0) pintaModo(); else pintaReloj(); }, 1000);
  carta.addEventListener('click', revela);
  $('l03-revelar').addEventListener('click', revela);
  root.querySelectorAll('.l03-tab').forEach((b) => b.addEventListener('click', () => { if (modo === b.dataset.modo) return; modo = b.dataset.modo; sfx?.('l02Area'); runa.pulso(.35); pintaModo(); }));
  $('l03-guardadas').addEventListener('click', () => { sfx?.('tap'); abreGuardadas(); });
  // ---------- ventana emergente (arcano, fecha, guardadas) ----------
  const hoja = $('l03-hoja'), velo = $('l03-velo');
  let hojaT = 0;
  const abreHoja = (titulo, nodo, full = false) => {
    clearTimeout(hojaT); hoja.classList.toggle('full', full); $('l03-hoja-t').textContent = titulo; $('l03-hoja-c').replaceChildren(nodo); $('l03-hoja-c').scrollTop = 0;
    hoja.hidden = velo.hidden = false; void hoja.offsetWidth; hoja.classList.add('on'); velo.classList.add('on'); sfx?.('l02Categoria'); ambiente();
  };
  const cierraHoja = () => {
    if (hoja.hidden) return false; if (/^#l03\.0[234]$/.test(location.hash)) history.replaceState(null, '', '#l03'); hoja.classList.remove('on'); velo.classList.remove('on'); sfx?.('closeLegal'); ambiente();
    hojaT = setTimeout(() => { hoja.hidden = velo.hidden = true; }, motion?.reduced ? 0 : 480); return true;
  };
  $('l03-hoja-x').addEventListener('click', cierraHoja); velo.addEventListener('click', cierraHoja);
  const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };

  // ---------- pop-up de un arcano: carta, palabras clave, significado, alegoría y cómo se calculó ----------
  const fechaPartes = () => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(nacimiento()); return m ? [+m[3], +m[2], +m[1]] : null; };
  const pasos = (n) => { const out = [n]; while (n > 22) { n = String(n).split('').reduce((a, d) => a + +d, 0); out.push(n); } return out; };
  // guardadas: [{ id, guardada: 'AAAA-MM-DD', tipo: 'nac' | 'anio' | 'dia' | 'mes', carta, anio?, base? }] (también las lee el perfil)
  const CLAVE = 'kura.l03.guardadas', isoDe = (dt) => `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
  const leeGuardadas = () => { let l = []; try { l = JSON.parse(localStorage.getItem(CLAVE) || '[]'); } catch {} return (Array.isArray(l) ? l : []).map((g) => ({ ...g, tipo: g.tipo || g.modo || 'dia', guardada: g.guardada || g.fecha, id: g.id || `${g.tipo || g.modo}-${g.carta}-${g.fecha}` })); };
  const escribe = (l) => { try { localStorage.setItem(CLAVE, JSON.stringify(l)); } catch {} };
  const idDe = (g) => [g.tipo, g.mazo ? g.mazo.join('-') : g.carta, g.anio || '', g.base || '', g.periodo || ''].join('|');
  const yaGuardada = (g) => leeGuardadas().some((x) => x.id === idDe(g));
  function alterna(g) { const l = leeGuardadas(), id = idDe(g), i = l.findIndex((x) => x.id === id); if (i >= 0) { l.splice(i, 1); escribe(l); return false; } l.push({ ...g, id, guardada: isoDe(hoy()) }); escribe(l); return true; }

  // ---------- Cartas de Alaira: contenido de Día y Mes (tarot/pantallas-carta-dia-y-mes.md) ----------
  const etiqueta = (c) => CAMINOS[c.camino][L()];
  const simDe = (c) => (c.camino === 'mayor' ? DETALLE.es[c.id - 1].sim : '✦');
  const elemDe = (c) => ELEM_SVG[c.camino === 'mayor' ? DETALLE.es[c.id - 1].el : CAMINOS[c.camino].el];
  const lecturaDia = () => MAZO[cartaDelDia(isoDe(hoy()), nacimiento())];
  const lecturaMes = () => cartasDelMes(isoDe(hoy()).slice(0, 7), nacimiento()).map((i) => MAZO[i]);
  const principal = (g) => MAZO[g.mazo[g.tipo === 'mes' ? 1 : 0] - 1];
  const lista = (cs) => (L() === 'en' ? `${cs[0].nombre}, ${cs[1].nombre} and ${cs[2].nombre}` : `${cs[0].nombre}, ${cs[1].nombre} y ${cs[2].nombre}`);
  const secc = (cls, titulo, ...nodos) => { const s = el('section', `l03-sec ${cls}`); s.append(el('h4', '', titulo), ...nodos); return s; };
  const miniCarta = (c) => { const m = el('div', 'l03-mini l03-mini-al'); m.style.setProperty('--cam', CAMINOS[c.camino].c); m.innerHTML = '<img src="assets/l03/reverso.webp" alt="">'; const sp = el('span'); const r = rangoDe(c, L()); sp.append(el('b', r.length > 4 ? 'largo' : '', r), el('small', '', c.nombre)); m.append(sp); return m; };
  const etiq = (c) => { const e = el('p', 'l03-etiqueta', etiqueta(c)); e.style.setProperty('--cam', CAMINOS[c.camino].c); return e; };
  const detras = (c) => secc('l03-detras', L() === 'en' ? 'Behind the card' : 'Detrás de la carta', el('p', 'l03-esencia', c.esencia), el('p', 'l03-escena', c.lore));
  // Carta del Día: nombre, etiqueta, lectura (mensaje), movimiento de hoy (accion) y «Detrás de la carta» (esencia + lore)
  function fichaCarta(c) {
    const en = L() === 'en', f = document.createDocumentFragment();
    f.append(miniCarta(c), etiq(c), secc('', en ? 'Reading' : 'Lectura', el('p', 'l03-lectura', c.mensaje)),
      secc('l03-mov', en ? 'Your move today' : 'Movimiento de hoy', el('p', '', c.accion)), detras(c));
    return f;
  }
  // Lectura del Mes: tu foco (accion_mes de la carta 2), quién te acompaña y las tres posiciones, cada una con un campo distinto
  const POS = [['Lo que te toca cuidar', 'What to take care of', 'mensaje'], ['Lo que vas a practicar', 'What to practice', 'accionMes'], ['Lo que conviene ajustar', 'What to adjust', 'cuidado']];
  function fichaMes(cs, m) {
    const en = L() === 'en', f = document.createDocumentFragment();
    const foco = el('section', 'l03-sec l03-foco'); foco.style.setProperty('--gc-c', MES_TEMA[m].hex);
    foco.append(el('h4', '', en ? `Your focus for ${MESES_L.en[m]}` : `Tu foco de ${MESES_L.es[m]}`), el('p', 'l03-foco-t', cs[1].accionMes), el('p', 'l03-escena', `${en ? 'Along with you: ' : 'Te acompañan '}${lista(cs)}.`));
    f.append(foco);
    cs.forEach((c, k) => {
      const s = el('section', 'l03-sec l03-pos'); s.style.setProperty('--cam', CAMINOS[c.camino].c);
      const cab = el('div', 'l03-pos-cab'); cab.append(el('i', '', String(k + 1)), el('h4', '', POS[k][en ? 1 : 0]));
      const nom = el('p', 'l03-pos-nom'); nom.append(el('b', '', c.nombre), el('small', '', etiqueta(c)));
      s.append(cab, nom, el('p', '', c[POS[k][2]])); f.append(s);
    });
    return f;
  }
  // botón Guardar / Guardada para una lectura
  function botonGuardar(g) {
    const en = L() === 'en', b = el('button', 'l03-vidrio'); b.type = 'button';
    const pinta = () => { const ok = yaGuardada(g); b.classList.toggle('ok', ok); b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3.5h10v17l-5-3.6-5 3.6Z"/></svg>'; b.append(ok ? (en ? 'Saved' : 'Guardada') : (en ? 'Save' : 'Guardar')); };
    b.addEventListener('click', () => { const ok = alterna(g); sfx?.(ok ? 'guardar' : 'desguardar'); toast?.(ok ? (en ? 'Saved in Saved cards' : 'Guardada en Guardadas') : (en ? 'Removed from Saved' : 'Quitada de Guardadas')); pinta(); if (!pg.hidden) pintaPagina(); });
    pinta(); return b;
  }
  // Lectura rápida (L03.04): la carta de hoy y la lectura del mes de un vistazo, sin animación. Al verlas, cuentan como reveladas.
  function abreRapida() {
    const en = L() === 'en', h = hoy(), c = lecturaDia(), cs = lecturaMes(), f = document.createDocumentFragment(), m = h.getMonth();
    const r = leeRev(); r.dia = periodo('dia'); r.mes = periodo('mes'); try { localStorage.setItem(CLAVE_REV, JSON.stringify(r)); } catch {} pintaModo();
    const gD = { tipo: 'dia', mazo: [c.id], periodo: periodo('dia'), base: nacimiento() }, gM = { tipo: 'mes', mazo: cs.map((x) => x.id), periodo: periodo('mes'), base: nacimiento() };
    const ir = (txt, fn) => { const b = el('button', 'pri l03-vidrio', txt); b.type = 'button'; b.addEventListener('click', () => { sfx?.('l02Ver'); fn(); }); return b; };
    const volver = () => { const b = el('button', 'l03-vidrio', en ? 'Back to quick reading' : 'Volver a lectura rápida'); b.type = 'button'; b.addEventListener('click', () => { sfx?.('l02Volver'); abreRapida(); }); return b; };
    // hoy
    const d = el('section', 'l03-rap'); d.style.setProperty('--cam', CAMINOS[c.camino].c);
    const dCab = el('div', 'l03-rap-cab'); dCab.append(el('small', '', `${en ? 'Today' : 'Hoy'} · ${h.getDate()} ${MESES[L()][m]}`), el('h4', '', c.nombre), etiq(c));
    const mov = el('p', 'l03-rap-mov'); mov.append(el('small', '', en ? 'Your move today' : 'Movimiento de hoy'), el('span', '', c.accion));
    const dAcc = el('div', 'l03-acciones'); dAcc.append(botonGuardar(gD), ir(en ? 'Behind the card' : 'Detrás de la carta', () => { const x = fichaCarta(c); x.append(pie(volver())); abreHoja(TIPOS().dia, x, true); }));
    d.append(dCab, el('p', 'l03-rap-txt', c.mensaje), mov, dAcc);
    // mes
    const ms = el('section', 'l03-rap mes'); ms.style.setProperty('--cam', MES_TEMA[m].hex);
    const mCab = el('div', 'l03-rap-cab'); mCab.append(el('small', '', `${en ? 'Month' : 'Mes'} · ${MESES_L[L()][m]} · ${MES_TEMA[m][L()]}`), el('h4', '', en ? `Your focus for ${MESES_L.en[m]}` : `Tu foco de ${MESES_L.es[m]}`));
    const ol = el('ol', 'l03-rap-lista');
    cs.forEach((x, k) => { const li = el('li'); li.style.setProperty('--cam', CAMINOS[x.camino].c); li.append(el('small', '', `${POS[k][en ? 1 : 0]} · ${x.nombre}`), el('span', '', x[POS[k][2]])); ol.append(li); });
    const mAcc = el('div', 'l03-acciones'); mAcc.append(botonGuardar(gM), ir(en ? 'Full reading' : 'Ver lectura completa', () => { const x = fichaMes(cs, m); x.append(pie(volver())); abreHoja(TIPOS().mes, x, true); }));
    ms.append(mCab, el('p', 'l03-rap-txt foco', cs[1].accionMes), ol, mAcc);
    f.append(d, ms); sfx?.('l02Ver'); runa.pulso(.4);
    abreHoja(en ? 'Quick reading' : 'Lectura rápida', f, true);
    if (/^#l03(\.0[1-4])?$/.test(location.hash)) history.replaceState(null, '', '#l03.04');
  }
  $('l03-rapida').addEventListener('click', () => abreRapida());

  // ficha completa de un arcano (pantalla completa): carta, datos, significado, luz y sombra, consejo y afirmación
  function fichaArcano(i) {
    const en = L() === 'en', S = SIGNIFICADO[L()][i], D = DETALLE[L()][i], c = document.createDocumentFragment();
    const mini = el('div', 'l03-mini'); mini.innerHTML = '<img src="assets/l03/reverso.webp" alt="">'; const sp = el('span'); sp.append(el('b', '', ROMANO[i]), el('small', '', ARCANOS[L()][i])); mini.append(sp);
    const chips = el('div', 'l03-chips');
    const chip = (ico, txt, t) => { const e = el('span', 'l03-chip'); e.title = t; e.append(el('i', '', ico), el('em', '', txt)); return e; };
    const elIco = el('i'); elIco.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ELEM_SVG[D.el]}"/></svg>`;
    const chEl = chip('', ELEMENTO[L()][D.el], en ? 'Element' : 'Elemento'); chEl.firstChild.replaceWith(elIco);
    chips.append(chip(ROMANO[i] || '0', en ? `Arcana ${i}` : `Arcano ${i}`, en ? 'Number' : 'Número'), chip(`${D.sim}\uFE0E`, D.astro, en ? 'Planet or sign' : 'Astro'), chEl);
    const sec = (cls, titulo, ...nodos) => { const s = el('section', `l03-sec ${cls}`); s.append(el('h4', '', titulo), ...nodos); return s; };
    const dual = el('div', 'l03-dual');
    dual.append(sec('luz', en ? 'Its light' : 'Su luz', el('p', '', D.luz)), sec('sombra', en ? 'Its shadow' : 'Su sombra', el('p', '', D.sombra)));
    const af = el('blockquote', 'l03-af'); af.append(el('small', '', en ? 'Affirmation' : 'Afirmación'), el('p', '', `«${D.af}»`));
    c.append(mini, el('p', 'l03-clave', S.k), chips,
      sec('', en ? 'What it means' : 'Qué significa', el('p', '', S.s)), dual,
      sec('', en ? 'Advice' : 'Consejo', el('p', '', D.consejo)), af,
      sec('', en ? 'In the world of KURA' : 'En el mundo de KURA', el('p', 'l03-escena', S.e)));
    return c;
  }
  // botón de cristal fijo al pie de la ficha
  const pie = (...botones) => { const a = el('div', 'l03-acciones l03-pie'); a.append(...botones); return a; };

  // selector del año (L03.03): flechas, año escribible y atajos; no deja ir antes de tu nacimiento ni más de 100 años después
  const BURLA = {
    es: ['Alaira admira tu optimismo, pero las cartas solo leen hasta {max}.', 'Ni las estrellas se atreven a predecir tanto. Elige hasta {max}.', 'Alaira se ríe bajito y guarda la baraja: el límite es {max}.', 'Si llegas, te leemos las cartas gratis. Por ahora, hasta {max}.'],
    en: ['Alaira admires your optimism, but the cards only read up to {max}.', 'Not even the stars dare to predict that far. Choose up to {max}.', 'Alaira laughs softly and puts the deck away: the limit is {max}.', 'If you make it, the reading is on us. For now, up to {max}.'],
  };
  // más de 100 años antes de tu nacimiento
  const VIEJO = {
    es: ['Ni Alaira recuerda tanto. Las cartas leen desde {min}.', 'Ese año solo lo recuerdan las estrellas. Elige desde {min}.', 'Para eso necesitarías a tu tatarabuela. Elige desde {min}.'],
    en: ['Not even Alaira remembers that far. The cards read from {min}.', 'Only the stars remember that year. Choose from {min}.', "You'd need your great-great-grandmother for that. Choose from {min}."],
  };
  let burlaN = 0, viejoN = 0;
  function selectorAnio(anio, nac, actual) {
    const en = L() === 'en', min = nac - 100, max = nac + 100, box = el('div', 'l03-anio-box');
    const fila = el('div', 'l03-anio-sel'), msg = el('div', 'l03-anio-msg'); msg.setAttribute('aria-live', 'polite');
    const flecha = (dir) => { const b = el('button', 'l03-anio-f'); b.type = 'button'; b.setAttribute('aria-label', dir < 0 ? (en ? 'Previous year' : 'Año anterior') : (en ? 'Next year' : 'Año siguiente')); b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${dir < 0 ? 'm14.5 6-6 6 6 6' : 'm9.5 6 6 6-6 6'}"/></svg>`; b.addEventListener('click', () => ir(anio + dir)); return b; };
    const campo = el('label', 'l03-anio-in'), inp = el('input'); inp.type = 'text'; inp.inputMode = 'numeric'; inp.maxLength = 4; inp.value = String(anio); inp.autocomplete = 'off';
    inp.setAttribute('aria-label', en ? 'Year' : 'Año'); campo.append(inp, el('small', '', en ? 'tap to type' : 'toca para escribir'));
    fila.append(flecha(-1), campo, flecha(1));
    let msgT = 0;
    const avisa = (titulo, linea) => {
      clearTimeout(msgT); msg.replaceChildren(el('b', '', titulo), el('span', '', linea)); msg.classList.remove('on'); void msg.offsetWidth; msg.classList.add('on');
      fila.classList.remove('no'); void fila.offsetWidth; fila.classList.add('no'); sfx?.('error'); inp.value = String(anio);
      msgT = setTimeout(() => msg.classList.remove('on'), 5200);
    };
    function ir(y) {
      if (!Number.isFinite(y) || String(y).length !== 4) { inp.value = String(anio); return; }
      if (y === anio) { inp.value = String(anio); return; }
      if (y < min) { const l = VIEJO[L()]; return avisa(en ? "You don't know anyone that old…" : 'No conoces a nadie tan antiguo…', l[viejoN++ % l.length].replace('{min}', min)); }
      if (y > max) { const l = BURLA[L()]; return avisa(en ? 'Do you really think you will last more than 100 years?' : '¿En serio crees durar más de 100 años?', l[burlaN++ % l.length].replace('{max}', max)); }
      sfx?.('l02Ruleta'); popArcano('anio', y);
    }
    inp.addEventListener('focus', () => inp.select());
    inp.addEventListener('input', () => { inp.value = inp.value.replace(/\D/g, '').slice(0, 4); if (inp.value.length === 4) { ir(+inp.value); inp.blur(); } });
    inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); ir(+inp.value); inp.blur(); } if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { e.preventDefault(); ir(anio + (e.key === 'ArrowUp' ? 1 : -1)); } });
    inp.addEventListener('blur', () => { if (inp.value !== String(anio)) ir(+inp.value); });
    const atajos = el('div', 'l03-anios'); atajos.setAttribute('role', 'tablist');
    for (const [y, t] of [[nac, en ? `Born · ${nac}` : `Naciste · ${nac}`], [actual, en ? `This year · ${actual}` : `Este año · ${actual}`], [actual + 1, String(actual + 1)]]) {
      if (y > max || (y === nac && nac === actual)) continue;
      const b = el('button', '', t); b.type = 'button'; b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', String(y === anio)); b.addEventListener('click', () => ir(y)); atajos.append(b);
    }
    box.append(fila, msg, atajos);
    return box;
  }

  function popArcano(tipo, anioSel) {
    const f = fechaPartes(); if (!f) { abreFecha(); return; }
    const [d, m, a] = f, actual = hoy().getFullYear(), anio = anioSel || actual, en = L() === 'en';
    const suma = tipo === 'nac' ? d + m + a : d + m + anio, i = reduce(suma), S = SIGNIFICADO[L()][i];
    const c = document.createDocumentFragment();
    if (tipo === 'anio') c.append(selectorAnio(anio, a, actual));
    c.append(fichaArcano(i));
    const intro = tipo === 'nac'
      ? (en ? 'Your birth arcana stays with you for life: it speaks of your essence.' : 'Tu arcano de nacimiento te acompaña toda la vida: habla de tu esencia.')
      : (anio === actual
        ? (en ? `Your arcana for ${anio} marks the theme of this year; it changes every year.` : `Tu arcano de ${anio} marca el tema de este año; cambia cada año.`)
        : anio < a
          ? (en ? `In ${anio} you weren't born yet: this was the arcana of your birthday that year.` : `En ${anio} aún no nacías: este fue el arcano de tu cumpleaños ese año.`)
          : anio < actual
          ? (en ? `This was your arcana in ${anio}: the theme that marked that year of your life.` : `Este fue tu arcano en ${anio}: el tema que marcó ese año de tu vida.`)
          : anio === actual + 1
            ? (en ? `This will be your arcana for ${anio}: the theme waiting for you next year.` : `Este será tu arcano de ${anio}: el tema que te espera el próximo año.`)
            : (en ? `This will be your arcana in ${anio}: the theme that will guide that year.` : `Este será tu arcano en ${anio}: el tema que guiará ese año.`));
    const p = pasos(suma), cuenta = `${d} + ${m} + ${tipo === 'nac' ? a : anio} = ${p[0]}${p.slice(1).map((x) => ` → ${x}`).join('')}${p.at(-1) === 22 ? ' (0)' : ''}`;
    const calc = el('section', 'l03-sec l03-nota'); calc.append(el('h4', '', en ? 'How it was calculated' : 'Cómo se calculó'), el('p', '', intro), el('p', 'l03-calculo', cuenta)); c.append(calc);
    const g = { tipo, carta: i, base: nacimiento(), ...(tipo === 'anio' ? { anio } : {}) };
    const bg = el('button', 'pri l03-vidrio'); bg.type = 'button';
    const pintaB = () => { const ok = yaGuardada(g); bg.classList.toggle('ok', ok); bg.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3.5h10v17l-5-3.6-5 3.6Z"/></svg>`; bg.append(ok ? tx('l03Guardada', en ? 'Saved' : 'Guardada') : tx('l03Guardar', en ? 'Save' : 'Guardar')); };
    bg.addEventListener('click', () => { const ok = alterna(g); sfx?.(ok ? 'guardar' : 'desguardar'); runa.pulso(ok ? .6 : .2); toast?.(ok ? (en ? 'Saved in Saved cards' : 'Guardada en Guardadas') : (en ? 'Removed from Saved' : 'Quitada de Guardadas')); pintaB(); if (!pg.hidden) pintaPagina(); });
    pintaB(); c.append(pie(bg));
    if (!anioSel) { sfx?.('l02Ver'); runa.pulso(.5); }
    const sc = anioSel ? $('l03-hoja-c').scrollTop : 0;
    if (/^#l03(\.0[1-3])?$/.test(location.hash)) history.replaceState(null, '', tipo === 'nac' ? '#l03.02' : '#l03.03');
    abreHoja(tipo === 'nac' ? tx('l03PopNac', en ? 'Your birth arcana' : 'Tu arcano de nacimiento') : `${tx('l03PopAnio', en ? 'Your arcana for' : 'Tu arcano de')} ${anio}`, c, true);
    if (sc) $('l03-hoja-c').scrollTop = sc;
  }
  $('l03-arc-nac').addEventListener('click', () => popArcano('nac'));
  $('l03-arc-anio').addEventListener('click', () => popArcano('anio'));

  // ---------- selector de fecha con diseño KURA (tres ruedas: día, mes, año) ----------
  const MESES_L = { es: ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'], en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'] };
  function rueda(valores, ini, onSel) {
    const col = el('div', 'l03-col'); valores.forEach(([v, t]) => { const it = el('div', '', t); it.dataset.v = v; col.append(it); });
    let sel = ini, tm = 0;
    const marca = () => { const h = col.firstChild.offsetHeight || 1, i = Math.max(0, Math.min(valores.length - 1, Math.round(col.scrollTop / h))); [...col.children].forEach((x, j) => x.classList.toggle('sel', j === i)); if (valores[i][0] !== sel) { sel = valores[i][0]; sfx?.('l02Ruleta'); } onSel(sel); };
    col.addEventListener('scroll', () => { cancelAnimationFrame(tm); tm = requestAnimationFrame(marca); }, { passive: true });
    col.addEventListener('click', (e) => { const it = e.target.closest('[data-v]'); if (it) it.scrollIntoView({ block: 'center', behavior: 'smooth' }); });
    requestAnimationFrame(() => { const i = Math.max(0, valores.findIndex(([v]) => v === ini)); col.scrollTop = i * (col.firstChild.offsetHeight || 1); marca(); });
    return col;
  }
  function abreFecha() {
    const f = fechaPartes() || [1, 1, 2000], hoyA = hoy().getFullYear(), en = L() === 'en';
    let [d, m, a] = f;
    const cont = document.createDocumentFragment(), wrap = el('div', 'l03-rueda');
    const dias = Array.from({ length: 31 }, (_, i) => [i + 1, String(i + 1)]), meses = MESES_L[L()].map((t, i) => [i + 1, t]), anios = Array.from({ length: hoyA - 1919 }, (_, i) => [hoyA - i, String(hoyA - i)]);
    wrap.append(rueda(dias, d, (v) => { d = v; }), rueda(meses, m, (v) => { m = v; }), rueda(anios, a, (v) => { a = v; }));
    const acc = el('div', 'l03-acciones'), mia = el('button', '', tx('l03MiFecha', en ? 'My date' : 'Mi fecha')), ok = el('button', 'pri', tx('l03Listo', en ? 'Done' : 'Listo'));
    mia.type = ok.type = 'button';
    mia.addEventListener('click', () => { fechaOtra = ''; pinta(); runa.pulso(.6); cierraHoja(); });
    ok.addEventListener('click', () => {
      const dm = new Date(a, m, 0).getDate(); d = Math.min(d, dm); // 31 de febrero → 28/29
      fechaOtra = `${a}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`; pinta(); runa.pulso(.8); sfx?.('l02Ver'); cierraHoja();
    });
    acc.append(mia, ok);
    cont.append(el('p', 'l03-calculo', tx('l03FechaAyuda', en ? 'See the arcana for any birth date. Your profile does not change.' : 'Consulta los arcanos de cualquier fecha de nacimiento. Tu perfil no cambia.')), wrap, acc);
    abreHoja(tx('l03FechaT', en ? 'Choose a date' : 'Elige una fecha'), cont);
  }
  $('l03-cambiar').addEventListener('click', () => { sfx?.('tap'); abreFecha(); });

  // ---------- Guardadas: página completa (como las páginas de L02), agrupada por fecha, con filtros ----------
  const fechaLarga = (dt) => (L() === 'en' ? `${MESES.en[dt.getMonth()]} ${dt.getDate()}, ${dt.getFullYear()}` : `${dt.getDate()} ${MESES.es[dt.getMonth()]} ${dt.getFullYear()}`);
  const pg = $('l03-pg'); let filtro = 'todas', pgT = 0;
  const TIPOS = () => { const en = L() === 'en'; return { nac: en ? 'Birth arcana' : 'Arcano de nacimiento', anio: en ? 'Arcana of the year' : 'Arcano del año', dia: en ? 'Card of the day' : 'Carta del día', mes: en ? 'Reading of the month' : 'Lectura del mes' }; };
  // Catálogo pensado para meses de uso: agrupado por mes (encabezados fijos y plegables), cuadrícula de 3 miniaturas,
  // se dibuja por partes conforme haces scroll, y un panel HUD (botón de herramienta junto a «Mes») para ir a un mes.
  let mesSel = '', plegados = new Set(), pgIO = null;
  const SRC_MINI = 'assets/l03/reverso-mini.webp', miniBase = new Image(); miniBase.src = SRC_MINI;
  const miniMes = new Map();
  const miniDe = (g) => { // miniatura: la del mes va teñida con la piedra de su mes
    if (g.tipo !== 'mes') return SRC_MINI;
    const m = +g.guardada.slice(5, 7) - 1; if (miniMes.has(m)) return miniMes.get(m);
    if (!miniBase.complete || !miniBase.naturalWidth) return SRC_MINI;
    let u = SRC_MINI; try { u = reversoMes(miniBase, MES_TEMA[m], 200, 300).toDataURL('image/webp', .85); } catch {} miniMes.set(m, u); return u;
  };
  const ICO = {
    dia: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/></svg>',
    mes: '<svg viewBox="0 0 24 24"><path d="M15.5 3.5a8.5 8.5 0 1 0 5 15.4A7 7 0 0 1 15.5 3.5Z"/></svg>',
    arc: '<svg viewBox="0 0 24 24"><path d="M12 2.5l1.9 7.6 7.6 1.9-7.6 1.9L12 21.5l-1.9-7.6L2.5 12l7.6-1.9Z"/></svg>',
  };
  const filtrada = (l) => l.filter((g) => (filtro === 'todas' || (filtro === 'arcanos' ? g.tipo === 'nac' || g.tipo === 'anio' : g.tipo === filtro)) && (!mesSel || (g.guardada || '').startsWith(mesSel)))
    .sort((a, b) => (b.guardada || '').localeCompare(a.guardada || ''));
  function pintaPagina() {
    const en = L() === 'en', l = leeGuardadas(), T = TIPOS(), ML = MESES_L[L()];
    const F = [['todas', en ? 'All' : 'Todas'], ['arcanos', en ? 'Arcana' : 'Arcanos'], ['dia', en ? 'Day' : 'Día'], ['mes', en ? 'Month' : 'Mes']];
    const fil = $('l03-pg-filtros');
    fil.replaceChildren(...F.map(([k, t]) => { const b = el('button', '', t); b.type = 'button'; b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', String(k === filtro)); b.addEventListener('click', () => { if (filtro !== k) { filtro = k; sfx?.('l02Area'); pintaPagina(); } }); return b; }));
    const herr = el('button', 'l03-pg-herr' + (mesSel ? ' on' : '')); herr.type = 'button'; herr.setAttribute('aria-label', en ? 'Choose a date' : 'Elegir fecha'); herr.setAttribute('aria-expanded', 'false');
    herr.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><path d="M15 4.6l.7 1.7 1.7.7-1.7.7-.7 1.7-.7-1.7-1.7-.7 1.7-.7Z" class="k"/><circle cx="9" cy="17" r="2"/></svg>';
    herr.addEventListener('click', (e) => { e.stopPropagation(); abreCal(herr); }); fil.append(herr);
    const vis = filtrada(l);
    // subtítulo: el total, o el mes elegido con su botón para quitarlo
    const sub = $('l03-pg-sub'); sub.replaceChildren();
    if (mesSel) {
      const [yy, mm] = mesSel.split('-').map(Number), q = el('button', 'l03-pg-chip'); q.type = 'button';
      q.innerHTML = `<i>✦</i> ${ML[mm - 1]} ${yy} · ${vis.length} <b aria-hidden="true">✕</b>`; q.setAttribute('aria-label', en ? 'Clear date' : 'Quitar fecha');
      q.addEventListener('click', () => { mesSel = ''; sfx?.('l02Volver'); pintaPagina(); }); sub.append(q);
    } else sub.textContent = `${en ? 'Today' : 'Hoy'} · ${fechaLarga(hoy())} · ${l.length} ${en ? (l.length === 1 ? 'card' : 'cards') : (l.length === 1 ? 'carta' : 'cartas')}`;
    // agrupar por mes
    const porAnio = filtro === 'mes' || filtro === 'arcanos'; // pocas por mes: se agrupan por año para no dejar filas vacías
    const grupos = []; for (const g of vis) { const k = (g.guardada || '').slice(0, porAnio ? 4 : 7); if (!grupos.length || grupos[grupos.length - 1].k !== k) grupos.push({ k, items: [] }); grupos[grupos.length - 1].items.push(g); }
    const lista = $('l03-pg-lista'); pgIO?.disconnect(); lista.replaceChildren(); lista.scrollTop = 0;
    // tablero: total, este mes y la carta que más se repite
    if (l.length && !mesSel) {
      const cuenta = new Map(), cl = (g) => (g.mazo ? `m${principal(g).id}` : `a${g.carta}`); l.forEach((g) => cuenta.set(cl(g), (cuenta.get(cl(g)) || 0) + 1));
      const [top, veces] = [...cuenta].sort((a, b) => b[1] - a[1])[0], km = isoDe(hoy()).slice(0, 7), esteMes = l.filter((g) => (g.guardada || '').startsWith(km)).length;
      const tab = el('div', 'l03-pg-tablero'), dato = (n, t) => { const d = el('div', 'l03-pg-dato'); d.append(el('b', '', n), el('small', '', t)); return d; };
      tab.append(dato(String(l.length), en ? 'Saved' : 'Guardadas'), dato(String(esteMes), en ? 'This month' : 'Este mes'),
        ...(() => { const al = top[0] === 'm', n = +top.slice(1), c = al ? MAZO[n - 1] : null, cor = al ? rangoDe(c, L()) : ROMANO[n], nom = al ? c.nombre : ARCANOS[L()][n];
          return [dato(veces > 1 ? `${cor} ×${veces}` : cor, veces > 1 ? (en ? `Most repeated · ${nom}` : `Más repetida · ${nom}`) : nom)]; })());
      lista.append(tab);
    }
    let gi = 0, anim = 0; const sentinela = el('div', 'l03-pg-mas');
    const tarjeta = (g) => {
      const b = el('button', 'l03-gc t-' + (g.tipo === 'nac' || g.tipo === 'anio' ? 'arc' : g.tipo)); b.type = 'button';
      if (anim < 12) b.style.animationDelay = `${anim++ * 40}ms`; else b.classList.add('ya');
      const d = new Date(`${g.guardada}T12:00`), et = g.tipo === 'dia' ? `${d.getDate()} ${MESES[L()][d.getMonth()]}` : g.tipo === 'mes' ? MESES[L()][d.getMonth()] : g.tipo === 'anio' ? String(g.anio || d.getFullYear()) : (en ? 'Birth' : 'Nac.');
      const cc = el('span', 'l03-gc-carta'); const im = el('img'); im.alt = ''; im.loading = 'lazy'; im.decoding = 'async'; im.src = miniDe(g); cc.append(im);
      const pc = g.mazo ? principal(g) : null, cor = pc ? rangoDe(pc, L()) : ROMANO[g.carta], nom = pc ? pc.nombre : ARCANOS[L()][g.carta];
      const tx2 = el('span', 'l03-gc-tx' + (cor.length > 4 ? ' largo' : '')); tx2.append(el('b', '', cor), el('small', '', nom)); cc.append(tx2);
      const ic = el('i', 'l03-gc-ico'); ic.innerHTML = ICO[g.tipo === 'nac' || g.tipo === 'anio' ? 'arc' : g.tipo] || ICO.dia; cc.append(ic, el('em', 'l03-gc-et', et));
      if (g.tipo === 'mes') cc.style.setProperty('--gc-c', MES_TEMA[d.getMonth()].hex);
      b.append(cc);
      b.setAttribute('aria-label', `${g.tipo === 'anio' ? T.anio : T[g.tipo] || T.dia} · ${cor} ${nom} · ${fechaLarga(d)}`);
      b.addEventListener('click', () => detalle(g)); return b;
    };
    const mas = () => { // agrega meses hasta ~36 cartas por tanda
      let n = 0;
      while (gi < grupos.length && n < 36) {
        const { k, items } = grupos[gi++], [yy, mm] = k.split('-').map(Number), sec = el('section', 'l03-pg-mes' + (plegados.has(k) ? ' cerrado' : ''));
        const cab = el('button', 'l03-pg-mes-cab'); cab.type = 'button'; cab.setAttribute('aria-expanded', String(!plegados.has(k)));
        cab.style.setProperty('--gc-c', mm ? MES_TEMA[mm - 1].hex : '#f4ddb2');
        cab.innerHTML = `<i class="gema" aria-hidden="true"></i><span>${mm ? `${ML[mm - 1]} <small>${yy}</small>` : yy}</span><b>${items.length}</b><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m7 10 5 5 5-5"/></svg>`;
        cab.addEventListener('click', () => { const c = sec.classList.toggle('cerrado'); c ? plegados.add(k) : plegados.delete(k); cab.setAttribute('aria-expanded', String(!c)); sfx?.('tap'); });
        const red = el('div', 'l03-pg-red'); items.forEach((g) => red.append(tarjeta(g))); sec.append(cab, red); lista.insertBefore(sec, sentinela.isConnected ? sentinela : null); n += items.length;
      }
      if (gi >= grupos.length) { pgIO?.disconnect(); sentinela.remove(); }
    };
    lista.append(sentinela); mas();
    if (gi < grupos.length) { pgIO = new IntersectionObserver((e) => { if (e.some((x) => x.isIntersecting)) mas(); }, { root: lista, rootMargin: '0px 0px 700px 0px' }); pgIO.observe(sentinela); }
    lista.hidden = !vis.length; $('l03-pg-vacio').hidden = !!vis.length;
    $('l03-pg-filtros').hidden = !l.length;
    $('l03-pg-vacio-t').textContent = l.length ? (en ? 'Nothing here yet' : 'Aún no hay nada aquí') : (en ? 'No saved cards yet' : 'Aún no guardas cartas');
    $('l03-pg-vacio-p').textContent = l.length ? (en ? 'Nothing saved in this section yet. Try another filter.' : 'Todavía no guardas nada en esta sección. Prueba con otro filtro.') : (en ? 'Tap «Save» on your arcana or your cards and they will appear here with their date, so you can come back to them anytime.' : 'Toca «Guardar» en tus arcanos o en tus cartas y aparecerán aquí con su fecha para volver a ellas cuando quieras.');
    $('l03-pg-ir').textContent = en ? 'See my arcana' : 'Ver mis arcanos';
  }
  // ---------- panel HUD de fecha: año con flechas y los 12 meses con cuántas cartas hay en cada uno ----------
  const cal = el('div', 'l03-cal'); cal.hidden = true; cal.setAttribute('role', 'dialog'); pg.append(cal);
  let calAnio = 0;
  const cierraCal = () => { if (cal.hidden) return false; cal.classList.remove('on'); pg.querySelector('.l03-pg-herr')?.setAttribute('aria-expanded', 'false'); setTimeout(() => { if (!cal.classList.contains('on')) cal.hidden = true; }, 220); return true; };
  function pintaCal() {
    const en = L() === 'en', l = leeGuardadas().filter((g) => filtro === 'todas' || (filtro === 'arcanos' ? g.tipo === 'nac' || g.tipo === 'anio' : g.tipo === filtro));
    const porMes = new Map(); l.forEach((g) => { const k = (g.guardada || '').slice(0, 7); porMes.set(k, (porMes.get(k) || 0) + 1); });
    const anios = [...new Set([...porMes.keys()].map((k) => +k.slice(0, 4)).concat(hoy().getFullYear()))].sort((a, b) => a - b);
    if (!calAnio) calAnio = mesSel ? +mesSel.slice(0, 4) : (anios.includes(hoy().getFullYear()) ? hoy().getFullYear() : anios[anios.length - 1]);
    const i = anios.indexOf(calAnio), totA = [...porMes].filter(([k]) => k.startsWith(`${calAnio}-`)).reduce((a, [, n]) => a + n, 0);
    cal.innerHTML = `<i class="l03-cal-esq a"></i><i class="l03-cal-esq b"></i><i class="l03-cal-esq c"></i><i class="l03-cal-esq d"></i>
      <p class="l03-cal-t">✦ ${en ? 'Go to a date' : 'Ir a una fecha'} ✦</p>
      <div class="l03-cal-anio"><button type="button" class="ant" ${i <= 0 ? 'disabled' : ''} aria-label="${en ? 'Previous year' : 'Año anterior'}"><svg viewBox="0 0 24 24"><path d="m15 5-7 7 7 7"/></svg></button>
        <span><b>${calAnio}</b><small>${totA} ${en ? (totA === 1 ? 'card' : 'cards') : (totA === 1 ? 'carta' : 'cartas')}</small></span>
        <button type="button" class="sig" ${i >= anios.length - 1 ? 'disabled' : ''} aria-label="${en ? 'Next year' : 'Año siguiente'}"><svg viewBox="0 0 24 24"><path d="m9 5 7 7-7 7"/></svg></button></div>
      <div class="l03-cal-meses"></div>
      <div class="l03-cal-pie"><button type="button" class="todo">${en ? 'All dates' : 'Todas las fechas'}</button><button type="button" class="hoy">${en ? 'This month' : 'Este mes'}</button></div>`;
    const grid = cal.querySelector('.l03-cal-meses'), km = isoDe(hoy()).slice(0, 7);
    MESES[L()].forEach((t, m) => {
      const k = `${calAnio}-${String(m + 1).padStart(2, '0')}`, n = porMes.get(k) || 0, b = el('button', 'l03-cal-m' + (k === mesSel ? ' sel' : '') + (k === km ? ' hoy' : '')); b.type = 'button'; b.disabled = !n;
      b.style.setProperty('--gc-c', MES_TEMA[m].hex); b.innerHTML = `<span>${t}</span><small>${n ? n : '·'}</small>`;
      b.addEventListener('click', () => { mesSel = k; sfx?.('l02Ver'); cierraCal(); pintaPagina(); }); grid.append(b);
    });
    cal.querySelector('.ant').addEventListener('click', () => { calAnio = anios[i - 1]; sfx?.('l02Ruleta'); pintaCal(); });
    cal.querySelector('.sig').addEventListener('click', () => { calAnio = anios[i + 1]; sfx?.('l02Ruleta'); pintaCal(); });
    cal.querySelector('.todo').addEventListener('click', () => { mesSel = ''; sfx?.('l02Volver'); cierraCal(); pintaPagina(); });
    const bh = cal.querySelector('.hoy'); bh.disabled = !porMes.get(km); bh.addEventListener('click', () => { mesSel = km; sfx?.('l02Ver'); cierraCal(); pintaPagina(); });
  }
  function abreCal(btn) {
    if (!cal.hidden && cal.classList.contains('on')) { cierraCal(); return; }
    calAnio = 0; pintaCal(); cal.hidden = false; void cal.offsetWidth; cal.classList.add('on'); btn.setAttribute('aria-expanded', 'true'); sfx?.('l02Categoria');
  }
  pg.addEventListener('click', (e) => { if (!cal.hidden && !e.target.closest('.l03-cal, .l03-pg-herr')) cierraCal(); });
  // detalle de una guardada: su significado y la opción de quitarla
  function detalle(g) {
    const en = L() === 'en', T = TIPOS(), c = document.createDocumentFragment();
    c.append(!g.mazo ? fichaArcano(g.carta) : g.tipo === 'mes' ? fichaMes(g.mazo.map((id) => MAZO[id - 1]), +(g.periodo || g.guardada).slice(5, 7) - 1) : fichaCarta(principal(g)), el('p', 'l03-calculo', `${en ? 'Saved on' : 'Guardada el'} ${fechaLarga(new Date(`${g.guardada}T12:00`))}`));
    const q = el('button', 'l03-vidrio', en ? 'Remove' : 'Quitar'); q.type = 'button';
    q.addEventListener('click', () => { const l = leeGuardadas().filter((x) => x.id !== g.id); escribe(l); sfx?.('desguardar'); cierraHoja(); pintaPagina(); });
    c.append(pie(q)); sfx?.('l02Ver');
    abreHoja(g.tipo === 'anio' ? `${T.anio} · ${g.anio}` : T[g.tipo] || T.dia, c, true);
  }
  function abreGuardadas() {
    clearTimeout(pgT); filtro = 'todas'; mesSel = ''; cal.hidden = true; cal.classList.remove('on'); pintaPagina(); setTimeout(() => { if (!pg.hidden && !enRev) runa.pause(); }, motion?.reduced ? 0 : 450); // la runa no se ve detrás de la página
    pg.hidden = false; void pg.offsetWidth; pg.classList.add('on'); root.classList.add('pg-on'); ambiente(); $('l03-pg-lista').scrollTop = 0; sfx?.('l02Categoria');
    if (location.hash !== '#l03.01') history.replaceState(null, '', '#l03.01');
  }
  const cierraPagina = () => {
    if (pg.hidden) return false; if (cierraCal()) return true; if (abierta && !enRev && !document.hidden) runa.play(); pg.classList.remove('on'); root.classList.remove('pg-on'); sfx?.('l02Volver'); ambiente(); pgT = setTimeout(() => { pg.hidden = true; }, motion?.reduced ? 0 : 420);
    if (location.hash === '#l03.01') history.replaceState(null, '', '#l03'); return true;
  };
  $('l03-pg-ir').addEventListener('click', () => { cierraPagina(); setTimeout(() => runa.pulso(.6), 200); });
  $('l03-pg-atras').addEventListener('click', () => { if (!cierraHoja()) cierraPagina(); });

  // la runa no tiene sonidos de fondo (bruma, alineación y destellos se quitaron); solo suenan los de la interfaz
  const ambiente = () => {};

  const abrir = () => {
    if (abierta) return; abierta = true; fechaOtra = ''; modo = 'dia'; t0 = 0;
    pinta(); pintaModo(); root.hidden = false; void root.offsetWidth; root.classList.add('abierta'); document.body.classList.add('en-l03');
    sfx?.('l02Entrar'); if (!runaR) runaR = makeRuna($('l03-runa'), { reducido: !!motion?.reduced }); runa.play(); globos().play(); ambiente(); raf = requestAnimationFrame(anima);
    // el revelado (WebGL + shaders) se prepara en un momento libre, no al tocar la carta: así el primer toque no se traba
    if (!revR) { const prep = () => { if (abierta && !revR) rev().calienta(); }; 'requestIdleCallback' in window ? requestIdleCallback(prep, { timeout: 1500 }) : setTimeout(prep, 900); }
    clearTimeout(tapaT); tapaT = setTimeout(() => { if (abierta) document.dispatchEvent(new CustomEvent('kura:l02', { detail: true })); }, motion?.reduced ? 0 : 460);
    if (!/^#l03(\.0[1-4])?$/.test(location.hash)) history.replaceState(null, '', '#l03');
  };
  const cerrar = () => {
    if (!abierta) return; abierta = false; clearTimeout(tapaT); hoja.hidden = velo.hidden = pg.hidden = true; pg.classList.remove('on'); root.classList.remove('pg-on'); hoja.classList.remove('on'); velo.classList.remove('on'); document.dispatchEvent(new CustomEvent('kura:l02', { detail: false }));
    sfx?.('entrarMundo'); ambiente(); root.classList.remove('abierta'); document.body.classList.remove('en-l03'); cancelAnimationFrame(raf);
    if (/^#l03(\.0[1-4])?$/.test(location.hash)) history.replaceState(null, '', '#l01');
    setTimeout(() => { if (!abierta) { root.hidden = true; runa.pause(); globos().set(false); } }, motion?.reduced ? 0 : 420);
  };
  $('l03-atras').addEventListener('click', () => { if (!cierraHoja() && !revR?.cerrar() && !cierraPagina()) cerrar(); });
  addEventListener('keydown', (e) => { if (abierta && e.key === 'Escape' && !cierraHoja() && !cierraPagina()) cerrar(); });
  document.addEventListener('visibilitychange', () => { if (!abierta) return; ambiente(); if (document.hidden) { runa.pause(); globos().pause(); } else if (!enRev) { runa.play(); globos().play(); } });

  return {
    abrir, cerrar, abierta: () => abierta,
    guardadas() { abrir(); if (pg.hidden) abreGuardadas(); },
    rapida() { abrir(); if (!pg.hidden) cierraPagina(); abreRapida(); },
    /** Visor: borra el registro de cartas reveladas (día y mes) para volver a probar la revelación. */
    restablecer() { try { localStorage.removeItem(CLAVE_REV); } catch {} carta.classList.remove('l03-no'); if (abierta) { pintaModo(); runa.pulso(.6); } },
    arcano(tipo) { abrir(); if (!pg.hidden) cierraPagina(); popArcano(tipo === 'nac' ? 'nac' : 'anio'); },
    look([x, y]) { tilt = [x, y]; root.style.setProperty('--tx', x.toFixed(3)); root.style.setProperty('--ty', y.toFixed(3)); if (!dedo) runa.look({ x, y }); },
    idioma() { relojClave = ''; if (abierta) { pinta(); pintaModo(); if (!pg.hidden) pintaPagina(); } },
  };
}
