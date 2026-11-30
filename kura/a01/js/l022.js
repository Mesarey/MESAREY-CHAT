// L02.02 · Por área: sub-página del Horóscopo. La rueda se queda (más compacta) para cambiar de signo,
// Hoy · Semana · Mes suben bajo el título y abajo van cuatro tarjetas: Dinero, Amor, Proyectos y Personal,
// en ese orden fijo. Cada una muestra el resumen y el nivel (1–5) de la lectura del signo y periodo (js/horoscopo.js);
// Amor tiene el mismo nivel que en la lectura general. Al tocarla se abre su lectura completa, el consejo y «Guardar».
import { ORDEN_AREAS } from './horoscopo.js';
import { guardados, estadoGuardar, guardaLectura } from './l024.js';

const ICONOS = {
  dinero: '<ellipse cx="12" cy="6.5" rx="6.5" ry="2.5"/><path d="M5.5 6.5v3.5c0 1.4 2.9 2.5 6.5 2.5s6.5-1.1 6.5-2.5V6.5M5.5 10v3.5c0 1.4 2.9 2.5 6.5 2.5s6.5-1.1 6.5-2.5V10M5.5 13.5V17c0 1.4 2.9 2.5 6.5 2.5s6.5-1.1 6.5-2.5v-3.5"/>',
  amor: '<path d="M12 19.5s-7.5-4.4-7.5-9.6A4.1 4.1 0 0 1 12 7.6a4.1 4.1 0 0 1 7.5 2.3c0 5.2-7.5 9.6-7.5 9.6Z"/>',
  proyectos: '<circle cx="11" cy="13" r="7.5"/><circle cx="11" cy="13" r="4.2"/><circle cx="11" cy="13" r="1.1"/><path d="m11 13 8-8M16.2 4.6 19 5l.4 2.8"/>',
  personal: '<path d="M12 18.5c-2.6-1.6-3.6-4.2-3.6-6.8 0-2.6 1.5-4.9 3.6-6.2 2.1 1.3 3.6 3.6 3.6 6.2 0 2.6-1 5.2-3.6 6.8Z"/><path d="M12 18.5c-3.4.3-6.7-1.3-8-4.8 1.6-.9 3.3-1.1 4.9-.7M12 18.5c3.4.3 6.7-1.3 8-4.8-1.6-.9-3.3-1.1-4.9-.7"/>',
};
const TITULO = { dinero: 'l02Dinero', amor: 'l02Amor', proyectos: 'l02Proyectos', personal: 'l02Personal' };
// qué abarca cada área (texto fijo de la interfaz)
const QUE = {
  dinero: ['Tus recursos, tu trabajo y cómo cuidas lo que ganas.', 'Your resources, your work and how you look after what you earn.'],
  amor: ['Tu pareja, tus vínculos cercanos y cómo das y recibes cariño.', 'Your partner, your close bonds and how you give and receive affection.'],
  proyectos: ['Tus metas, tus ideas y lo que estás construyendo.', 'Your goals, your ideas and what you are building.'],
  personal: ['Tu bienestar, tu descanso y tu mundo interior.', 'Your wellbeing, your rest and your inner world.'],
};

/** Las cuatro áreas de una lectura (horoscopo.lectura) listas para pintar. */
export function areasDeLectura(r, l, t) {
  return ORDEN_AREAS.map((a) => ({ ...r.areas[a], area: a, titulo: t(TITULO[a]), estrellas: r.areas[a].nivel, texto: r.areas[a].resumen, ico: ICONOS[a], que: QUE[a][l === 'en' ? 1 : 0], revision: r.revision }));
}

/** Dibuja las cuatro tarjetas una vez; luego solo se actualiza su contenido. */
export function montaAreas(lista, alTocar) {
  lista.innerHTML = ORDEN_AREAS.map((a, k) => `<article class="l022-area" data-area="${a}" style="--k:${k}" role="button" tabindex="0">
    <span class="l022-ico"><svg viewBox="0 0 24 24" aria-hidden="true">${ICONOS[a]}</svg></span>
    <div class="l022-cuerpo"><div class="l022-cab"><h4></h4><span class="l022-est" role="img"></span></div><p></p></div></article>`).join('');
  let ultimo = [];
  const toca = (e) => { const a = e.target.closest('.l022-area'); if (a) alTocar?.(ultimo[[...lista.children].indexOf(a)]); };
  lista.addEventListener('click', toca);
  lista.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toca(e); } });
  return (datos, t) => (ultimo = datos).forEach((d, k) => {
    const el = lista.children[k];
    el.querySelector('h4').textContent = d.titulo;
    el.querySelector('p').textContent = d.texto;
    const e = el.querySelector('.l022-est');
    e.innerHTML = Array.from({ length: 5 }, (_, j) => `<i class="${j < d.estrellas ? 'on' : ''}"></i>`).join('');
    e.setAttribute('aria-label', t('l02Estrellas').replace('{n}', d.estrellas));
  });
}

/** Hoja emergente de un área: icono, título, estrellas, resumen, lectura, qué abarca, consejo y Guardar (alterna). */
export function detalleArea(d, { t, sub, sfx, toast, nombre }) {
  const n = document.createElement('div'); n.className = 'l024-det l022-det';
  const est = Array.from({ length: 5 }, (_, j) => `<i class="${j < d.estrellas ? 'on' : ''}"></i>`).join('');
  n.innerHTML = `<span class="l024-det-ico"><svg viewBox="0 0 24 24" aria-hidden="true">${d.ico}</svg></span><p class="l024-det-tipo"></p><h4 class="l024-det-t"></h4>
    <span class="l022-est l022-det-est" role="img">${est}</span><p class="l024-det-p l022-det-resumen"></p><p class="l024-det-p l022-det-lectura"></p>
    <div class="l023-lect-sec"><h5></h5><p class="l022-det-consejo"></p></div><div class="l023-lect-sec"><h5></h5><p class="l022-det-que"></p></div>
    <button class="l02-ver l022-det-guardar" type="button"></button>`;
  n.querySelector('.l024-det-tipo').textContent = sub;
  n.querySelector('.l024-det-t').textContent = d.titulo;
  n.querySelector('.l022-det-est').setAttribute('aria-label', t('l02Estrellas').replace('{n}', d.estrellas));
  n.querySelector('.l022-det-resumen').textContent = d.resumen;
  n.querySelector('.l022-det-lectura').textContent = d.lectura.join(' ');
  const [h1, h2] = n.querySelectorAll('h5'); h1.textContent = t('l02AreaConsejo'); h2.textContent = t('l02AreaQue');
  n.querySelector('.l022-det-consejo').textContent = d.consejo;
  n.querySelector('.l022-det-que').textContent = d.que;
  // guardar por id de área, con copia del texto y su revisión
  const b = n.querySelector('.l022-det-guardar');
  const entrada = { clave: d.id, tipo: 'area', area: d.area, ico: d.area, titulo: `${d.titulo} · ${nombre}`, sub, revision: d.revision,
    bloques: [{ p: d.resumen }, { p: d.lectura.join(' ') }, { h: t('l02AreaConsejo'), p: d.consejo }] };
  estadoGuardar(b, guardados.existe(entrada.clave), t);
  b.addEventListener('click', () => guardaLectura(b, entrada, { t, sfx, toast }));
  return n;
}
