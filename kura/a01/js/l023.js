// L02.03 · Compatibilidad: sub-página del Horóscopo (misma escena de fondo que la L02).
// Dos medallones (tú y otro signo) unidos por un arco de luz, la afinidad del día y sus barras.
// Al tocar el segundo signo se abre un selector de los 12 signos con la misma estética.
import { GLIFOS } from './signos.js';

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
  const root = $('l02'), hoja = $('l023-hoja'), lista = $('l023-lista');
  const L = () => (lang() === 'en' ? 'en' : 'es');
  let otro = null, activa = false;

  lista.innerHTML = ORDEN.map((id, i) => `<button type="button" class="l023-op" data-i="${i}"><span class="l023-op-aro"><svg viewBox="0 0 24 24" aria-hidden="true">${GLIFOS[id]}</svg></span><b></b></button>`).join('');

  const pinta = () => {
    const yo = tuSigno(), l = L();
    if (activa) $('l02-h').textContent = t('l02Compat');
    if (otro == null) otro = (yo + 10) % 12;
    $('l023-g1').innerHTML = GLIFOS[ORDEN[yo]]; $('l023-g2').innerHTML = GLIFOS[ORDEN[otro]];
    $('l023-n1').textContent = t('l02Tu').replace('{s}', nombre(yo));
    $('l023-n2').textContent = nombre(otro);
    $('l023-par').textContent = `${nombre(yo)} + ${nombre(otro)}`;
    const r = afinidad(yo, otro);
    $('l023-pct').textContent = `${r.total} %`;
    [['com', r.com], ['emo', r.emo], ['val', r.val]].forEach(([k, v]) => $(`l023-b-${k}`).style.setProperty('--v', (v / 100).toFixed(2)));
    const pool = r.total >= 78 ? FRASES.alta : r.total >= 62 ? FRASES.media : FRASES.baja;
    $('l023-frase').textContent = pool[hash(`${yo}|${otro}|${new Date().toISOString().slice(0, 10)}`) % pool.length][l === 'en' ? 1 : 0];
    lista.querySelectorAll('.l023-op').forEach((b) => { const i = +b.dataset.i; b.querySelector('b').textContent = nombre(i); b.classList.toggle('on', i === otro); b.classList.toggle('yo', i === yo); });
  };
  // las barras se llenan al entrar o al cambiar de signo
  const llena = () => { root.classList.remove('l023-llena'); void root.offsetWidth; requestAnimationFrame(() => root.classList.add('l023-llena')); };

  const abrirHoja = () => { sfx?.('tap'); pinta(); hoja.hidden = false; void hoja.offsetWidth; hoja.classList.add('abierta'); };
  const cerrarHoja = () => { hoja.classList.remove('abierta'); setTimeout(() => { if (!hoja.classList.contains('abierta')) hoja.hidden = true; }, 380); };
  $('l023-cambiar').addEventListener('click', abrirHoja);
  hoja.addEventListener('click', (e) => {
    const op = e.target.closest('.l023-op');
    if (op) { otro = +op.dataset.i; sfx?.('tap'); pinta(); llena(); cerrarHoja(); return; }
    if (e.target === hoja || e.target.closest('.l023-x')) { sfx?.('closeLegal'); cerrarHoja(); }
  });
  $('l023-guardar').addEventListener('click', () => {
    sfx?.('guardar');
    try { const k = 'kura.compat.guardadas', g = JSON.parse(localStorage.getItem(k) || '[]'); g.unshift({ a: tuSigno(), b: otro, dia: new Date().toISOString().slice(0, 10) }); localStorage.setItem(k, JSON.stringify(g.slice(0, 50))); } catch {}
    toast?.(t('l02Guardada'));
  });
  document.addEventListener('kura:lang', () => { if (activa) pinta(); });

  return {
    activa: () => activa,
    abrir() { activa = true; pinta(); root.classList.add('en-compat'); llena(); if (location.hash !== '#l02.03') history.replaceState(null, '', '#l02.03'); },
    cerrar() {
      if (!activa) return; activa = false; cerrarHoja(); root.classList.remove('en-compat', 'l023-llena'); $('l02-h').textContent = t('l01Horoscopo');
      if (location.hash === '#l02.03') history.replaceState(null, '', '#l02');
    },
    hojaAbierta: () => !hoja.hidden,
    cerrarHoja,
  };
}
