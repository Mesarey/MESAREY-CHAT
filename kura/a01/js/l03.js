// L03 · Cartas: el tarot de Alaira (se abre desde «Cartas» en la L01).
// Fondo de cristales, runa mágica en three.js detrás de la carta (l03-runa.js), la carta con efecto 3D
// (flota, se inclina con el dedo o el giroscopio, aura y luz que recorre el borde, todo por código),
// los arcanos personales (Nacimiento y Año, método de Mary K. Greer; ver tarot/DISENO.md), Día / Mes y «Revelar carta».
import { makeRuna } from './l03-runa.js';

export const ARCANOS = {
  es: ['El Loco', 'El Mago', 'La Sacerdotisa', 'La Emperatriz', 'El Emperador', 'El Hierofante', 'Los Enamorados', 'El Carro', 'La Fuerza', 'El Ermitaño', 'La Rueda', 'La Justicia', 'El Colgado', 'La Muerte', 'La Templanza', 'El Diablo', 'La Torre', 'La Estrella', 'La Luna', 'El Sol', 'El Juicio', 'El Mundo'],
  en: ['The Fool', 'The Magician', 'The High Priestess', 'The Empress', 'The Emperor', 'The Hierophant', 'The Lovers', 'The Chariot', 'Strength', 'The Hermit', 'Wheel of Fortune', 'Justice', 'The Hanged Man', 'Death', 'Temperance', 'The Devil', 'The Tower', 'The Star', 'The Moon', 'The Sun', 'Judgement', 'The World'],
};
const ROMANO = ['0', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX', 'XXI'];
const MESES = { es: ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'], en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] };

// suma de dígitos hasta quedar en 1–22 (22 = 0, El Loco)
const reduce = (n) => { while (n > 22) n = String(n).split('').reduce((a, d) => a + +d, 0); return n === 22 ? 0 : n; };
export function arcanoNacimiento(d, m, a) { return reduce(d + m + a); }
export function arcanoAnio(d, m, anio) { return reduce(d + m + anio); }

export function setupL03({ $, t, lang, sfx, motion, toast }) {
  const root = $('l03'), carta = $('l03-carta'), L = () => (lang() === 'en' ? 'en' : 'es');
  // la runa se crea al abrir Cartas por primera vez (dibujar sus capas cuesta; no se paga si nunca se abre)
  let runaR = null; const NADA = { play() {}, pause() {}, look() {}, pulso() {} };
  const runa = new Proxy({}, { get: (_, k) => (runaR || NADA)[k] });
  let abierta = false, modo = 'dia', fechaOtra = '', raf = 0, tapaT = 0;
  const tx = (k, f) => { const v = t(k); return v && v !== k ? v : f; };

  const hoy = () => { let s = ''; try { s = localStorage.getItem('kura.fecha.sim') || ''; } catch {} const d = s ? new Date(`${s}T12:00`) : new Date(); return isNaN(d) ? new Date() : d; };
  const nacimiento = () => { if (fechaOtra) return fechaOtra; try { return localStorage.getItem('kura.nacimiento') || ''; } catch { return ''; } };
  const nombre = (i) => `${ROMANO[i]} · ${ARCANOS[L()][i]}`;
  function pinta() {
    const iso = nacimiento(), m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso), anio = hoy().getFullYear();
    $('l03-anio-t').textContent = `${tx('l03Anio', L() === 'en' ? 'Year' : 'Año')} · ${anio}`;
    if (!m) { $('l03-fecha-txt').textContent = tx('l03SinFecha', L() === 'en' ? 'Your birth date' : 'Tu fecha de nacimiento'); $('l03-nac').textContent = $('l03-anio').textContent = '—'; return; }
    const [a, mm, d] = [+m[1], +m[2], +m[3]];
    $('l03-fecha-txt').textContent = L() === 'en' ? `${MESES.en[mm - 1]} ${d}, ${a}` : `${d} ${MESES.es[mm - 1]} ${a}`;
    $('l03-nac').textContent = nombre(arcanoNacimiento(d, mm, a));
    $('l03-anio').textContent = nombre(arcanoAnio(d, mm, anio));
  }
  function pintaModo() {
    const dia = modo === 'dia', en = L() === 'en';
    root.querySelector('.l03-modo-sw').classList.toggle('mes', !dia);
    root.querySelectorAll('.l03-tab').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.modo === modo)));
    $('l03-sub').textContent = dia ? tx('l03SubDia', en ? 'Your card for today' : 'Tu carta de hoy') : tx('l03SubMes', en ? 'Your reading for the month' : 'Tu lectura del mes');
    $('l03-revelar-txt').textContent = dia ? tx('l03Revelar', en ? 'Reveal card' : 'Revelar carta') : tx('l03RevelarMes', en ? 'Reveal reading' : 'Revelar lectura');
  }

  // carta 3D: flota sola y se inclina hacia el dedo / el giroscopio
  let tilt = [0, 0], dedo = null, t0 = 0;
  const sm = { x: 0, y: 0 };
  function anima(now) {
    raf = abierta ? requestAnimationFrame(anima) : 0; if (!t0) t0 = now;
    const s = (now - t0) / 1000, quieto = motion?.reduced;
    const ox = dedo ? dedo[0] : tilt[0], oy = dedo ? dedo[1] : tilt[1];
    sm.x += (ox - sm.x) * .08; sm.y += (oy - sm.y) * .08;
    const fx = quieto ? 0 : Math.sin(s * .8) * 3.2, fy = quieto ? 0 : Math.cos(s * .63) * 2.4;
    carta.style.setProperty('--ry', `${(sm.x * 16 + fx).toFixed(2)}deg`);
    carta.style.setProperty('--rx', `${(-sm.y * 14 + fy).toFixed(2)}deg`);
    carta.style.setProperty('--flota', `${quieto ? 0 : (Math.sin(s * 1.1) * 4).toFixed(2)}px`);
    carta.style.setProperty('--sx', (sm.x * 40 + fx * 4).toFixed(1)); carta.style.setProperty('--sy', (sm.y * 40).toFixed(1));
  }
  const zona = root.querySelector('.l03-carta-zona');
  const mueve = (e) => { const r = zona.getBoundingClientRect(); dedo = [Math.max(-1, Math.min(1, (e.clientX - r.left - r.width / 2) / (r.width * .9))), Math.max(-1, Math.min(1, (e.clientY - r.top - r.height / 2) / (r.height * .9)))]; runa.look({ x: dedo[0] * .6, y: dedo[1] * .6 }); };
  root.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse' || e.buttons) mueve(e); });
  root.addEventListener('pointerleave', () => { dedo = null; });
  root.addEventListener('pointerup', () => { if (dedo) setTimeout(() => { dedo = null; }, 300); });

  // revelar: por ahora la runa responde con un pulso de luz (la animación de revelado llega en la siguiente fase)
  const revela = () => { sfx?.('l02Ver'); runa.pulso(1); carta.classList.remove('l03-tap'); void carta.offsetWidth; carta.classList.add('l03-tap'); toast?.(tx('l03Pronto', L() === 'en' ? 'The reveal is coming very soon' : 'La revelación llega muy pronto')); };
  carta.addEventListener('click', revela);
  $('l03-revelar').addEventListener('click', revela);
  root.querySelectorAll('.l03-tab').forEach((b) => b.addEventListener('click', () => { if (modo === b.dataset.modo) return; modo = b.dataset.modo; sfx?.('l02Area'); runa.pulso(.35); pintaModo(); }));
  $('l03-guardadas').addEventListener('click', () => { sfx?.('tap'); toast?.(tx('l03GuardadasPronto', L() === 'en' ? 'Your saved cards will appear here' : 'Tus cartas guardadas aparecerán aquí')); });
  // cambiar fecha: calcula los arcanos de otra persona sin tocar la fecha del perfil
  const inp = $('l03-fecha-in');
  $('l03-cambiar').addEventListener('click', () => { sfx?.('tap'); inp.value = nacimiento(); try { inp.showPicker(); } catch { inp.focus(); inp.click(); } });
  inp.addEventListener('change', () => { if (!inp.value) return; fechaOtra = inp.value; pinta(); runa.pulso(.6); });

  const abrir = () => {
    if (abierta) return; abierta = true; fechaOtra = ''; modo = 'dia'; t0 = 0;
    pinta(); pintaModo(); root.hidden = false; void root.offsetWidth; root.classList.add('abierta');
    sfx?.('l02Entrar'); if (!runaR) runaR = makeRuna($('l03-runa'), { reducido: !!motion?.reduced }); runa.play(); raf = requestAnimationFrame(anima);
    clearTimeout(tapaT); tapaT = setTimeout(() => { if (abierta) document.dispatchEvent(new CustomEvent('kura:l02', { detail: true })); }, motion?.reduced ? 0 : 460);
    if (location.hash !== '#l03') history.replaceState(null, '', '#l03');
  };
  const cerrar = () => {
    if (!abierta) return; abierta = false; clearTimeout(tapaT); document.dispatchEvent(new CustomEvent('kura:l02', { detail: false }));
    sfx?.('entrarMundo'); root.classList.remove('abierta'); cancelAnimationFrame(raf);
    if (location.hash === '#l03') history.replaceState(null, '', '#l01');
    setTimeout(() => { if (!abierta) { root.hidden = true; runa.pause(); } }, motion?.reduced ? 0 : 420);
  };
  $('l03-atras').addEventListener('click', cerrar);
  addEventListener('keydown', (e) => { if (abierta && e.key === 'Escape') cerrar(); });
  document.addEventListener('visibilitychange', () => { if (!abierta) return; if (document.hidden) runa.pause(); else runa.play(); });

  return {
    abrir, cerrar, abierta: () => abierta,
    look([x, y]) { tilt = [x, y]; root.style.setProperty('--tx', x.toFixed(3)); root.style.setProperty('--ty', y.toFixed(3)); if (!dedo) runa.look({ x, y }); },
    idioma() { if (abierta) { pinta(); pintaModo(); } },
  };
}
