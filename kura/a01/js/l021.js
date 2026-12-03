// L02.01 · Mi día / Mi semana / Mi mes: la lectura completa del periodo elegido en la L02 («Ver mi día»).
// Arriba el signo y la fecha, un sello con su glifo y, en una tarjeta de cristal: título, tres párrafos,
// Energía · Amor · Enfoque en estrellas, el consejo del periodo y «Guardar lectura».
// La lectura viene de js/horoscopo.js (paquete Horóscopo de Alaira): la misma para el signo durante todo el periodo.
import { GLIFOS } from './signos.js';
import { lectura, etiquetaPeriodo } from './horoscopo.js';
import { guardados, estadoGuardar, guardaLectura } from './l024.js';

const MEDIDAS = [['energia', 'l02Energia'], ['amor', 'l02Amor'], ['enfoque', 'l02Enfoque']];

export function setupL021({ $, t, sfx, toast }) {
  const root = $('l02'), caja = root.querySelector('.l021-scroll');
  let activa = false, actual = null;

  /** Pinta la lectura: i = signo (0–11), id del signo, nombre visible, periodo ('hoy' | 'semana' | 'mes'), idioma. */
  // flechita abajo: indica que hay más por leer; se va al llegar al final
  const desliza = () => $('l021-flecha').classList.toggle('ver', caja.scrollHeight - caja.clientHeight - caja.scrollTop > 24);
  caja.addEventListener('scroll', desliza, { passive: true });
  const pinta = ({ i, id, nombre, per, l }) => {
    // el periodo con su fecha completa: «Lunes 30 de noviembre de 2026», «30 nov – 6 dic 2026», «Noviembre de 2026»
    const cuando = etiquetaPeriodo(per, l);
    $('l021-sub').textContent = `${nombre} · ${cuando}`;
    $('l021-glifo').innerHTML = GLIFOS[id];
    const r = lectura(i, per, l), medidas = MEDIDAS.map(([k, tt]) => ({ t: tt, n: r.indicadores[k] }));
    $('l021-titulo').textContent = r.titulo;
    const tx = $('l021-texto'); tx.replaceChildren(...r.lectura.map((p) => { const e = document.createElement('p'); e.textContent = p; return e; }));
    // Hoy: el primer párrafo es una metáfora; se marca como tal y el botón «i» despliega su moraleja
    if (per === 'hoy') {
      const cab = document.createElement('div'); cab.className = 'l021-metafora';
      const et = document.createElement('span'); et.textContent = t('l02Metafora'); cab.append(et);
      if (r.moraleja) {
        const b = document.createElement('button'); b.type = 'button'; b.className = 'l021-info'; b.textContent = 'i';
        b.setAttribute('aria-label', t('l02MoralejaLabel')); b.setAttribute('aria-expanded', 'false');
        const m = document.createElement('p'); m.className = 'l021-moraleja'; m.hidden = true;
        const h = document.createElement('b'); h.textContent = `${t('l02Moraleja')}: `; m.append(h, r.moraleja);
        b.addEventListener('click', () => { m.hidden = !m.hidden; b.setAttribute('aria-expanded', String(!m.hidden)); b.classList.toggle('on', !m.hidden); desliza(); });
        cab.append(b); tx.firstChild.after(m);
      }
      tx.prepend(cab);
    }
    // la pregunta del periodo, para quedarte pensando
    const q = document.createElement('p'); q.className = 'l021-pregunta'; q.textContent = r.pregunta; tx.append(q);
    $('l021-medidas').innerHTML = medidas.map((m) => `<div class="l021-medida"><span>${t(m.t)}</span><span class="l022-est" role="img" aria-label="${t('l02Estrellas').replace('{n}', m.n)}">${Array.from({ length: 5 }, (_, j) => `<i class="${j < m.n ? 'on' : ''}"></i>`).join('')}</span></div>`).join('');
    $('l021-consejo-t').textContent = t(per === 'hoy' ? 'l02ConsejoDia' : per === 'semana' ? 'l02ConsejoSemana' : 'l02ConsejoMes');
    $('l021-consejo').textContent = `“${r.consejo}”`;
    $('l021-afirmacion').textContent = `${t('l02Afirmacion')}: «${r.afirmacion}»`;
    // fecha especial (Año nuevo, Día de Muertos, Navidad…)
    const es = $('l021-especial'); es.hidden = !r.especial; if (r.especial) es.textContent = `${r.especial.titulo} · ${r.especial.texto}`;
    // el cielo del periodo: temporada del Sol, Luna y Mercurio retrógrado (calendario astronómico real)
    $('l021-cielo-t').textContent = t(per === 'hoy' ? 'l02CieloHoy' : per === 'semana' ? 'l02CieloSemana' : 'l02CieloMes');
    const fc = (x) => new Date(x + 'T12:00:00').toLocaleDateString(l === 'en' ? 'en-US' : 'es-MX', { day: 'numeric', month: 'short' }).replace('.', '');
    $('l021-cielo-lista').replaceChildren(...r.cielo.map((c) => {
      const p = document.createElement('p'), b = document.createElement('b');
      b.textContent = c.titulo + (c.tipo === 'luna' && per !== 'hoy' ? ` · ${fc(c.fecha)}` : c.tipo === 'mercurio' ? ` · ${fc(c.inicio)} – ${fc(c.fin)}` : '');
      p.append(b, document.createTextNode(` ${c.texto}`)); return p;
    }));
    resonoId = r.id; pintaResono();
    // lo que se guarda: el texto tal como se leyó
    actual = { clave: `${r.id}:detalle`, tipo: 'dia', signo: id, titulo: r.titulo, sub: `${nombre} · ${cuando}`, revision: r.revision,
      bloques: [...r.lectura.map((p) => ({ p })), { p: r.pregunta }, { h: medidas.map((m) => t(m.t)).join(' · '), p: medidas.map((m) => '✦'.repeat(m.n) + '✧'.repeat(5 - m.n)).join('   ') },
        { h: $('l021-consejo-t').textContent, p: `“${r.consejo}”` }] };
    estadoGuardar($('l021-guardar'), guardados.existe(actual.clave), t);
    if (activa) $('l02-h').textContent = t(per === 'hoy' ? 'l02MiDia' : per === 'semana' ? 'l02MiSemana' : 'l02MiMes');
  };

  // «Me resonó»: se guarda en el teléfono por id de lectura, para saber qué textos gustan
  let resonoId = null;
  const RES = 'kura.l02.resono';
  const resonos = () => { try { return JSON.parse(localStorage.getItem(RES) || '[]'); } catch { return []; } };
  const pintaResono = () => { const on = resonos().includes(resonoId), b = $('l021-resono'); b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); };
  $('l021-resono').addEventListener('click', () => {
    let l = resonos(); const on = l.includes(resonoId);
    l = on ? l.filter((x) => x !== resonoId) : [resonoId, ...l].slice(0, 500);
    try { localStorage.setItem(RES, JSON.stringify(l)); } catch {}
    sfx?.(on ? 'desguardar' : 'guardar'); if (!on) toast?.(t('l02ResonoGracias')); pintaResono();
  });
  $('l021-guardar').addEventListener('click', () => guardaLectura($('l021-guardar'), actual, { t, sfx, toast }));
  document.addEventListener('kura:guardados', () => { if (actual) estadoGuardar($('l021-guardar'), guardados.existe(actual.clave), t); });

  return {
    activa: () => activa,
    pinta,
    abrir(datos) {
      activa = true; pinta(datos); caja.scrollTop = 0; requestAnimationFrame(desliza);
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
