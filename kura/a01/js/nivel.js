// Rango de Alaira (L01): medalla de gema bajo el logo de KURA, con el número integrado en el arte.
// 10 rangos (Gemas del aura). Al tocar la medalla se abre un panel con el rango, la barra y la XP.
// La XP total se guarda en localStorage (kura.nivel.xp). Por ahora solo se mueve desde el KURA Visor;
// las actividades (rituales, rachas, compromisos) la sumarán cuando exista el sistema de puntos.
const KEY = 'kura.nivel.xp';
export const RANGOS = 10;
/** XP para pasar del rango n al n + 1. */
export const xpRango = (n) => 100 + (n - 1) * 50;
const img = (n) => `assets/l01/rangos/rango-${n}.webp`;

/** Rango y avance a partir de la XP total (el 10 es el máximo). */
export function rangoDe(total) {
  let n = 1, resto = Math.max(0, Math.floor(total));
  while (n < RANGOS && resto >= xpRango(n)) { resto -= xpRango(n); n++; }
  const max = xpRango(n);
  return { n, xp: n === RANGOS ? Math.min(resto, max) : resto, max, tope: n === RANGOS };
}

export function setupNivel({ $, t, sfx, motion }) {
  const btn = $('l01-nivel'), medalla = $('l01-nivel-img'), pop = $('l01-nivel-pop'), chispas = btn.querySelector('.l01-nivel-chispas');
  const nombre = $('l01-nivel-nombre'), sub = $('l01-nivel-sub'), barra = $('l01-nivel-barra'), xpTxt = $('l01-nivel-xp'), sig = $('l01-nivel-sig');
  const leer = () => { try { return +localStorage.getItem(KEY) || 0; } catch { return 0; } };
  let total = leer();
  const nom = (n) => t(`l01Rango${n}`);

  // precarga los rangos vecinos para que el cambio sea instantáneo
  const precarga = (n) => [n, n + 1].filter((k) => k <= RANGOS).forEach((k) => { const i = new Image(); i.src = img(k); });

  const pinta = (anim = true) => {
    const { n, xp, max, tope } = rangoDe(total);
    if (!anim) pop.classList.add('sin-trans');
    if (medalla.dataset.n !== String(n)) { medalla.src = img(n); medalla.dataset.n = n; precarga(n); }
    nombre.textContent = nom(n);
    sub.textContent = t('l01RangoN').replace('{n}', n);
    barra.style.setProperty('--p', (tope ? 1 : xp / max).toFixed(4));
    xpTxt.textContent = tope ? t('l01RangoTope') : t('l01RangoXP').replace('{x}', xp).replace('{m}', max);
    if (tope) sig.hidden = true;
    else { sig.hidden = false; sig.querySelector('img').src = img(n + 1); sig.querySelector('b').textContent = nom(n + 1); }
    btn.setAttribute('aria-label', t('l01RangoLabel').replace('{r}', nom(n)).replace('{n}', n));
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
    btn.classList.remove('sube'); void btn.offsetWidth; btn.classList.add('sube');
  };

  const abre = (on = !pop.classList.contains('open')) => {
    pop.classList.toggle('open', on); btn.setAttribute('aria-expanded', String(on));
    if (on) sfx?.('tap');
  };
  btn.addEventListener('click', (e) => { e.stopPropagation(); abre(); });
  document.addEventListener('click', (e) => { if (pop.classList.contains('open') && !pop.contains(e.target)) abre(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && pop.classList.contains('open')) abre(false); });

  /** Suma XP: la barra avanza y, si alcanza, sube de rango con festejo. */
  const ganar = (x) => {
    const antes = rangoDe(total).n;
    total = Math.max(0, total + x);
    try { localStorage.setItem(KEY, String(total)); } catch {}
    const ahora = rangoDe(total);
    if (ahora.n > antes) {
      barra.style.setProperty('--p', '1');
      setTimeout(() => { festeja(); pinta(false); }, pop.classList.contains('open') ? 900 : 0);
    } else pinta();
  };

  document.addEventListener('kura:lang', () => pinta(false));
  pinta(false);
  return {
    ganar,
    subir: () => { const { xp, max, tope } = rangoDe(total); if (!tope) ganar(max - xp); },
    reset: () => { total = 0; try { localStorage.removeItem(KEY); } catch {} pinta(false); },
    abrir: abre,
    estado: () => ({ total, ...rangoDe(total) }),
    idioma: () => pinta(false),
  };
}
