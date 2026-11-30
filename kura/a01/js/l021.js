// L02.01 · Mi día / Mi semana / Mi mes: la lectura completa del periodo elegido en la L02 («Ver mi día»).
// Arriba el signo y la fecha, un sello con su glifo y, en una tarjeta de cristal: título, tres párrafos,
// Energía · Amor · Enfoque en estrellas, el consejo del periodo y «Guardar lectura».
// La lectura viene de js/horoscopo.js (paquete Horóscopo de Alaira): la misma para el signo durante todo el periodo.
import { GLIFOS } from './signos.js';
import { lectura } from './horoscopo.js';
import { guardados, estadoGuardar, guardaLectura } from './l024.js';

const MEDIDAS = [['energia', 'l02Energia'], ['amor', 'l02Amor'], ['enfoque', 'l02Enfoque']];

export function setupL021({ $, t, sfx, toast }) {
  const root = $('l02'), caja = root.querySelector('.l021-scroll');
  let activa = false, actual = null;

  /** Pinta la lectura: i = signo (0–11), id del signo, nombre visible, periodo ('hoy' | 'semana' | 'mes'), idioma. */
  const pinta = ({ i, id, nombre, per, l }) => {
    const d = new Date(), loc = l === 'en' ? 'en-US' : 'es-MX';
    const f = (x, o) => x.toLocaleDateString(loc, o).replace('.', '');
    let cuando;
    if (per === 'hoy') cuando = `${t('l02Hoy')}, ${f(d, { day: 'numeric', month: 'short' })}`;
    else if (per === 'semana') { const a = new Date(d); a.setDate(d.getDate() - ((d.getDay() + 6) % 7)); const b = new Date(a); b.setDate(a.getDate() + 6); cuando = `${t('l02Semana')}, ${f(a, { day: 'numeric', month: 'short' })} – ${f(b, { day: 'numeric', month: 'short' })}`; }
    else { const m = f(d, { month: 'long' }); cuando = m.charAt(0).toUpperCase() + m.slice(1); }
    $('l021-sub').textContent = `${nombre} · ${cuando}`;
    $('l021-glifo').innerHTML = GLIFOS[id];
    const r = lectura(i, per, l), medidas = MEDIDAS.map(([k, tt]) => ({ t: tt, n: r.indicadores[k] }));
    $('l021-titulo').textContent = r.titulo;
    const tx = $('l021-texto'); tx.replaceChildren(...r.lectura.map((p) => { const e = document.createElement('p'); e.textContent = p; return e; }));
    // la pregunta del periodo, para quedarte pensando
    const q = document.createElement('p'); q.className = 'l021-pregunta'; q.textContent = r.pregunta; tx.append(q);
    $('l021-medidas').innerHTML = medidas.map((m) => `<div class="l021-medida"><span>${t(m.t)}</span><span class="l022-est" role="img" aria-label="${t('l02Estrellas').replace('{n}', m.n)}">${Array.from({ length: 5 }, (_, j) => `<i class="${j < m.n ? 'on' : ''}"></i>`).join('')}</span></div>`).join('');
    $('l021-consejo-t').textContent = t(per === 'hoy' ? 'l02ConsejoDia' : per === 'semana' ? 'l02ConsejoSemana' : 'l02ConsejoMes');
    $('l021-consejo').textContent = `“${r.consejo}”`;
    // lo que se guarda: el texto tal como se leyó
    actual = { clave: `${r.id}:detalle`, tipo: 'dia', signo: id, titulo: r.titulo, sub: `${nombre} · ${cuando}`, revision: r.revision,
      bloques: [...r.lectura.map((p) => ({ p })), { p: r.pregunta }, { h: medidas.map((m) => t(m.t)).join(' · '), p: medidas.map((m) => '✦'.repeat(m.n) + '✧'.repeat(5 - m.n)).join('   ') },
        { h: $('l021-consejo-t').textContent, p: `“${r.consejo}”` }] };
    estadoGuardar($('l021-guardar'), guardados.existe(actual.clave), t);
    if (activa) $('l02-h').textContent = t(per === 'hoy' ? 'l02MiDia' : per === 'semana' ? 'l02MiSemana' : 'l02MiMes');
  };

  $('l021-guardar').addEventListener('click', () => guardaLectura($('l021-guardar'), actual, { t, sfx, toast }));
  document.addEventListener('kura:guardados', () => { if (actual) estadoGuardar($('l021-guardar'), guardados.existe(actual.clave), t); });

  return {
    activa: () => activa,
    pinta,
    abrir(datos) {
      activa = true; pinta(datos); caja.scrollTop = 0;
      root.classList.add('en-dia');
      const a = $('l021'); a.classList.remove('entra'); void a.offsetWidth; a.classList.add('entra');
      if (location.hash !== '#l02.01') history.replaceState(null, '', '#l02.01');
    },
    cerrar() {
      if (!activa) return; activa = false; root.classList.remove('en-dia'); $('l02-h').textContent = t('l01Horoscopo');
      if (location.hash === '#l02.01') history.replaceState(null, '', '#l02');
    },
  };
}
