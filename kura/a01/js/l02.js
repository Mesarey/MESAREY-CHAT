// L02 · Horóscopo: pantalla completa sobre el mundo de Alaira (se abre desde «Horóscopo» en el carrusel de la L01).
// Capas con paralaje: cielo (lejos), aurora (aparte, para animarla), nubes del frente (cerca).
// Media rueda zodiacal interactiva: se arrastra con el dedo y se acomoda en el signo más cercano; empieza en el
// signo de la persona (fecha de nacimiento de A08). Debajo: signo, fechas, tu fecha de nacimiento, Hoy · Semana · Mes,
// la lectura del periodo y los accesos a Por área y Compatibilidad (próximamente).
import { GLIFOS, signoDe } from './signos.js';

const ORDEN = ['aries', 'tauro', 'geminis', 'cancer', 'leo', 'virgo', 'libra', 'escorpio', 'sagitario', 'capricornio', 'acuario', 'piscis'];
const NOMBRE = {
  es: ['Aries', 'Tauro', 'Géminis', 'Cáncer', 'Leo', 'Virgo', 'Libra', 'Escorpio', 'Sagitario', 'Capricornio', 'Acuario', 'Piscis'],
  en: ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'],
};
const RANGO = {
  es: ['21 mar – 19 abr', '20 abr – 20 may', '21 may – 20 jun', '21 jun – 22 jul', '23 jul – 22 ago', '23 ago – 22 sep', '23 sep – 22 oct', '23 oct – 21 nov', '22 nov – 21 dic', '22 dic – 19 ene', '20 ene – 18 feb', '19 feb – 20 mar'],
  en: ['Mar 21 – Apr 19', 'Apr 20 – May 20', 'May 21 – Jun 20', 'Jun 21 – Jul 22', 'Jul 23 – Aug 22', 'Aug 23 – Sep 22', 'Sep 23 – Oct 22', 'Oct 23 – Nov 21', 'Nov 22 – Dec 21', 'Dec 22 – Jan 19', 'Jan 20 – Feb 18', 'Feb 19 – Mar 20'],
};
// Lecturas sencillas (versión inicial): se elige una por signo y por día / semana / mes, siempre la misma en ese periodo.
const LECTURAS = {
  hoy: [
    ['Tu impulso te acerca a una oportunidad valiosa. Confía en tu visión y da un paso.', 'Your drive brings you closer to a valuable chance. Trust your vision and take a step.'],
    ['Hoy, elige una cosa que merezca toda tu atención.', 'Today, choose one thing that deserves all your attention.'],
    ['Una conversación sincera aclara lo que venías sintiendo.', 'An honest conversation clears up what you have been feeling.'],
    ['Escucha tu calma: ahí está la respuesta que buscas.', 'Listen to your calm: the answer you seek is there.'],
    ['Un pequeño gesto de cuidado cambia el tono de tu día.', 'A small act of care changes the tone of your day.'],
    ['Tu creatividad está despierta; dale forma a una idea.', 'Your creativity is awake; give shape to an idea.'],
    ['Suelta lo que no depende de ti y avanza ligero.', 'Let go of what is not up to you and move on lightly.'],
    ['Alguien cercano valora más de lo que dice tu presencia.', 'Someone close values your presence more than they say.'],
  ],
  semana: [
    ['Semana para ordenar prioridades: menos ruido, más intención.', 'A week to sort priorities: less noise, more intention.'],
    ['Los vínculos se fortalecen cuando compartes lo que sientes.', 'Bonds grow stronger when you share what you feel.'],
    ['Un proyecto toma fuerza a mitad de semana; mantén el ritmo.', 'A project gains strength midweek; keep the rhythm.'],
    ['Descansa sin culpa: tu energía vuelve con más claridad.', 'Rest without guilt: your energy returns clearer.'],
    ['Buen momento para aprender algo nuevo y salir de la rutina.', 'A good time to learn something new and break the routine.'],
    ['Tu intuición te guía mejor que cualquier plan rígido.', 'Your intuition guides you better than any rigid plan.'],
  ],
  mes: [
    ['Un mes de crecimiento tranquilo: siembra hoy lo que quieres cosechar.', 'A month of quiet growth: sow today what you want to reap.'],
    ['Cerrar ciclos te abre espacio para algo más alineado contigo.', 'Closing cycles makes room for something more aligned with you.'],
    ['Tu constancia se nota; el reconocimiento llega a su tiempo.', 'Your consistency shows; recognition comes in its time.'],
    ['Mes para cuidar tu cuerpo y escuchar lo que te pide.', 'A month to care for your body and listen to what it asks.'],
    ['Nuevas personas traen ideas frescas; ábrete a conocerlas.', 'New people bring fresh ideas; open up to meeting them.'],
  ],
};
const PASO = 18;      // grados entre signos en la media rueda
const VISIBLE = 96;  // se dibujan los signos hasta ±112° del centro (abajo los tapan las nubes)
const CX = 200, CY = 214, R_OUT = 190, R_IN = 136, R_GLIFO = 163;

const hash = (s) => { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
const periodo = (p) => {
  const d = new Date();
  if (p === 'hoy') return d.toISOString().slice(0, 10);
  if (p === 'mes') return `${d.getFullYear()}-${d.getMonth()}`;
  const s = new Date(d); s.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return `s${s.toISOString().slice(0, 10)}`;
};

export function setupL02({ $, t, lang, sfx, motion, toast }) {
  const root = $('l02'), arco = $('l02-arco'), signosG = $('l02-signos'), divs = $('l02-divs');
  const L = () => (lang() === 'en' ? 'en' : 'es');
  let sel = 8, off = 8, per = 'hoy', abierta = false;

  // glifos de la rueda (uno por signo; su posición se recalcula al girar)
  signosG.innerHTML = ORDEN.map((id, i) => `<g class="l02-g" data-i="${i}"><g class="l02-gi">${GLIFOS[id]}</g></g>`).join('');
  const glifos = [...signosG.children];

  const pintaRueda = () => {
    // divisores entre signos: giran con la rueda y se desvanecen hacia el horizonte
    const fr = off - Math.round(off); let h = '';
    for (let k = -6; k <= 6; k++) {
      const ang = (k - fr) * PASO + PASO / 2; if (Math.abs(ang) > 100) continue;
      const r = (ang - 90) * Math.PI / 180, c = Math.cos(r), sn = Math.sin(r), op = Math.max(0, 1 - Math.max(0, Math.abs(ang) - 70) / 30);
      h += `<line x1="${(CX + c * R_IN).toFixed(1)}" y1="${(CY + sn * R_IN).toFixed(1)}" x2="${(CX + c * R_OUT).toFixed(1)}" y2="${(CY + sn * R_OUT).toFixed(1)}" style="opacity:${op.toFixed(2)}"/>`;
    }
    divs.innerHTML = h;
    glifos.forEach((g, i) => {
      let d = ((i - off) % 12 + 18) % 12 - 6;             // distancia en signos, de -6 a 6
      const a = d * PASO, vis = Math.abs(a) <= VISIBLE;
      const rad = (a - 90) * Math.PI / 180, x = CX + Math.cos(rad) * R_GLIFO, y = CY + Math.sin(rad) * R_GLIFO;
      g.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)})`);
      g.style.opacity = vis ? Math.max(0, 1 - Math.max(0, Math.abs(a) - 72) / 24) : 0;
      g.classList.toggle('on', Math.round(off) % 12 === i || (Math.round(off) % 12 + 12) % 12 === i);
    });
  };

  const pintaTexto = () => {
    const l = L(), i = ((Math.round(off) % 12) + 12) % 12;
    $('l02-nombre').textContent = NOMBRE[l][i];
    $('l02-rango').textContent = RANGO[l][i];
    let iso = ''; try { iso = localStorage.getItem('kura.nacimiento') || ''; } catch {}
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
    const nac = $('l02-nac');
    if (m) {
      const f = new Date(+m[1], +m[2] - 1, +m[3]).toLocaleDateString(l === 'en' ? 'en-US' : 'es-MX', { day: 'numeric', month: 'short', year: 'numeric' }).replace('.', '');
      nac.textContent = t('l02Nacimiento').replace('{f}', f); nac.hidden = false;
    } else nac.hidden = true;
    const lista = LECTURAS[per], k = hash(`${ORDEN[i]}|${periodo(per)}`) % lista.length;
    $('l02-titulo-card').textContent = t(per === 'hoy' ? 'l02Hoy' : per === 'semana' ? 'l02Semana' : 'l02Mes');
    $('l02-texto').textContent = lista[k][l === 'en' ? 1 : 0];
    $('l02-ver').textContent = t(per === 'hoy' ? 'l02VerDia' : per === 'semana' ? 'l02VerSemana' : 'l02VerMes');
  };

  // arrastre: girar la media rueda con el dedo (o el cursor) y acomodarse en el signo más cercano
  let drag = null;
  arco.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, o: off, moved: false }; arco.setPointerCapture(e.pointerId); arco.classList.add('girando'); });
  arco.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x; if (Math.abs(dx) > 3) drag.moved = true;
    off = drag.o - dx / (arco.getBoundingClientRect().width / 7.5);
    const n = ((Math.round(off) % 12) + 12) % 12; if (n !== sel) { sel = n; navigator.vibrate?.(6); sfx?.('tap'); pintaTexto(); }
    pintaRueda();
  });
  const suelta = (e) => {
    if (!drag) return;
    // un toque sin arrastre sobre un signo lo lleva al centro
    if (!drag.moved) {
      const g = e.target.closest?.('.l02-g'); if (g) { const i = +g.dataset.i; let d = ((i - off) % 12 + 18) % 12 - 6; off += d; }
    }
    drag = null; arco.classList.remove('girando'); acomoda();
  };
  arco.addEventListener('pointerup', suelta); arco.addEventListener('pointercancel', suelta);
  const acomoda = () => {
    const meta = Math.round(off), de = off, t0 = performance.now();
    const paso = (now) => {
      const k = Math.min(1, (now - t0) / 380), e = 1 - Math.pow(1 - k, 3);
      off = de + (meta - de) * e; pintaRueda();
      if (k < 1 && !motion?.reduced) requestAnimationFrame(paso); else { off = meta; sel = ((meta % 12) + 12) % 12; pintaRueda(); pintaTexto(); }
    };
    requestAnimationFrame(paso);
  };
  arco.addEventListener('keydown', (e) => {
    const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!d) return;
    e.preventDefault(); off = Math.round(off) + d; sel = ((off % 12) + 12) % 12; sfx?.('tap'); pintaRueda(); pintaTexto();
  });

  // Hoy · Semana · Mes
  root.querySelectorAll('.l02-tab').forEach((b) => b.addEventListener('click', () => {
    per = b.dataset.per; sfx?.('tap');
    root.querySelectorAll('.l02-tab').forEach((x) => x.setAttribute('aria-selected', String(x === b)));
    const c = $('l02-card'); c.classList.remove('cambia'); void c.offsetWidth; c.classList.add('cambia');
    pintaTexto();
  }));
  $('l02-ver').addEventListener('click', () => { sfx?.('tap'); toast?.(t('l02Pronto')); });
  root.querySelectorAll('.l02-acc button').forEach((b) => b.addEventListener('click', () => { sfx?.('tap'); toast?.(`${b.textContent.trim()}: ${t('l01Pronto')}`); }));

  // abrir / cerrar
  const alSigno = () => {
    let iso = ''; try { iso = localStorage.getItem('kura.nacimiento') || ''; } catch {}
    const s = signoDe(iso); sel = s ? ORDEN.indexOf(s.id) : 8; off = sel;
  };
  const abrir = () => {
    if (abierta) return; abierta = true; alSigno(); per = 'hoy';
    root.querySelectorAll('.l02-tab').forEach((x) => x.setAttribute('aria-selected', String(x.dataset.per === 'hoy')));
    pintaRueda(); pintaTexto(); root.hidden = false; void root.offsetWidth; root.classList.add('abierta');
    document.body.classList.add('en-l02');
    if (location.hash !== '#l02') history.replaceState(null, '', '#l02');
  };
  const cerrar = () => {
    if (!abierta) return; abierta = false; sfx?.('closeLegal'); root.classList.remove('abierta'); document.body.classList.remove('en-l02'); if (location.hash === '#l02') history.replaceState(null, '', '#l01');
    setTimeout(() => { if (!abierta) root.hidden = true; }, motion?.reduced ? 0 : 420);
  };
  $('l02-atras').addEventListener('click', cerrar);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && abierta && !document.querySelector('dialog[open]')) cerrar(); });
  document.addEventListener('kura:lang', () => { if (abierta) pintaTexto(); });

  return {
    abrir, cerrar, abierta: () => abierta,
    /** paralaje: n = [-1..1, -1..1] (cursor o giroscopio) */
    look([x, y]) { root.style.setProperty('--px', x.toFixed(3)); root.style.setProperty('--py', y.toFixed(3)); },
  };
}
