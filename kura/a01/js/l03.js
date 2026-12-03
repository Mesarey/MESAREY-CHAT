// L03 · Cartas: el tarot de Alaira (se abre desde «Cartas» en la L01).
// Fondo de cristales, runa mágica en three.js detrás de la carta (l03-runa.js), la carta con efecto 3D
// (flota, se inclina con el dedo o el giroscopio, aura y luz que recorre el borde, todo por código),
// los arcanos personales (Nacimiento y Año, método de Mary K. Greer; ver tarot/DISENO.md), Día / Mes y «Revelar carta».
import { makeRuna } from './l03-runa.js';
import { SIGNIFICADO } from './l03-arcanos.js';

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
  $('l03-guardadas').addEventListener('click', () => { sfx?.('tap'); abreGuardadas(); });
  // ---------- ventana emergente (arcano, fecha, guardadas) ----------
  const hoja = $('l03-hoja'), velo = $('l03-velo');
  let hojaT = 0;
  const abreHoja = (titulo, nodo) => {
    clearTimeout(hojaT); $('l03-hoja-t').textContent = titulo; $('l03-hoja-c').replaceChildren(nodo); $('l03-hoja-c').scrollTop = 0;
    hoja.hidden = velo.hidden = false; void hoja.offsetWidth; hoja.classList.add('on'); velo.classList.add('on'); sfx?.('l02Categoria');
  };
  const cierraHoja = () => {
    if (hoja.hidden) return false; hoja.classList.remove('on'); velo.classList.remove('on'); sfx?.('closeLegal');
    hojaT = setTimeout(() => { hoja.hidden = velo.hidden = true; }, motion?.reduced ? 0 : 380); return true;
  };
  $('l03-hoja-x').addEventListener('click', cierraHoja); velo.addEventListener('click', cierraHoja);
  const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };

  // ---------- pop-up de un arcano: carta, palabras clave, significado, alegoría y cómo se calculó ----------
  const fechaPartes = () => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(nacimiento()); return m ? [+m[3], +m[2], +m[1]] : null; };
  const pasos = (n) => { const out = [n]; while (n > 22) { n = String(n).split('').reduce((a, d) => a + +d, 0); out.push(n); } return out; };
  function popArcano(tipo) {
    const f = fechaPartes(); if (!f) { abreFecha(); return; }
    const [d, m, a] = f, anio = hoy().getFullYear(), en = L() === 'en';
    const suma = tipo === 'nac' ? d + m + a : d + m + anio, i = reduce(suma), S = SIGNIFICADO[L()][i];
    const c = document.createDocumentFragment();
    const mini = el('div', 'l03-mini'); mini.innerHTML = '<img src="assets/l03/reverso.webp" alt="">'; const sp = el('span'); sp.append(el('b', '', ROMANO[i]), el('small', '', ARCANOS[L()][i])); mini.append(sp);
    c.append(mini, el('p', 'l03-clave', S.k), el('p', '', S.s), el('p', 'l03-escena', S.e));
    const intro = tipo === 'nac'
      ? (en ? 'Your birth arcana stays with you for life: it speaks of your essence.' : 'Tu arcano de nacimiento te acompaña toda la vida: habla de tu esencia.')
      : (en ? `Your arcana for ${anio} marks the theme of this year; it changes every year.` : `Tu arcano de ${anio} marca el tema de este año; cambia cada año.`);
    c.append(el('p', '', intro));
    const p = pasos(suma), cuenta = `${d} + ${m} + ${tipo === 'nac' ? a : anio} = ${p[0]}${p.slice(1).map((x) => ` → ${x}`).join('')}${p.at(-1) === 22 ? ' (0)' : ''}`;
    c.append(el('p', 'l03-calculo', cuenta));
    sfx?.('l02Ver'); runa.pulso(.5);
    abreHoja(tipo === 'nac' ? tx('l03PopNac', en ? 'Your birth arcana' : 'Tu arcano de nacimiento') : `${tx('l03PopAnio', en ? 'Your arcana for' : 'Tu arcano de')} ${anio}`, c);
  }
  $('l03-arc-nac').addEventListener('click', () => popArcano('nac'));
  $('l03-arc-anio').addEventListener('click', () => popArcano('anio'));

  // ---------- selector de fecha con diseño KURA (tres ruedas: día, mes, año) ----------
  const MESES_L = { es: ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'], en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'] };
  function rueda(valores, ini, onSel) {
    const col = el('div', 'l03-col'); valores.forEach(([v, t]) => { const it = el('div', '', t); it.dataset.v = v; col.append(it); });
    let sel = ini, tm = 0;
    const marca = () => { const h = col.firstChild.offsetHeight || 1, i = Math.max(0, Math.min(valores.length - 1, Math.round(col.scrollTop / h))); [...col.children].forEach((x, j) => x.classList.toggle('sel', j === i)); if (valores[i][0] !== sel) { sel = valores[i][0]; sfx?.('l02Ruleta'); } onSel(sel); };
    col.addEventListener('scroll', () => { cancelAnimationFrame(tm); tm = requestAnimationFrame(marca); }, { passive: true });
    col.addEventListener('click', (e) => { const it = e.target.closest('[data-v]'); if (it) it.scrollIntoView({ block: 'center', behavior: 'smooth' }); });
    requestAnimationFrame(() => { const i = Math.max(0, valores.findIndex(([v]) => v === ini)); col.scrollTop = i * (col.firstChild.offsetHeight || 1); marca(); });
    return col;
  }
  function abreFecha() {
    const f = fechaPartes() || [1, 1, 2000], hoyA = hoy().getFullYear(), en = L() === 'en';
    let [d, m, a] = f;
    const cont = document.createDocumentFragment(), wrap = el('div', 'l03-rueda');
    const dias = Array.from({ length: 31 }, (_, i) => [i + 1, String(i + 1)]), meses = MESES_L[L()].map((t, i) => [i + 1, t]), anios = Array.from({ length: hoyA - 1919 }, (_, i) => [hoyA - i, String(hoyA - i)]);
    wrap.append(rueda(dias, d, (v) => { d = v; }), rueda(meses, m, (v) => { m = v; }), rueda(anios, a, (v) => { a = v; }));
    const acc = el('div', 'l03-acciones'), mia = el('button', '', tx('l03MiFecha', en ? 'My date' : 'Mi fecha')), ok = el('button', 'pri', tx('l03Listo', en ? 'Done' : 'Listo'));
    mia.type = ok.type = 'button';
    mia.addEventListener('click', () => { fechaOtra = ''; pinta(); runa.pulso(.6); cierraHoja(); });
    ok.addEventListener('click', () => {
      const dm = new Date(a, m, 0).getDate(); d = Math.min(d, dm); // 31 de febrero → 28/29
      fechaOtra = `${a}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`; pinta(); runa.pulso(.8); sfx?.('l02Ver'); cierraHoja();
    });
    acc.append(mia, ok);
    cont.append(el('p', 'l03-calculo', tx('l03FechaAyuda', en ? 'See the arcana for any birth date. Your profile does not change.' : 'Consulta los arcanos de cualquier fecha de nacimiento. Tu perfil no cambia.')), wrap, acc);
    abreHoja(tx('l03FechaT', en ? 'Choose a date' : 'Elige una fecha'), cont);
  }
  $('l03-cambiar').addEventListener('click', () => { sfx?.('tap'); abreFecha(); });

  // ---------- Guardadas: lista de cartas guardadas, con la de hoy arriba ----------
  const fechaLarga = (dt) => (L() === 'en' ? `${MESES.en[dt.getMonth()]} ${dt.getDate()}, ${dt.getFullYear()}` : `${dt.getDate()} ${MESES.es[dt.getMonth()]} ${dt.getFullYear()}`);
  function abreGuardadas() {
    const en = L() === 'en'; let lista = []; try { lista = JSON.parse(localStorage.getItem('kura.l03.guardadas') || '[]'); } catch {}
    const ul = el('div', 'l03-lista'), item = (img, titulo, sub, nota, hoyCls) => { const it = el('div', `l03-item${hoyCls ? ' hoy' : ''}`); const im = el('img'); im.src = img; im.alt = ''; const tx2 = el('div'); tx2.append(el('b', '', titulo), el('small', '', sub)); if (nota) tx2.append(el('em', '', nota)); it.append(im, tx2); return it; };
    ul.append(item('assets/l03/reverso.webp', `${en ? 'Today' : 'Hoy'} · ${fechaLarga(hoy())}`, en ? 'Card of the day' : 'Carta del día', en ? 'Reveal it to save it' : 'Revélala para guardarla', true));
    lista.slice().reverse().forEach((g) => ul.append(item('assets/l03/reverso.webp', `${ROMANO[g.carta]} · ${ARCANOS[L()][g.carta]}`, `${g.modo === 'mes' ? (en ? 'Reading of the month' : 'Lectura del mes') : (en ? 'Card of the day' : 'Carta del día')} · ${fechaLarga(new Date(`${g.fecha}T12:00`))}`)));
    const c = document.createDocumentFragment(); c.append(ul);
    if (!lista.length) c.append(el('p', 'l03-calculo', en ? 'Cards you save will appear here with their date.' : 'Las cartas que guardes aparecerán aquí con su fecha.'));
    abreHoja(tx('l03Guardadas', en ? 'Saved' : 'Guardadas'), c);
  }

  const abrir = () => {
    if (abierta) return; abierta = true; fechaOtra = ''; modo = 'dia'; t0 = 0;
    pinta(); pintaModo(); root.hidden = false; void root.offsetWidth; root.classList.add('abierta');
    sfx?.('l02Entrar'); if (!runaR) runaR = makeRuna($('l03-runa'), { reducido: !!motion?.reduced }); runa.play(); raf = requestAnimationFrame(anima);
    clearTimeout(tapaT); tapaT = setTimeout(() => { if (abierta) document.dispatchEvent(new CustomEvent('kura:l02', { detail: true })); }, motion?.reduced ? 0 : 460);
    if (location.hash !== '#l03') history.replaceState(null, '', '#l03');
  };
  const cerrar = () => {
    if (!abierta) return; abierta = false; clearTimeout(tapaT); hoja.hidden = velo.hidden = true; hoja.classList.remove('on'); velo.classList.remove('on'); document.dispatchEvent(new CustomEvent('kura:l02', { detail: false }));
    sfx?.('entrarMundo'); root.classList.remove('abierta'); cancelAnimationFrame(raf);
    if (location.hash === '#l03') history.replaceState(null, '', '#l01');
    setTimeout(() => { if (!abierta) { root.hidden = true; runa.pause(); } }, motion?.reduced ? 0 : 420);
  };
  $('l03-atras').addEventListener('click', () => { if (!cierraHoja()) cerrar(); });
  addEventListener('keydown', (e) => { if (abierta && e.key === 'Escape' && !cierraHoja()) cerrar(); });
  document.addEventListener('visibilitychange', () => { if (!abierta) return; if (document.hidden) runa.pause(); else runa.play(); });

  return {
    abrir, cerrar, abierta: () => abierta,
    look([x, y]) { tilt = [x, y]; root.style.setProperty('--tx', x.toFixed(3)); root.style.setProperty('--ty', y.toFixed(3)); if (!dedo) runa.look({ x, y }); },
    idioma() { if (abierta) { pinta(); pintaModo(); } },
  };
}
