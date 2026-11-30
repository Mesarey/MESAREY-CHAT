// L02.03 · Compatibilidad: sub-página del Horóscopo (misma escena de fondo que la L02).
// Dos medallones (tú y otro signo) unidos por un arco de luz, la afinidad del día y sus barras.
// Al tocar cualquiera de los dos medallones se abre un selector de los 12 signos con la misma estética
// (el de la izquierda cambia «tu» signo solo en esta pantalla). «¿Por qué estos resultados?» abre la hoja de lectura.
import { GLIFOS } from './signos.js';
import { guardados, estadoGuardar, guardaLectura } from './l024.js';

const ORDEN = ['aries', 'tauro', 'geminis', 'cancer', 'leo', 'virgo', 'libra', 'escorpio', 'sagitario', 'capricornio', 'acuario', 'piscis'];
const ELEM = ['f', 't', 'a', 'w', 'f', 't', 'a', 'w', 'f', 't', 'a', 'w']; // fuego, tierra, aire, agua
const FRASES = {
  alta: [['La conversación fluye cuando ambos tienen espacio para proponer.', 'Conversation flows when both have room to propose.'],
    ['Se entienden sin forzar: hoy es un buen día para planear juntos.', 'You understand each other easily: a good day to plan together.'],
    ['Hay chispa y calma a la vez; disfruten lo que ya comparten.', 'There is spark and calm at once; enjoy what you already share.']],
  media: [['Escucharse con paciencia convierte las diferencias en equilibrio.', 'Listening patiently turns differences into balance.'],
    ['Un gesto sencillo acerca más que cualquier argumento.', 'A simple gesture brings you closer than any argument.'],
    ['Respeten sus ritmos: cada quien aporta algo distinto.', 'Respect each other’s pace: each brings something different.']],
  baja: [['Hoy conviene ir despacio y elegir bien las palabras.', 'Today it helps to go slowly and choose words with care.'],
    ['Las diferencias enseñan; busquen un punto en común pequeño.', 'Differences teach; look for one small common ground.'],
    ['Den espacio a lo que cada uno necesita antes de decidir.', 'Give room to what each needs before deciding.']],
};
const ELEM_N = { f: ['Fuego', 'Fire'], t: ['Tierra', 'Earth'], a: ['Aire', 'Air'], w: ['Agua', 'Water'] };
const RELACION = {
  igual: ['Comparten elemento: se entienden con facilidad.', 'You share an element: you understand each other easily.'],
  suma: ['Sus elementos se complementan: uno impulsa al otro.', 'Your elements complement each other: one lifts the other.'],
  reto: ['Sus elementos son distintos: piden paciencia y escucha.', 'Your elements differ: they ask for patience and listening.'],
  contraste: ['Sus elementos contrastan: aprenden mucho uno del otro.', 'Your elements contrast: you learn a lot from each other.'],
};
const relacion = (a, b) => { const p = [ELEM[a], ELEM[b]].sort().join(''); return ELEM[a] === ELEM[b] ? 'igual' : (p === 'af' || p === 'tw') ? 'suma' : (p === 'ft' || p === 'aw') ? 'reto' : 'contraste'; };
const hash = (s) => { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
const clamp = (v) => Math.max(38, Math.min(98, Math.round(v)));

/** Afinidad del día entre dos signos (0–100) y sus tres barras. Siempre igual el mismo día. */
export function afinidad(a, b, dia = new Date().toISOString().slice(0, 10)) {
  const ea = ELEM[a], eb = ELEM[b];
  const par = [ea, eb].sort().join('');
  let base = a === b ? 80 : ea === eb ? 88 : (par === 'af' || par === 'tw') ? 82 : (par === 'ft' || par === 'aw') ? 60 : 54;
  if (Math.abs(a - b) === 6) base += 5; // signos opuestos: se complementan
  const j = (k) => ((hash(`${dia}|${Math.min(a, b)}|${Math.max(a, b)}|${k}`) % 1000) / 1000 - .5);
  const total = clamp(base + j('t') * 10);
  return { total, com: clamp(total + j('c') * 16), emo: clamp(total + j('e') * 16), val: clamp(total + j('v') * 16) };
}

export function setupL023({ $, t, lang, sfx, toast, nombre, tuSigno }) {
  const root = $('l02'), hoja = $('l023-hoja'), lect = $('l023-lect'), lista = $('l023-lista');
  const L = () => (lang() === 'en' ? 'en' : 'es');
  const dia = () => new Date().toISOString().slice(0, 10);
  let yo = null, otro = null, lado = 'otro', activa = false, entrada = null;

  lista.innerHTML = ORDEN.map((id, i) => `<button type="button" class="l023-op" data-i="${i}"><span class="l023-op-aro"><svg viewBox="0 0 24 24" aria-hidden="true">${GLIFOS[id]}</svg></span><b></b></button>`).join('');

  const pinta = () => {
    const l = L(), k = l === 'en' ? 1 : 0;
    if (yo == null) yo = tuSigno();
    if (otro == null) otro = (yo + 10) % 12;
    if (activa) $('l02-h').textContent = t('l02Compat');
    $('l023-g1').innerHTML = GLIFOS[ORDEN[yo]]; $('l023-g2').innerHTML = GLIFOS[ORDEN[otro]];
    $('l023-n1').textContent = t('l02Tu').replace('{s}', nombre(yo));
    $('l023-n2').textContent = nombre(otro);
    const par = `${nombre(yo)} + ${nombre(otro)}`, r = afinidad(yo, otro);
    $('l023-par').textContent = par; $('l023-pct').textContent = `${r.total} %`;
    [['com', r.com], ['emo', r.emo], ['val', r.val]].forEach(([c, v]) => $(`l023-b-${c}`).style.setProperty('--v', (v / 100).toFixed(2)));
    const pool = r.total >= 78 ? FRASES.alta : r.total >= 62 ? FRASES.media : FRASES.baja;
    const frase = pool[hash(`${yo}|${otro}|${dia()}`) % pool.length][k];
    $('l023-frase').textContent = frase;
    // lo que se guarda: pareja, afinidad, barras y frase del día
    entrada = { clave: `c|${yo}|${otro}|${dia()}`, tipo: 'compat', titulo: par, sub: `${r.total} % · ${t('l02Afinidad')}`,
      bloques: [{ h: `${t('l02Com')} ${r.com} % · ${t('l02Emo')} ${r.emo} % · ${t('l02Val')} ${r.val} %`, p: frase }] };
    estadoGuardar($('l023-guardar'), guardados.existe(entrada.clave), t);
    // hoja de lectura
    $('l023-lect-par').textContent = par; $('l023-lect-pct').textContent = `${r.total} %`;
    const el = (i) => ELEM_N[ELEM[i]][k];
    $('l023-lect-el').textContent = (l === 'en' ? `${nombre(yo)} is ${el(yo)} and ${nombre(otro)} is ${el(otro)}. ` : `${nombre(yo)} es de ${el(yo)} y ${nombre(otro)} de ${el(otro)}. `) + RELACION[relacion(yo, otro)][k];
    // selector: marca el signo del lado que se está cambiando
    $('l023-elige').querySelector('span').textContent = t(lado === 'yo' ? 'l02EligeTu' : 'l02Elige');
    const actual = lado === 'yo' ? yo : otro, fijo = lado === 'yo' ? otro : yo;
    lista.querySelectorAll('.l023-op').forEach((b) => { const i = +b.dataset.i; b.querySelector('b').textContent = nombre(i); b.classList.toggle('on', i === actual); b.classList.toggle('yo', i === fijo && lado === 'otro'); });
  };
  // las barras se llenan al entrar o al cambiar de signo
  const llena = () => { root.classList.remove('l023-llena'); void root.offsetWidth; requestAnimationFrame(() => root.classList.add('l023-llena')); };

  const abre = (h) => { h.hidden = false; void h.offsetWidth; h.classList.add('abierta'); };
  const cierra = (h) => { h.classList.remove('abierta'); setTimeout(() => { if (!h.classList.contains('abierta')) h.hidden = true; }, 380); };
  const abierta = () => [hoja, lect].find((h) => !h.hidden && h.classList.contains('abierta'));
  root.querySelectorAll('.l023-cambiar').forEach((b) => b.addEventListener('click', () => { lado = b.dataset.lado; sfx?.('tap'); pinta(); abre(hoja); }));
  $('l023-porque').addEventListener('click', () => { sfx?.('tap'); pinta(); lect.querySelector('.l023-panel').scrollTop = 0; abre(lect); });
  hoja.addEventListener('click', (e) => {
    const op = e.target.closest('.l023-op');
    if (op) { const i = +op.dataset.i; if (lado === 'yo') yo = i; else otro = i; sfx?.('tap'); pinta(); llena(); cierra(hoja); return; }
    if (e.target === hoja || e.target.closest('.l023-x')) { sfx?.('closeLegal'); cierra(hoja); }
  });
  lect.addEventListener('click', (e) => { if (e.target === lect || e.target.closest('.l023-x')) { sfx?.('closeLegal'); cierra(lect); } });
  $('l023-guardar').addEventListener('click', () => guardaLectura($('l023-guardar'), entrada, { t, sfx, toast }));
  document.addEventListener('kura:guardados', () => { if (entrada) estadoGuardar($('l023-guardar'), guardados.existe(entrada.clave), t); });
  document.addEventListener('kura:lang', () => { if (activa) pinta(); });

  return {
    activa: () => activa,
    abrir() { activa = true; yo = tuSigno(); pinta(); root.classList.add('en-compat'); llena(); if (location.hash !== '#l02.03') history.replaceState(null, '', '#l02.03'); },
    cerrar() {
      if (!activa) return; activa = false; [hoja, lect].forEach(cierra); root.classList.remove('en-compat', 'l023-llena'); $('l02-h').textContent = t('l01Horoscopo');
      if (location.hash === '#l02.03') history.replaceState(null, '', '#l02');
    },
    hojaAbierta: () => !!abierta(),
    cerrarHoja: () => { const h = abierta(); if (h) cierra(h); },
  };
}
