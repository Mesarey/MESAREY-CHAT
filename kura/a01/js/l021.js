// L02.01 · Mi día / Mi semana / Mi mes: la lectura completa del periodo elegido en la L02 («Ver mi día»).
// Arriba el signo y la fecha, un sello con su glifo y, en una tarjeta de cristal: título, tres párrafos,
// Energía · Amor · Enfoque en estrellas, el consejo del periodo y «Guardar lectura».
// La lectura se arma con frases fijas elegidas por signo y periodo: siempre la misma en ese periodo.
import { GLIFOS } from './signos.js';
import { guardados, estadoGuardar, guardaLectura } from './l024.js';

const TITULOS = [
  ['Tu impulso te acerca a una oportunidad valiosa', 'Your drive brings you closer to a valuable opportunity'],
  ['La calma te muestra el camino más claro', 'Calm shows you the clearest path'],
  ['Lo que siembras ahora empieza a florecer', 'What you plant now begins to bloom'],
  ['Tu voz tiene fuerza: úsala con ternura', 'Your voice has strength: use it gently'],
  ['Un cambio pequeño abre una puerta grande', 'A small change opens a big door'],
  ['Confía en tu ritmo y en tu intuición', 'Trust your rhythm and your intuition'],
  ['Es momento de soltar lo que ya no te suma', 'It is time to let go of what no longer adds up'],
  ['Tu luz atrae a las personas correctas', 'Your light attracts the right people'],
];
const P1 = [
  ['Se abre una puerta que conecta con algo que has estado deseando. Sentirás un impulso natural para avanzar, explorar y dar un paso que te acerque a tus metas.', 'A door opens that connects with something you have been wishing for. You will feel a natural drive to move forward, explore and take a step closer to your goals.'],
  ['La energía de este periodo te invita a bajar el ritmo y mirar con atención. Lo que parecía confuso empieza a acomodarse cuando dejas de forzarlo.', 'The energy of this period invites you to slow down and look closely. What seemed confusing starts to settle when you stop forcing it.'],
  ['Tus esfuerzos recientes empiezan a notarse. Es un buen momento para reconocer cuánto has crecido y darte crédito por cada paso.', 'Your recent efforts start to show. It is a good moment to recognize how much you have grown and give yourself credit for every step.'],
  ['Las conversaciones toman un papel importante. Decir lo que sientes con claridad y cariño puede acercarte a quien más te importa.', 'Conversations play an important role. Saying what you feel clearly and kindly can bring you closer to who matters most.'],
  ['Algo en tu rutina pide un ajuste. No tiene que ser grande: un hábito nuevo o una pausa a tiempo pueden cambiar cómo te sientes.', 'Something in your routine asks for an adjustment. It does not have to be big: a new habit or a timely pause can change how you feel.'],
  ['Tu intuición está especialmente despierta. Presta atención a las corazonadas y a esas ideas que vuelven una y otra vez.', 'Your intuition is especially awake. Pay attention to hunches and to ideas that keep coming back.'],
];
const P2 = [
  ['Confía en tu visión y en la claridad que tienes ahora. Es un buen momento para tomar la iniciativa, proponer ideas o retomar un plan que habías dejado en pausa.', 'Trust your vision and the clarity you have now. It is a good moment to take the initiative, propose ideas or pick up a plan you had paused.'],
  ['No necesitas tener todas las respuestas. Avanza con lo que sí sabes y deja que lo demás se revele en su momento.', 'You do not need to have every answer. Move forward with what you do know and let the rest reveal itself in time.'],
  ['Rodéate de personas que te inspiren. Una charla sencilla puede darte la energía que te faltaba para decidir.', 'Surround yourself with people who inspire you. A simple chat can give you the energy you were missing to decide.'],
  ['Cuida tu energía: elige con calma en qué pones tu tiempo y aprende a decir que no sin culpa.', 'Take care of your energy: choose calmly where you put your time and learn to say no without guilt.'],
  ['Ordenar tu espacio te ayudará a ordenar tus ideas. Empieza por algo pequeño y nota cómo se aligera todo.', 'Tidying your space will help you tidy your thoughts. Start with something small and notice how everything feels lighter.'],
  ['Tu creatividad busca salir. Escribe, dibuja o imagina sin juzgarte: ahí puede estar la respuesta que buscas.', 'Your creativity wants out. Write, draw or imagine without judging yourself: the answer you seek may be there.'],
];
const P3 = [
  ['Mantén la mente flexible y escucha las señales: una conversación, una coincidencia o una nueva información pueden darte la pista que necesitas.', 'Keep an open mind and listen to the signs: a conversation, a coincidence or new information could give you the clue you need.'],
  ['Antes de dormir, regálate unos minutos de silencio. Te ayudarán a cerrar el día con gratitud y a despertar con más claridad.', 'Before sleeping, give yourself a few minutes of silence. They will help you close the day with gratitude and wake up clearer.'],
  ['Celebra los avances pequeños: son la prueba de que vas en la dirección correcta.', 'Celebrate small progress: it proves you are heading in the right direction.'],
  ['Si algo no sale como esperabas, tómalo como una pista para ajustar el rumbo, no como un tropiezo.', 'If something does not go as expected, take it as a hint to adjust course, not as a setback.'],
  ['Mueve el cuerpo y respira hondo cuando sientas tensión: tu cuerpo también sabe cómo encontrar equilibrio.', 'Move your body and breathe deeply when you feel tension: your body also knows how to find balance.'],
  ['Comparte lo que te ilusiona con alguien de confianza; decirlo en voz alta lo vuelve más real.', 'Share what excites you with someone you trust; saying it out loud makes it more real.'],
];
const CONSEJOS = [
  ['Da el primer paso, aunque no tengas todo resuelto. La claridad llega en el camino.', 'Take the first step, even if you do not have it all figured out. Clarity comes along the way.'],
  ['Lo que hoy cuidas con paciencia, mañana te sostiene.', 'What you care for patiently today will hold you tomorrow.'],
  ['Escucha más a tu calma que a tu prisa.', 'Listen to your calm more than to your hurry.'],
  ['Elige una sola cosa importante y hazla con todo tu corazón.', 'Choose one important thing and do it with all your heart.'],
  ['Tu valor no depende de cuánto haces, sino de quién eres.', 'Your worth does not depend on how much you do, but on who you are.'],
  ['Agradece lo que ya tienes: abre espacio para lo que viene.', 'Be grateful for what you have: it makes room for what is coming.'],
  ['Un “no” a tiempo también es un acto de amor propio.', 'A timely “no” is also an act of self-love.'],
  ['Confía: lo que es para ti encuentra la forma de llegar.', 'Trust: what is meant for you finds its way.'],
];
const MEDIDAS = [['energia', 'l02Energia'], ['amor', 'l02Amor'], ['enfoque', 'l02Enfoque']];
const hash = (s) => { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
const elige = (lista, clave) => lista[hash(clave) % lista.length];

/** Lectura completa de un signo en un periodo (clave = periodo + fecha). */
export function lecturaDe(signo, clave, l) {
  const k = l === 'en' ? 1 : 0, c = `${signo}|${clave}`;
  return {
    titulo: elige(TITULOS, `${c}|t`)[k],
    parrafos: [elige(P1, `${c}|1`)[k], elige(P2, `${c}|2`)[k], elige(P3, `${c}|3`)[k]],
    medidas: MEDIDAS.map(([id, t]) => ({ id, t, n: 2 + (hash(`${c}|${id}`) % 4) })),
    consejo: elige(CONSEJOS, `${c}|c`)[k],
  };
}

export function setupL021({ $, t, sfx, toast }) {
  const root = $('l02'), caja = root.querySelector('.l021-scroll');
  let activa = false, actual = null;

  /** Pinta la lectura: i = signo (0–11), id del signo, nombre visible, periodo ('hoy' | 'semana' | 'mes'), clave, idioma. */
  const pinta = ({ id, nombre, per, clave, l }) => {
    const d = new Date(), loc = l === 'en' ? 'en-US' : 'es-MX';
    const f = (x, o) => x.toLocaleDateString(loc, o).replace('.', '');
    let cuando;
    if (per === 'hoy') cuando = `${t('l02Hoy')}, ${f(d, { day: 'numeric', month: 'short' })}`;
    else if (per === 'semana') { const a = new Date(d); a.setDate(d.getDate() - ((d.getDay() + 6) % 7)); const b = new Date(a); b.setDate(a.getDate() + 6); cuando = `${t('l02Semana')}, ${f(a, { day: 'numeric', month: 'short' })} – ${f(b, { day: 'numeric', month: 'short' })}`; }
    else { const m = f(d, { month: 'long' }); cuando = m.charAt(0).toUpperCase() + m.slice(1); }
    $('l021-sub').textContent = `${nombre} · ${cuando}`;
    $('l021-glifo').innerHTML = GLIFOS[id];
    const r = lecturaDe(id, clave, l);
    $('l021-titulo').textContent = r.titulo;
    $('l021-texto').innerHTML = r.parrafos.map(() => '<p></p>').join('');
    [...$('l021-texto').children].forEach((p, k) => { p.textContent = r.parrafos[k]; });
    $('l021-medidas').innerHTML = r.medidas.map((m) => `<div class="l021-medida"><span>${t(m.t)}</span><span class="l022-est" role="img" aria-label="${t('l02Estrellas').replace('{n}', m.n)}">${Array.from({ length: 5 }, (_, j) => `<i class="${j < m.n ? 'on' : ''}"></i>`).join('')}</span></div>`).join('');
    $('l021-consejo-t').textContent = t(per === 'hoy' ? 'l02ConsejoDia' : per === 'semana' ? 'l02ConsejoSemana' : 'l02ConsejoMes');
    $('l021-consejo').textContent = `“${r.consejo}”`;
    // lo que se guarda: el texto tal como se leyó
    actual = { clave: `d|${id}|${clave}`, tipo: 'dia', signo: id, titulo: r.titulo, sub: `${nombre} · ${cuando}`,
      bloques: [...r.parrafos.map((p) => ({ p })), { h: r.medidas.map((m) => t(m.t)).join(' · '), p: r.medidas.map((m) => '✦'.repeat(m.n) + '✧'.repeat(5 - m.n)).join('   ') },
        { h: $('l021-consejo-t').textContent, p: `“${r.consejo}”` }] };
    estadoGuardar($('l021-guardar'), guardados.existe(actual.clave), t);
    if (activa) $('l02-h').textContent = t(per === 'hoy' ? 'l02MiDia' : per === 'semana' ? 'l02MiSemana' : 'l02MiMes');
  };

  $('l021-guardar').addEventListener('click', () => guardaLectura($('l021-guardar'), actual, { t, sfx, toast }));
  document.addEventListener('kura:guardados', () => { if (actual) estadoGuardar($('l021-guardar'), guardados.existe(actual.clave), t); });

  return {
    activa: () => activa,
    pinta,
    abrir(datos) {
      activa = true; pinta(datos); caja.scrollTop = 0;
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
