// Nivel de Alaira (L01): medalla bajo el logo de KURA con su número.
// 51 niveles: Cobre (1–10), Plata (11–20), Oro (21–30), Platino (31–40), Etéreo (41–50)
// y el nivel máximo, Alma de KURA (51). Arte de la colección «Alaira / Colección de medallas».
// Al tocar la medalla se abre un panel corto con el nivel, la barra de XP y el siguiente nivel;
// al tocar la medalla del panel se abre la hoja con los 51 niveles (los que faltan, en gris).
// Los Etéreos (41–50) y Alma de KURA (51) llevan un aura de partículas 3D (three.js) detrás de la medalla.
// La XP total se guarda en localStorage (kura.nivel.xp). Por ahora solo se mueve desde el KURA Visor;
// las actividades (rituales, rachas, compromisos) la sumarán cuando exista el sistema de puntos.
import { crearAura } from './aura-eterea.js';

const KEY = 'kura.nivel.xp';
export const NIVELES = 51;
/** XP para pasar del nivel n al n + 1. */
export const xpNivel = (n) => 100 + (n - 1) * 20;
const img = (n) => `assets/l01/niveles/nivel-${n}.webp`;

/** Nivel y avance a partir de la XP total (el 51 es el máximo). */
export function nivelDe(total) {
  let n = 1, resto = Math.max(0, Math.floor(total));
  while (n < NIVELES && resto >= xpNivel(n)) { resto -= xpNivel(n); n++; }
  const max = xpNivel(n);
  return { n, xp: n === NIVELES ? max : resto, max, tope: n === NIVELES };
}

export function setupNivel({ $, t, sfx, motion }) {
  const btn = $('l01-nivel'), medalla = $('l01-nivel-img'), num = $('l01-nivel-num'), pop = $('l01-nivel-pop'), chispas = btn.querySelector('.l01-nivel-chispas');
  const grande = $('l01-nivel-medalla'), nombre = $('l01-nivel-nombre'), serie = $('l01-nivel-serie'), barra = $('l01-nivel-barra'), xpTxt = $('l01-nivel-xp'), sig = $('l01-nivel-sig');
  const hoja = $('niveles-hoja'), lista = $('l01-niveles-lista');
  const aura = crearAura($('l01-nivel-aura'), { motion });
  const leer = () => { try { return +localStorage.getItem(KEY) || 0; } catch { return 0; } };
  let total = leer();
  /** «Nivel 12 · Plata» o «Alma de KURA». */
  const titulo = (n) => n === NIVELES ? t('l01Nivel51') : t('l01NivelTitulo').replace('{n}', n).replace('{t}', t(`l01Tier${Math.ceil(n / 10)}`));
  const precarga = (n) => [n, n + 1].filter((k) => k <= NIVELES).forEach((k) => { const i = new Image(); i.src = img(k); });
  // giro rápido (≈ 0.45 s) cada vez que aparece una medalla
  const gira = (el) => { if (motion?.reduced) return; el.classList.remove('gira'); void el.offsetWidth; el.classList.add('gira'); };

  const pinta = (anim = true) => {
    const { n, xp, max, tope } = nivelDe(total);
    if (!anim) pop.classList.add('sin-trans');
    if (medalla.dataset.n !== String(n)) { medalla.src = img(n); grande.src = img(n); medalla.dataset.n = n; precarga(n); }
    num.textContent = n; btn.classList.toggle('es-alma', tope); pop.classList.toggle('tope', tope);
    aura.set(n >= 41); $('l01-nivel-aura').classList.toggle('es-alma', tope);
    if (hoja.open) llenaLista();
    const tier = tope ? 6 : Math.ceil(n / 10);
    nombre.textContent = tope ? t('l01Nivel51') : t('l01RangoN').replace('{n}', n);
    serie.textContent = tope ? t('l01NivelMax') : t(`l01Tier${tier}`);
    pop.dataset.serie = tier;
    barra.style.setProperty('--p', (tope ? 1 : xp / max).toFixed(4));
    xpTxt.textContent = tope ? t('l01RangoTope') : t('l01RangoXP').replace('{x}', xp).replace('{m}', max);
    if (tope) sig.hidden = true;
    else { sig.hidden = false; sig.textContent = t('l01RangoN').replace('{n}', n + 1); }
    btn.setAttribute('aria-label', t('l01RangoLabel').replace('{r}', titulo(n)));
    if (!anim) requestAnimationFrame(() => requestAnimationFrame(() => pop.classList.remove('sin-trans')));
  };

  const festeja = () => {
    if (motion?.reduced) return;
    chispas.textContent = '';
    for (let i = 0; i < 16; i++) {
      const c = document.createElement('i'), a = Math.random() * Math.PI * 2, d = 30 + Math.random() * 40;
      c.style.cssText = `--dx:${Math.cos(a) * d}px;--dy:${Math.sin(a) * d}px;animation-delay:${Math.random() * .12}s`;
      chispas.appendChild(c);
    }
    gira(btn);
  };

  // Al abrir, la medalla gira y la barra se llena desde cero: se siente el avance cada vez.
  const abre = (on = !pop.classList.contains('open')) => {
    pop.classList.toggle('open', on); btn.setAttribute('aria-expanded', String(on));
    if (!on) return;
    sfx?.('tap'); gira(grande);
    const p = barra.style.getPropertyValue('--p');
    pop.classList.add('sin-trans'); barra.style.setProperty('--p', '0');
    requestAnimationFrame(() => requestAnimationFrame(() => { pop.classList.remove('sin-trans'); barra.style.setProperty('--p', p); }));
  };
  btn.addEventListener('click', (e) => { e.stopPropagation(); abre(); });
  document.addEventListener('click', (e) => { if (pop.classList.contains('open') && !pop.contains(e.target)) abre(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && pop.classList.contains('open')) abre(false); });
  // la medalla entra girando cuando se abre el mundo de Alaira
  document.addEventListener('kura:view', (e) => { if (e.detail === 'l01') { gira(btn); aura.set(nivelDe(total).n >= 41); } });

  /* ---------- Hoja «Niveles de Alaira»: los 51, los que faltan en gris ---------- */
  function llenaLista() {
    const { n: actual } = nivelDe(total);
    const serie = (desde, hasta, titulo) => {
      let h = `<h4 class="l01-rangos-serie"><span>${titulo}</span><small>${desde === hasta ? desde : `${desde}–${hasta}`}</small></h4><ul class="l01-rangos-grid${desde === hasta ? ' es-alma' : ''}">`;
      for (let k = desde; k <= hasta; k++) {
        const est = k < actual ? 'ok' : k === actual ? 'aqui' : 'bloq';
        h += `<li class="l01-rango is-${est}"><span class="l01-rango-img"><img src="${img(k)}" alt="" loading="lazy" draggable="false"></span><b>${k}</b>${k === actual ? `<i>${t('l01RangoAqui')}</i>` : ''}</li>`;
      }
      return h + '</ul>';
    };
    lista.innerHTML = [1, 2, 3, 4, 5].map((s) => serie(s * 10 - 9, s * 10, t(`l01Tier${s}`))).join('') + serie(51, 51, t('l01Nivel51'));
  }
  $('l01-nivel-ver').addEventListener('click', (e) => {
    e.stopPropagation(); abre(false); llenaLista(); sfx?.('portal'); hoja.showModal();
    requestAnimationFrame(() => lista.querySelector('.is-aqui')?.scrollIntoView({ block: 'center' }));
  });
  hoja.addEventListener('click', (e) => { if (e.target === hoja) hoja.close('cancel'); });
  hoja.addEventListener('close', () => sfx?.('closeLegal'));

  /** Suma XP: la barra avanza y, si alcanza, sube de nivel con festejo. */
  const ganar = (x) => {
    const antes = nivelDe(total).n;
    total = Math.max(0, total + x);
    try { localStorage.setItem(KEY, String(total)); } catch {}
    const ahora = nivelDe(total);
    if (ahora.n > antes) {
      barra.style.setProperty('--p', '1');
      setTimeout(() => { pinta(false); festeja(); if (pop.classList.contains('open')) gira(grande); }, pop.classList.contains('open') ? 900 : 0);
    } else pinta();
  };

  document.addEventListener('kura:lang', () => pinta(false));
  pinta(false); gira(btn);
  return {
    ganar,
    subir: () => { const { xp, max, tope } = nivelDe(total); if (!tope) ganar(max - xp); },
    reset: () => { total = 0; try { localStorage.removeItem(KEY); } catch {} pinta(false); gira(btn); },
    fijar: (n) => { let x = 0; for (let k = 1; k < Math.min(NIVELES, Math.max(1, n)); k++) x += xpNivel(k); total = x; try { localStorage.setItem(KEY, String(x)); } catch {} pinta(false); festeja(); },
    abrir: abre,
    estado: () => ({ total, ...nivelDe(total) }),
  };
}
