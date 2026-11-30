// L02.03 · Compatibilidad: sub-página del Horóscopo (misma escena de fondo que la L02).
// Dos medallones (tú y otro signo) unidos por un arco de luz, la afinidad del periodo y sus barras.
// Datos y fórmula de js/horoscopo.js (paquete Horóscopo de Alaira): barras 0–100 según la separación zodiacal con una
// pequeña variación editorial por periodo, afinidad = promedio; el resultado no depende del orden de los signos.
// «Opuesto» pone el signo opuesto del zodiaco (seis signos adelante).
// Al tocar cualquiera de los dos medallones se abre un selector de los 12 signos con la misma estética
// (el de la izquierda cambia «tu» signo solo en esta pantalla). «¿Por qué estos resultados?» abre la hoja de lectura.
import { GLIFOS } from './signos.js';
import { pareja, signos as SIG, elementoTxt, modalidadTxt, nota } from './horoscopo.js';
import { guardados, estadoGuardar, guardaLectura } from './l024.js';

const ORDEN = ['aries', 'tauro', 'geminis', 'cancer', 'leo', 'virgo', 'libra', 'escorpio', 'sagitario', 'capricornio', 'acuario', 'piscis'];
export function setupL023({ $, t, lang, sfx, toast, nombre, tuSigno }) {
  const root = $('l02'), hoja = $('l023-hoja'), lect = $('l023-lect'), lista = $('l023-lista');
  const L = () => (lang() === 'en' ? 'en' : 'es');
  // periodo de la afinidad: Hoy · Semana · Mes (cada uno con su propia clave, estable en todo el periodo)
  let per = 'hoy';
  const dia = () => new Date().toISOString().slice(0, 10);
  const afTxt = () => t(per === 'hoy' ? 'l02Afinidad' : per === 'semana' ? 'l02AfinidadSemana' : 'l02AfinidadMes');
  /** Tu opuesto en el zodiaco (seis signos adelante): Aries–Libra, Tauro–Escorpio, Géminis–Sagitario… */
  const opuesto = () => SIG[yo].opuesto;
  let yo = null, otro = null, lado = 'otro', activa = false, entrada = null, antes = null, modoOp = false;

  lista.innerHTML = ORDEN.map((id, i) => `<button type="button" class="l023-op" data-i="${i}"><span class="l023-op-aro"><svg viewBox="0 0 24 24" aria-hidden="true">${GLIFOS[id]}</svg></span><b></b></button>`).join('');

  const pinta = () => {
    const l = L(), k = l === 'en' ? 1 : 0;
    if (yo == null) yo = tuSigno();
    if (otro == null) otro = (yo + 10) % 12;
    if (activa) $('l02-h').textContent = t('l02Compat');
    $('l023-g1').innerHTML = GLIFOS[ORDEN[yo]]; $('l023-g2').innerHTML = GLIFOS[ORDEN[otro]];
    $('l023-n1').textContent = t('l02Tu').replace('{s}', nombre(yo));
    $('l023-n2').textContent = nombre(otro);
    const par = `${nombre(yo)} + ${nombre(otro)}`, r = pareja(yo, otro, per, l), ind = r.indicadores;
    $('l023-par').textContent = par; $('l023-pct').textContent = `${r.afinidad} %`;
    [['com', ind.comunicacion], ['emo', ind.emocion], ['val', ind.valores]].forEach(([c, v]) => $(`l023-b-${c}`).style.setProperty('--v', (v / 100).toFixed(2)));
    $('l023-frase').textContent = r.resumen;
    // lo que se guarda: copia por id de par y periodo, con su revisión
    entrada = { clave: r.id, tipo: 'compat', titulo: par, sub: `${r.afinidad} % · ${afTxt()}`, revision: r.revision,
      bloques: [{ h: `${t('l02Com')} ${ind.comunicacion} % · ${t('l02Emo')} ${ind.emocion} % · ${t('l02Val')} ${ind.valores} %`, p: r.resumen },
        { p: r.lectura }, { h: t('l02PorqueT2'), p: r.explicacion }, { h: t('l02AreaConsejo'), p: r.consejo }] };
    estadoGuardar($('l023-guardar'), guardados.existe(entrada.clave), t);
    // botón «Opuesto»: encendido cuando el otro signo es tu opuesto del periodo
    const bo = $('l023-opuesto');
    bo.classList.toggle('on', modoOp); bo.setAttribute('aria-pressed', String(modoOp));
    root.querySelectorAll('.l023-tab').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.per === per)));
    // hoja «¿Por qué estos resultados?»: separación zodiacal (elemento y modalidad), reflexión, consejo y nota
    $('l023-lect-par').textContent = par; $('l023-lect-pct').textContent = `${r.afinidad} %`;
    const desc = (i) => `${nombre(i)}: ${elementoTxt(SIG[i].elemento, l)}, ${modalidadTxt(SIG[i].modalidad, l)}`;
    $('l023-lect-el').textContent = yo === otro ? desc(yo) : `${desc(yo)} · ${desc(otro)}`;
    $('l023-lect-why').textContent = r.explicacion;
    $('l023-lect-bars').textContent = `${t('l02Com')} ${ind.comunicacion} · ${t('l02Emo')} ${ind.emocion} · ${t('l02Val')} ${ind.valores}`;
    $('l023-lect-txt').textContent = r.lectura;
    $('l023-lect-consejo').textContent = r.consejo;
    $('l023-lect-nota').textContent = nota(l);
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
  const ponOpuesto = () => {
    otro = opuesto();
    toast?.(t('l02OpuestoToast2').replace('{s}', nombre(otro)));
  };
  // Opuesto: pone a tu opuesto del periodo (y lo sigue al cambiar de periodo); al tocarlo otra vez vuelve al signo que tenías
  $('l023-opuesto').addEventListener('click', () => {
    if (modoOp) { modoOp = false; if (antes != null) otro = antes; antes = null; sfx?.('tap'); }
    else { modoOp = true; antes = otro; ponOpuesto(); sfx?.('portal'); }
    pinta(); llena();
  });
  // Hoy · Semana · Mes
  root.querySelectorAll('.l023-tab').forEach((b) => b.addEventListener('click', () => {
    if (per === b.dataset.per) return; per = b.dataset.per; sfx?.('tap'); if (modoOp) otro = opuesto(); pinta(); llena();
    const c = root.querySelector('.l023-abajo'); c.classList.remove('cambia'); void c.offsetWidth; c.classList.add('cambia');
  }));
  $('l023-porque').addEventListener('click', () => { sfx?.('tap'); pinta(); lect.querySelector('.l023-panel').scrollTop = 0; abre(lect); });
  hoja.addEventListener('click', (e) => {
    const op = e.target.closest('.l023-op');
    if (op) { const i = +op.dataset.i; if (lado === 'yo') { yo = i; if (modoOp) otro = opuesto(); } else { otro = i; modoOp = false; antes = null; } sfx?.('tap'); pinta(); llena(); cierra(hoja); return; }
    if (e.target === hoja || e.target.closest('.l023-x')) { sfx?.('closeLegal'); cierra(hoja); }
  });
  lect.addEventListener('click', (e) => { if (e.target === lect || e.target.closest('.l023-x')) { sfx?.('closeLegal'); cierra(lect); } });
  $('l023-guardar').addEventListener('click', () => guardaLectura($('l023-guardar'), entrada, { t, sfx, toast }));
  document.addEventListener('kura:guardados', () => { if (entrada) estadoGuardar($('l023-guardar'), guardados.existe(entrada.clave), t); });
  document.addEventListener('kura:lang', () => { if (activa) pinta(); });

  return {
    activa: () => activa,
    abrir() { activa = true; yo = tuSigno(); per = 'hoy'; antes = null; modoOp = false; pinta(); root.classList.add('en-compat'); llena(); if (location.hash !== '#l02.03') history.replaceState(null, '', '#l02.03'); },
    cerrar() {
      if (!activa) return; activa = false; [hoja, lect].forEach(cierra); root.classList.remove('en-compat', 'l023-llena'); $('l02-h').textContent = t('l01Horoscopo');
      if (location.hash === '#l02.03') history.replaceState(null, '', '#l02');
    },
    hojaAbierta: () => !!abierta(),
    cerrarHoja: () => { const h = abierta(); if (h) cierra(h); },
  };
}
