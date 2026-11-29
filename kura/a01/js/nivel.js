// Rango de Alaira (L01): medalla bajo el logo de KURA, con el número integrado en el arte (Higgsfield).
// 20 rangos en dos series: Gemas del aura (1–10) y Ascensión celeste (11–20).
// Al tocar la medalla se abre un panel (marco de Higgsfield) con el rango, la barra de XP animada y «Ver rangos»,
// que abre una hoja con los 20 rangos explicados.
// La XP total se guarda en localStorage (kura.nivel.xp). Por ahora solo se mueve desde el KURA Visor;
// las actividades (rituales, rachas, compromisos) la sumarán cuando exista el sistema de puntos.
const KEY = 'kura.nivel.xp';
export const RANGOS = 20;
/** XP para pasar del rango n al n + 1. */
export const xpRango = (n) => 100 + (n - 1) * 50;
const img = (n) => `assets/l01/rangos/rango-${n}.webp`;

/** Rango y avance a partir de la XP total (el 20 es el máximo). */
export function rangoDe(total) {
  let n = 1, resto = Math.max(0, Math.floor(total));
  while (n < RANGOS && resto >= xpRango(n)) { resto -= xpRango(n); n++; }
  const max = xpRango(n);
  return { n, xp: n === RANGOS ? Math.min(resto, max) : resto, max, tope: n === RANGOS };
}

export function setupNivel({ $, t, sfx, motion }) {
  const btn = $('l01-nivel'), medalla = $('l01-nivel-img'), pop = $('l01-nivel-pop'), chispas = btn.querySelector('.l01-nivel-chispas');
  const grande = $('l01-nivel-medalla'), nombre = $('l01-nivel-nombre'), sub = $('l01-nivel-sub'), barra = $('l01-nivel-barra'), xpTxt = $('l01-nivel-xp'), sig = $('l01-nivel-sig');
  const hoja = $('rangos-hoja'), lista = $('l01-rangos-lista');
  const leer = () => { try { return +localStorage.getItem(KEY) || 0; } catch { return 0; } };
  let total = leer();
  const nom = (n) => t(`l01Rango${n}`);
  const precarga = (n) => [n, n + 1].filter((k) => k <= RANGOS).forEach((k) => { const i = new Image(); i.src = img(k); });

  const pinta = (anim = true) => {
    const { n, xp, max, tope } = rangoDe(total);
    if (!anim) pop.classList.add('sin-trans');
    if (medalla.dataset.n !== String(n)) { medalla.src = img(n); grande.src = img(n); medalla.dataset.n = n; precarga(n); }
    nombre.textContent = nom(n);
    sub.textContent = t('l01RangoN').replace('{n}', n);
    barra.style.setProperty('--p', (tope ? 1 : xp / max).toFixed(4));
    xpTxt.textContent = tope ? t('l01RangoTope') : t('l01RangoXP').replace('{x}', xp).replace('{m}', max);
    if (tope) sig.hidden = true;
    else { sig.hidden = false; sig.querySelector('img').src = img(n + 1); sig.querySelector('b').textContent = nom(n + 1); }
    btn.setAttribute('aria-label', t('l01RangoLabel').replace('{r}', nom(n)).replace('{n}', n));
    if (!anim) requestAnimationFrame(() => requestAnimationFrame(() => pop.classList.remove('sin-trans')));
    if (hoja.open) llenaLista();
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

  // Al abrir, la barra se llena desde cero: se siente el avance cada vez.
  const abre = (on = !pop.classList.contains('open')) => {
    pop.classList.toggle('open', on); btn.setAttribute('aria-expanded', String(on));
    if (!on) return;
    sfx?.('tap');
    const p = barra.style.getPropertyValue('--p');
    pop.classList.add('sin-trans'); barra.style.setProperty('--p', '0');
    requestAnimationFrame(() => requestAnimationFrame(() => { pop.classList.remove('sin-trans'); barra.style.setProperty('--p', p); }));
  };
  btn.addEventListener('click', (e) => { e.stopPropagation(); abre(); });
  document.addEventListener('click', (e) => { if (pop.classList.contains('open') && !pop.contains(e.target)) abre(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && pop.classList.contains('open')) abre(false); });

  /* ---------- Hoja «Rangos de Alaira» ---------- */
  function llenaLista() {
    const { n: actual } = rangoDe(total);
    const serie = (desde, hasta, titulo) => {
      let h = `<h4 class="l01-rangos-serie"><span>${titulo}</span><small>${desde}–${hasta}</small></h4><ul class="l01-rangos-grid">`;
      for (let k = desde; k <= hasta; k++) {
        const est = k < actual ? 'ok' : k === actual ? 'aqui' : 'bloq';
        const pie = k === actual ? t('l01RangoAqui') : k > actual ? t('l01RangoBloq') : '';
        h += `<li class="l01-rango is-${est}"><span class="l01-rango-img"><img src="${img(k)}" alt="" loading="lazy" draggable="false"></span>`
          + `<b>${nom(k)}</b><small>${t('l01RangoN').replace('{n}', k)}</small>`
          + (k < RANGOS ? `<em>${t('l01RangoMeta').replace('{x}', xpRango(k))}</em>` : '')
          + (pie ? `<i>${pie}</i>` : '') + '</li>';
      }
      return h + '</ul>';
    };
    lista.innerHTML = serie(1, 10, t('l01RangosT1')) + serie(11, 20, t('l01RangosT2'));
  }
  const abreHoja = () => {
    abre(false); llenaLista(); sfx?.('tap'); hoja.showModal();
    requestAnimationFrame(() => lista.querySelector('.is-aqui')?.scrollIntoView({ block: 'center' }));
  };
  $('l01-nivel-ver').addEventListener('click', (e) => { e.stopPropagation(); abreHoja(); });
  hoja.addEventListener('click', (e) => { if (e.target === hoja) hoja.close('cancel'); });
  hoja.addEventListener('close', () => sfx?.('closeLegal'));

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
    rangos: abreHoja,
    estado: () => ({ total, ...rangoDe(total) }),
  };
}
