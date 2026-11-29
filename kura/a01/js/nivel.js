// Nivel de Alaira (L01): medalla con orbe alado bajo el logo de KURA, con el número del nivel y la barra de XP.
// La XP total se guarda en localStorage (kura.nivel.xp). Por ahora solo se mueve desde el KURA Visor;
// las actividades (rituales, rachas, compromisos) la sumarán cuando existan.
const KEY = 'kura.nivel.xp';
/** XP para pasar del nivel n al n + 1: crece un poco en cada nivel. */
export const xpNivel = (n) => 100 + (n - 1) * 50;

/** Nivel y avance a partir de la XP total. */
export function nivelDe(total) {
  let n = 1, resto = Math.max(0, Math.floor(total));
  while (resto >= xpNivel(n)) { resto -= xpNivel(n); n++; }
  return { n, xp: resto, max: xpNivel(n) };
}

export function setupNivel({ $, t, motion }) {
  const box = $('l01-nivel'), num = $('l01-nivel-num'), barra = box.querySelector('.l01-nivel-barra'), chispas = box.querySelector('.l01-nivel-chispas');
  const leer = () => { try { return +localStorage.getItem(KEY) || 0; } catch { return 0; } };
  let total = leer();

  const pinta = (anim = true) => {
    const { n, xp, max } = nivelDe(total);
    if (!anim) box.classList.add('sin-trans');
    num.textContent = n;
    barra.style.setProperty('--p', (xp / max).toFixed(4));
    box.setAttribute('aria-label', t('l01NivelLabel').replace('{n}', n).replace('{x}', xp).replace('{m}', max));
    if (!anim) requestAnimationFrame(() => requestAnimationFrame(() => box.classList.remove('sin-trans')));
  };

  const festeja = () => {
    if (motion?.reduced) return;
    chispas.textContent = '';
    for (let i = 0; i < 14; i++) {
      const c = document.createElement('i'), a = Math.random() * Math.PI * 2, d = 28 + Math.random() * 44;
      c.style.cssText = `left:${10 + Math.random() * 30}%;top:${30 + Math.random() * 30}%;--dx:${Math.cos(a) * d}px;--dy:${Math.sin(a) * d - 14}px;animation-delay:${Math.random() * .15}s`;
      chispas.appendChild(c);
    }
    box.classList.remove('sube'); void box.offsetWidth; box.classList.add('sube');
  };

  /** Suma XP: la barra se llena y, si alcanza, sube de nivel con festejo. */
  const ganar = (n) => {
    const antes = nivelDe(total).n;
    total = Math.max(0, total + n);
    try { localStorage.setItem(KEY, String(total)); } catch {}
    const ahora = nivelDe(total);
    if (ahora.n > antes) {
      barra.style.setProperty('--p', '1'); // llena hasta el final y luego festeja con la barra nueva
      setTimeout(() => { festeja(); pinta(false); }, 900);
    } else pinta();
  };

  pinta(false);
  return {
    ganar,
    subir: () => { const { xp, max } = nivelDe(total); ganar(max - xp); },
    reset: () => { total = 0; try { localStorage.removeItem(KEY); } catch {} pinta(false); },
    estado: () => ({ total, ...nivelDe(total) }),
  };
}
