// L02.04 · Guardados: las lecturas que guardas en el Horóscopo (la del periodo en la L02, Mi día y Compatibilidad).
// Se guardan en el teléfono (localStorage) con su texto tal como lo leíste. Cada tarjeta abre la lectura completa
// en una hoja emergente, desde donde también se puede quitar. Aquí vive también esa hoja emergente común (#l02-pop),
// que usan las áreas de la L02.02.
import { GLIFOS } from './signos.js';

const KEY = 'kura.l02.guardadas';
const ICONOS = {
  horoscopo: '<circle cx="12" cy="12" r="3.6"/><path d="M12 3.5v2.4M12 18.1v2.4M3.5 12h2.4M18.1 12h2.4M6 6l1.7 1.7M16.3 16.3 18 18M6 18l1.7-1.7M16.3 7.7 18 6"/>',
  compat: '<path d="M12 19.5s-7.5-4.4-7.5-9.6A4.1 4.1 0 0 1 12 7.6a4.1 4.1 0 0 1 7.5 2.3c0 5.2-7.5 9.6-7.5 9.6Z"/>',
  marca: '<path d="M7 4.5h10v15l-5-3.6-5 3.6Z"/>',
};

/* ---------- almacén ---------- */
const lee = () => { try { const v = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(v) ? v : []; } catch { return []; } };
const escribe = (l) => { try { localStorage.setItem(KEY, JSON.stringify(l.slice(0, 100))); } catch {} document.dispatchEvent(new CustomEvent('kura:guardados')); };
export const guardados = {
  lista: lee,
  existe: (clave) => lee().some((g) => g.clave === clave),
  /** Guarda una lectura; devuelve false si ya estaba. */
  guarda(e) { const l = lee(); if (l.some((g) => g.clave === e.clave)) return false; l.unshift({ ...e, id: `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`, fecha: new Date().toISOString() }); escribe(l); return true; },
  borra(id) { escribe(lee().filter((g) => g.id !== id)); },
  borraClave(clave) { escribe(lee().filter((g) => g.clave !== clave)); },
};

/* ---------- hoja emergente común ---------- */
export function setupPop({ $, sfx }) {
  const hoja = $('l02-pop'), caja = $('l02-pop-c');
  let alCerrar = null;
  const cierra = () => {
    if (hoja.hidden) return; hoja.classList.remove('abierta'); const f = alCerrar; alCerrar = null; f?.();
    setTimeout(() => { if (!hoja.classList.contains('abierta')) hoja.hidden = true; }, 380);
  };
  hoja.addEventListener('click', (e) => { if (e.target === hoja || e.target.closest('.l023-x')) { sfx?.('closeLegal'); cierra(); } });
  return {
    /** Abre la hoja con un nodo ya armado. */
    abre(nodo, { onClose } = {}) { caja.replaceChildren(nodo); alCerrar = onClose || null; hoja.querySelector('.l023-panel').scrollTop = 0; hoja.hidden = false; void hoja.offsetWidth; hoja.classList.add('abierta'); },
    cierra,
    abierta: () => !hoja.hidden && hoja.classList.contains('abierta'),
  };
}

/** Crea un elemento con clase y texto (todo el texto entra con textContent). */
const el = (tag, cls, txt) => { const n = document.createElement(tag); if (cls) n.className = cls; if (txt != null) n.textContent = txt; return n; };
const svg = (inner, cls = '') => { const s = document.createElement('span'); s.className = cls; s.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${inner}</svg>`; return s; };
const AREA_ICO = {
  dinero: '<ellipse cx="12" cy="6.5" rx="6.5" ry="2.5"/><path d="M5.5 6.5v3.5c0 1.4 2.9 2.5 6.5 2.5s6.5-1.1 6.5-2.5V6.5M5.5 10v3.5c0 1.4 2.9 2.5 6.5 2.5s6.5-1.1 6.5-2.5V10M5.5 13.5V17c0 1.4 2.9 2.5 6.5 2.5s6.5-1.1 6.5-2.5v-3.5"/>',
  amor: ICONOS.compat,
  proyectos: '<circle cx="11" cy="13" r="7.5"/><circle cx="11" cy="13" r="4.2"/><circle cx="11" cy="13" r="1.1"/><path d="m11 13 8-8M16.2 4.6 19 5l.4 2.8"/>',
  personal: '<path d="M12 18.5c-2.6-1.6-3.6-4.2-3.6-6.8 0-2.6 1.5-4.9 3.6-6.2 2.1 1.3 3.6 3.6 3.6 6.2 0 2.6-1 5.2-3.6 6.8Z"/><path d="M12 18.5c-3.4.3-6.7-1.3-8-4.8 1.6-.9 3.3-1.1 4.9-.7M12 18.5c3.4.3 6.7-1.3 8-4.8-1.6-.9-3.3-1.1-4.9-.7"/>',
};
const icono = (g) => g.tipo === 'compat' ? ICONOS.compat : g.tipo === 'area' ? (AREA_ICO[g.area] || ICONOS.marca) : g.tipo === 'dia' ? (GLIFOS[g.signo] || ICONOS.marca) : ICONOS.horoscopo;

export function setupL024({ $, t, lang, sfx, toast, pop, volver }) {
  const root = $('l02'), lista = $('l024-lista'), vacio = $('l024-vacio');
  let activa = false;
  const fecha = (iso) => new Date(iso).toLocaleDateString(lang() === 'en' ? 'en-US' : 'es-MX', { day: 'numeric', month: 'short', year: 'numeric' }).replace('.', '');
  const tipoTxt = (g) => t(g.tipo === 'compat' ? 'l02Compat' : g.tipo === 'dia' ? 'l02LecturaCompleta' : g.tipo === 'area' ? 'l02Area' : 'l01Horoscopo');

  const detalle = (g) => {
    const n = el('div', 'l024-det');
    n.append(svg(icono(g), 'l024-det-ico'), el('p', 'l024-det-tipo', `${tipoTxt(g)} · ${fecha(g.fecha)}`), el('h4', 'l024-det-t', g.titulo));
    if (g.sub) n.append(el('p', 'l024-det-sub', g.sub));
    (g.bloques || []).forEach((b) => { const s = el('div', b.h ? 'l023-lect-sec' : 'l024-det-p'); if (b.h) s.append(el('h5', null, b.h)); s.append(el('p', null, b.p)); n.append(s); });
    const quita = el('button', 'l024-quitar', t('l02Quitar')); quita.type = 'button';
    quita.addEventListener('click', () => { guardados.borra(g.id); sfx?.('desguardar'); pop.cierra(); toast?.(t('l02Quitada')); pinta(); });
    n.append(quita);
    return n;
  };

  const pinta = () => {
    const l = guardados.lista();
    vacio.hidden = l.length > 0; lista.hidden = !l.length;
    lista.replaceChildren(...l.map((g, k) => {
      const b = el('button', 'l024-item'); b.type = 'button'; b.style.setProperty('--k', Math.min(k, 8));
      const cuerpo = el('span', 'l024-cuerpo');
      const cab = el('span', 'l024-cab'); cab.append(el('span', 'l024-tipo', tipoTxt(g)), el('span', 'l024-fecha', fecha(g.fecha)));
      cuerpo.append(cab, el('span', 'l024-titulo', g.titulo), el('span', 'l024-extracto', g.sub || (g.bloques?.[0]?.p ?? '')));
      b.append(svg(icono(g), 'l022-ico'), cuerpo);
      b.addEventListener('click', () => { sfx?.('tap'); pop.abre(detalle(g)); });
      return b;
    }));
  };
  $('l024-explorar').addEventListener('click', () => { sfx?.('l02Volver'); volver(); });
  document.addEventListener('kura:guardados', () => { if (activa) pinta(); });
  document.addEventListener('kura:lang', () => { if (activa) { pinta(); $('l02-h').textContent = t('l02Guardados'); } });

  return {
    activa: () => activa,
    abrir() {
      activa = true; pinta(); root.classList.add('en-guardados'); $('l02-h').textContent = t('l02Guardados');
      const a = $('l024'); a.classList.remove('entra'); void a.offsetWidth; a.classList.add('entra'); lista.scrollTop = 0;
      if (location.hash !== '#l02.04') history.replaceState(null, '', '#l02.04');
    },
    cerrar() {
      if (!activa) return; activa = false; root.classList.remove('en-guardados'); $('l02-h').textContent = t('l01Horoscopo');
      if (location.hash === '#l02.04') history.replaceState(null, '', '#l02');
    },
  };
}

/** Botón «Guardar lectura»: muestra si ya está guardada (y no duplica). */
export function estadoGuardar(btn, hecho, t, { icono = false } = {}) {
  btn.classList.toggle('hecho', hecho);
  btn.setAttribute('aria-pressed', String(hecho));
  if (icono) btn.setAttribute('aria-label', t(hecho ? 'l02GuardadaBtn' : 'l02Guardar'));
  else btn.textContent = t(hecho ? 'l02GuardadaBtn' : 'l02Guardar');
}
/** Guarda la lectura; si ya estaba guardada, al volver a tocar la quita. Actualiza el botón. */
export function guardaLectura(btn, entrada, { t, sfx, toast, icono = false }) {
  if (guardados.existe(entrada.clave)) { guardados.borraClave(entrada.clave); sfx?.('desguardar'); toast?.(t('l02Quitada')); estadoGuardar(btn, false, t, { icono }); return; }
  guardados.guarda(entrada); sfx?.('guardar'); toast?.(t('l02Guardada'));
  estadoGuardar(btn, true, t, { icono });
}
