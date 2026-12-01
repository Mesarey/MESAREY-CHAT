// L02.03 · Compatibilidad: sub-página del Horóscopo (misma escena de fondo que la L02).
// Dos medallones (tú y otro signo) unidos por un arco de luz, la afinidad del periodo y sus barras.
// Datos y fórmula de js/horoscopo.js (paquete Horóscopo de Alaira): barras 0–100 según la separación zodiacal con una
// pequeña variación editorial por periodo, afinidad = promedio; el resultado no depende del orden de los signos.
// El botón del centro es un ciclo: 1.º tu mejor afinidad del periodo, 2.º tu mayor reto (la más baja), 3.º vuelve a tu signo elegido.
// Al tocar cualquiera de los dos medallones se abre un selector de los 12 signos con la misma estética
// (el de la izquierda cambia «tu» signo solo en esta pantalla). «¿Por qué estos resultados?» abre la hoja de lectura.
import { GLIFOS } from './signos.js';
import { etiquetaPeriodo, pareja, signos as SIG, elementoTxt, modalidadTxt, nota } from './horoscopo.js';
import { guardados, estadoGuardar, guardaLectura } from './l024.js';

const ORDEN = ['aries', 'tauro', 'geminis', 'cancer', 'leo', 'virgo', 'libra', 'escorpio', 'sagitario', 'capricornio', 'acuario', 'piscis'];
export function setupL023({ $, t, lang, sfx, toast, nombre, tuSigno }) {
  const root = $('l02'), hoja = $('l023-hoja'), lect = $('l023-lect'), lista = $('l023-lista');
  const L = () => (lang() === 'en' ? 'en' : 'es');
  // periodo de la afinidad: Hoy · Semana · Mes (cada uno con su propia clave, estable en todo el periodo)
  let per = 'hoy';
    const afTxt = () => t(per === 'hoy' ? 'l02Afinidad' : per === 'semana' ? 'l02AfinidadSemana' : 'l02AfinidadMes');
  /** Extremos del periodo: el signo con mayor y con menor afinidad contigo (puede ser tu propio signo). */
  const extremo = (cual) => {
    let mejor = 0, peor = 0, vMax = -1, vMin = 999;
    for (let j = 0; j < 12; j++) { const a = pareja(yo, j, per, L()).afinidad; if (a > vMax) { vMax = a; mejor = j; } if (a < vMin) { vMin = a; peor = j; } }
    return cual === 1 ? mejor : peor;
  };
  let yo = null, otro = null, lado = 'otro', activa = false, entrada = null, antes = null, modo = 0; // modo: 0 libre · 1 mejor · 2 reto

  lista.innerHTML = ORDEN.map((id, i) => `<button type="button" class="l023-op" data-i="${i}"><span class="l023-op-aro"><svg viewBox="0 0 24 24" aria-hidden="true">${GLIFOS[id]}</svg></span><b></b></button>`).join('');

  // los nombres van centrados dentro del aro; si un nombre es largo (You · Sagittarius) se achica para no tocarlo
  const ajustaNombres = () => ['l023-t1', 'l023-t2'].forEach((id) => {
    const tx = $(id); tx.style.fontSize = '';
    const w = tx.getComputedTextLength?.() || 0, max = +tx.dataset.max;
    if (w > max) tx.style.fontSize = `${(parseFloat(getComputedStyle(tx).fontSize) * max / w).toFixed(2)}px`;
  });
  const pinta = () => {
    const l = L(), k = l === 'en' ? 1 : 0;
    if (yo == null) yo = tuSigno();
    if (otro == null) otro = (yo + 10) % 12;
    if (activa) $('l02-h').textContent = t('l02Compat');
    $('l023-g1').innerHTML = GLIFOS[ORDEN[yo]]; $('l023-g2').innerHTML = GLIFOS[ORDEN[otro]];
    $('l023-n1').textContent = t('l02Tu').replace('{s}', nombre(yo));
    $('l023-n2').textContent = nombre(otro);
    ajustaNombres();
    const par = `${nombre(yo)} + ${nombre(otro)}`, r = pareja(yo, otro, per, l), ind = r.indicadores;
    $('l023-par').textContent = par; $('l023-pct').textContent = `${r.afinidad} %`;
    [['com', ind.comunicacion], ['emo', ind.emocion], ['val', ind.valores]].forEach(([c, v]) => $(`l023-b-${c}`).style.setProperty('--v', (v / 100).toFixed(2)));
    $('l023-frase').textContent = r.resumen;
    $('l023-fecha').textContent = etiquetaPeriodo(per, l);
    // lo que se guarda: copia por id de par y periodo, con su revisión
    entrada = { clave: r.id, tipo: 'compat', titulo: par, sub: `${r.afinidad} % · ${afTxt()} · ${etiquetaPeriodo(per, l)}`, revision: r.revision,
      bloques: [{ h: `${t('l02Com')} ${ind.comunicacion} % · ${t('l02Emo')} ${ind.emocion} % · ${t('l02Val')} ${ind.valores} %`, p: r.resumen },
        { p: r.lectura }, { h: t('l02PorqueT2'), p: r.explicacion }, { h: t('l02AreaConsejo'), p: r.consejo }] };
    estadoGuardar($('l023-guardar'), guardados.existe(entrada.clave), t);
    // botón del ciclo: muestra en qué extremo está (mejor afinidad o mayor reto)
    const bo = $('l023-opuesto');
    bo.dataset.modo = $('l023-medallas').dataset.modo = ['', 'mejor', 'reto'][modo]; bo.setAttribute('aria-label', t(['l02CicloLabel', 'l02CicloMejor', 'l02CicloReto'][modo]));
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
  const perDe = () => t(per === 'hoy' ? 'l02DeHoy' : per === 'semana' ? 'l02DeSemana' : 'l02DeMes');
  // aviso del ciclo: banner difuminado justo debajo de los dos signos (aparece y se va solo)
  let avisoT = 0;
  const avisa = () => {
    const txt = !modo ? t('l02CicloVuelve').replace('{s}', nombre(otro))
      : t(modo === 1 ? 'l02CicloMejorToast' : 'l02CicloRetoToast').replace('{p}', perDe()).replace('{s}', nombre(otro)).replace('{n}', pareja(yo, otro, per, L()).afinidad);
    const k = txt.lastIndexOf(': '), av = $('l023-aviso');
    av.querySelector('.l023-aviso-t').textContent = k > 0 ? txt.slice(0, k) : txt;
    av.querySelector('.l023-aviso-s').textContent = k > 0 ? txt.slice(k + 2) : '';
    av.dataset.modo = ['vuelve', 'mejor', 'reto'][modo];
    av.classList.remove('on'); void av.offsetWidth; av.classList.add('on'); root.classList.add('l023-avisando');
    clearTimeout(avisoT); avisoT = setTimeout(() => { av.classList.remove('on'); root.classList.remove('l023-avisando'); }, 2600);
  };
  // ciclo: mejor afinidad → mayor reto → tu signo elegido (y los extremos siguen al periodo y a tu signo)
  $('l023-opuesto').addEventListener('click', () => {
    if (modo === 0) antes = otro;
    modo = (modo + 1) % 3;
    if (modo) otro = extremo(modo); else { if (antes != null) otro = antes; antes = null; }
    sfx?.('l023Ciclo'); avisa(); pinta(); llena();
    const bo = $('l023-opuesto'); bo.classList.remove('gira'); void bo.offsetWidth; bo.classList.add('gira');
  });
  // Hoy · Semana · Mes
  root.querySelectorAll('.l023-tab').forEach((b) => b.addEventListener('click', () => {
    if (per === b.dataset.per) return; per = b.dataset.per; sfx?.('tap'); if (modo) otro = extremo(modo); pinta(); llena();
    const c = root.querySelector('.l023-abajo'); c.classList.remove('cambia'); void c.offsetWidth; c.classList.add('cambia');
  }));
  $('l023-porque').addEventListener('click', () => { sfx?.('tap'); pinta(); lect.querySelector('.l023-panel').scrollTop = 0; abre(lect); });
  hoja.addEventListener('click', (e) => {
    const op = e.target.closest('.l023-op');
    if (op) { const i = +op.dataset.i; if (lado === 'yo') { yo = i; if (modo) otro = extremo(modo); } else { otro = i; modo = 0; antes = null; } sfx?.('tap'); pinta(); llena(); cierra(hoja); return; }
    if (e.target === hoja || e.target.closest('.l023-x')) { sfx?.('closeLegal'); cierra(hoja); }
  });
  lect.addEventListener('click', (e) => { if (e.target === lect || e.target.closest('.l023-x')) { sfx?.('closeLegal'); cierra(lect); } });
  $('l023-guardar').addEventListener('click', () => guardaLectura($('l023-guardar'), entrada, { t, sfx, toast }));
  document.addEventListener('kura:guardados', () => { if (entrada) estadoGuardar($('l023-guardar'), guardados.existe(entrada.clave), t); });
  document.addEventListener('kura:lang', () => { if (activa) pinta(); });

  return {
    activa: () => activa,
    repinta() { if (activa) { pinta(); llena(); } },
    abrir() { root.scrollLeft = root.scrollTop = 0; activa = true; yo = tuSigno(); per = 'hoy'; antes = null; modo = 0; pinta(); root.classList.add('en-compat'); llena(); if (location.hash !== '#l02.03') history.replaceState(null, '', '#l02.03'); },
    cerrar() {
      if (!activa) return; activa = false; [hoja, lect].forEach(cierra); clearTimeout(avisoT); $('l023-aviso').classList.remove('on'); root.classList.remove('en-compat', 'l023-llena', 'l023-avisando'); $('l02-h').textContent = t('l01Horoscopo');
      if (location.hash === '#l02.03') history.replaceState(null, '', '#l02');
    },
    hojaAbierta: () => !!abierta(),
    cerrarHoja: () => { const h = abierta(); if (h) cierra(h); },
  };
}
