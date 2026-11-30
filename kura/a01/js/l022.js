// L02.02 · Por área: sub-página del Horóscopo. La rueda se queda (más compacta) para cambiar de signo,
// Hoy · Semana · Mes suben bajo el título y abajo van cuatro tarjetas de cristal: Dinero, Amor, Proyectos y Personal,
// cada una con su icono, de 1 a 5 estrellas y una lectura corta. Siempre la misma para el mismo signo y periodo.

const AREAS = [
  { id: 'dinero', t: 'l02Dinero', ico: '<ellipse cx="12" cy="6.5" rx="6.5" ry="2.5"/><path d="M5.5 6.5v3.5c0 1.4 2.9 2.5 6.5 2.5s6.5-1.1 6.5-2.5V6.5M5.5 10v3.5c0 1.4 2.9 2.5 6.5 2.5s6.5-1.1 6.5-2.5V10M5.5 13.5V17c0 1.4 2.9 2.5 6.5 2.5s6.5-1.1 6.5-2.5v-3.5"/>',
    txt: [['Surge una oportunidad de mejorar tus recursos si actúas con criterio.', 'An opportunity to improve your resources appears if you act wisely.'],
      ['Revisa tus gastos pequeños: ahí está el ahorro que buscas.', 'Check your small expenses: that is where your savings are.'],
      ['Buen momento para planear una compra importante con calma.', 'A good moment to plan an important purchase calmly.'],
      ['Tu constancia empieza a dar frutos; sigue con tu plan.', 'Your consistency starts to pay off; keep to your plan.'],
      ['Evita decisiones impulsivas con el dinero; espera un día más.', 'Avoid impulsive money decisions; wait one more day.'],
      ['Una idea práctica puede convertirse en un ingreso extra.', 'A practical idea could turn into extra income.']] },
  { id: 'amor', t: 'l02Amor', ico: '<path d="M12 19.5s-7.5-4.4-7.5-9.6A4.1 4.1 0 0 1 12 7.6a4.1 4.1 0 0 1 7.5 2.3c0 5.2-7.5 9.6-7.5 9.6Z"/>',
    txt: [['Un gesto sincero fortalece el vínculo y trae mayor cercanía.', 'A sincere gesture strengthens the bond and brings you closer.'],
      ['Escucha más de lo que hablas; alguien necesita sentirse comprendido.', 'Listen more than you speak; someone needs to feel understood.'],
      ['Expresa lo que sientes con sencillez, sin esperar el momento perfecto.', 'Say what you feel simply, without waiting for the perfect moment.'],
      ['La ternura de los detalles hace la diferencia.', 'Tender little details make the difference.'],
      ['Date espacio a ti también: el amor propio abre el camino.', 'Give yourself space too: self-love opens the way.'],
      ['Una conversación pendiente puede traer paz al corazón.', 'A pending conversation can bring peace to your heart.']] },
  { id: 'proyectos', t: 'l02Proyectos', ico: '<circle cx="11" cy="13" r="7.5"/><circle cx="11" cy="13" r="4.2"/><circle cx="11" cy="13" r="1.1"/><path d="m11 13 8-8M16.2 4.6 19 5l.4 2.8"/>',
    txt: [['Tus ideas toman fuerza y encuentran apoyo para avanzar.', 'Your ideas gain strength and find support to move forward.'],
      ['Divide la meta en pasos pequeños y empieza por el primero.', 'Break the goal into small steps and start with the first.'],
      ['Colaborar te llevará más lejos que hacerlo todo solo.', 'Working with others will take you further than doing it alone.'],
      ['Termina lo que dejaste a medias antes de empezar algo nuevo.', 'Finish what you left halfway before starting something new.'],
      ['Tu creatividad está despierta; anota cada idea.', 'Your creativity is awake; write down every idea.'],
      ['Un ajuste en el plan hará que todo fluya mejor.', 'One adjustment to the plan will make everything flow better.']] },
  { id: 'personal', t: 'l02Personal', ico: '<path d="M12 18.5c-2.6-1.6-3.6-4.2-3.6-6.8 0-2.6 1.5-4.9 3.6-6.2 2.1 1.3 3.6 3.6 3.6 6.2 0 2.6-1 5.2-3.6 6.8Z"/><path d="M12 18.5c-3.4.3-6.7-1.3-8-4.8 1.6-.9 3.3-1.1 4.9-.7M12 18.5c3.4.3 6.7-1.3 8-4.8-1.6-.9-3.3-1.1-4.9-.7"/>',
    txt: [['Haz una pausa breve para recargar energía y ordenar ideas.', 'Take a short break to recharge and sort your thoughts.'],
      ['Mueve el cuerpo un poco: tu mente lo agradecerá.', 'Move your body a little: your mind will thank you.'],
      ['Duerme bien; mañana lo verás todo más claro.', 'Sleep well; tomorrow everything will look clearer.'],
      ['Un momento de silencio te reconecta con lo que quieres.', 'A moment of silence reconnects you with what you want.'],
      ['Celebra un logro pequeño; también cuenta.', 'Celebrate a small win; it counts too.'],
      ['Rodéate de lo que te da calma y suelta lo que pesa.', 'Surround yourself with what calms you and let go of what weighs on you.']] },
];
const hash = (s) => { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };

/** Lecturas por área de un signo en un periodo: [{ id, titulo, estrellas (1–5), texto }]. */
export function areasDe(signo, clave, l, t) {
  return AREAS.map((a) => ({
    id: a.id, titulo: t(a.t),
    estrellas: 2 + (hash(`${signo}|${clave}|${a.id}|e`) % 4),
    texto: a.txt[hash(`${signo}|${clave}|${a.id}`) % a.txt.length][l === 'en' ? 1 : 0],
  }));
}

/** Dibuja las cuatro tarjetas una vez; luego solo se actualiza su contenido. */
export function montaAreas(lista) {
  lista.innerHTML = AREAS.map((a, k) => `<article class="l022-area" data-area="${a.id}" style="--k:${k}">
    <span class="l022-ico"><svg viewBox="0 0 24 24" aria-hidden="true">${a.ico}</svg></span>
    <div class="l022-cuerpo"><div class="l022-cab"><h4></h4><span class="l022-est" role="img"></span></div><p></p></div></article>`).join('');
  return (datos, t) => datos.forEach((d, k) => {
    const el = lista.children[k];
    el.querySelector('h4').textContent = d.titulo;
    el.querySelector('p').textContent = d.texto;
    const e = el.querySelector('.l022-est');
    e.innerHTML = Array.from({ length: 5 }, (_, j) => `<i class="${j < d.estrellas ? 'on' : ''}"></i>`).join('');
    e.setAttribute('aria-label', t('l02Estrellas').replace('{n}', d.estrellas));
  });
}
