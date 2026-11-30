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
// qué abarca cada área y un consejo extendido (se elige uno por signo y periodo)
const INFO = {
  dinero: { que: ['Tus recursos, tu trabajo y cómo cuidas lo que ganas.', 'Your resources, your work and how you look after what you earn.'],
    mas: [['Anota en qué se va tu dinero estos días: ver los números con calma te dará claridad y te ayudará a decidir sin presión.', 'Write down where your money goes these days: seeing the numbers calmly will give you clarity and help you decide without pressure.'],
      ['Es buen momento para pedir lo que vale tu trabajo. Prepárate, habla con seguridad y escucha la respuesta sin prisa.', 'It is a good moment to ask for what your work is worth. Prepare, speak with confidence and listen to the answer without rushing.'],
      ['Antes de comprar algo grande, espera un día. Si al día siguiente lo sigues queriendo, la decisión será más tuya.', 'Before buying something big, wait a day. If you still want it the next day, the decision will be more truly yours.'],
      ['Aprender algo nuevo puede abrirte otra fuente de ingresos. Empieza con algo pequeño y constante.', 'Learning something new could open another source of income. Start with something small and steady.']] },
  amor: { que: ['Tu pareja, tus vínculos cercanos y cómo das y recibes cariño.', 'Your partner, your close bonds and how you give and receive affection.'],
    mas: [['Un mensaje sencillo, sin esperar nada a cambio, puede abrir una conversación que ambos necesitaban.', 'A simple message, expecting nothing in return, can open a conversation you both needed.'],
      ['Escucha sin preparar la respuesta mientras el otro habla: así se siente realmente acompañado.', 'Listen without preparing your answer while the other speaks: that is how they truly feel accompanied.'],
      ['Si estás sin pareja, cuida primero tu propia compañía: lo que irradias atrae a quien vibra igual.', 'If you are single, first enjoy your own company: what you radiate attracts those on the same wavelength.'],
      ['Un plan tranquilo y sin pantallas puede reconectar más que cualquier gran gesto.', 'A quiet plan without screens can reconnect you more than any grand gesture.']] },
  proyectos: { que: ['Tus metas, tus ideas y lo que estás construyendo.', 'Your goals, your ideas and what you are building.'],
    mas: [['Elige una sola tarea importante para hoy y termínala antes de abrir otra: el avance se volverá visible.', 'Choose one important task for today and finish it before opening another: progress will become visible.'],
      ['Comparte tu idea con alguien de confianza; su mirada puede mostrarte un ángulo que no habías visto.', 'Share your idea with someone you trust; their view could show you an angle you had not seen.'],
      ['Revisa tu plan y quita lo que ya no aporta: menos frentes abiertos significa más energía para lo esencial.', 'Review your plan and drop what no longer helps: fewer open fronts mean more energy for what matters.'],
      ['Celebra el último paso que diste; reconocer el avance alimenta la constancia.', 'Celebrate the last step you took; recognizing progress fuels consistency.']] },
  personal: { que: ['Tu bienestar, tu descanso y tu mundo interior.', 'Your wellbeing, your rest and your inner world.'],
    mas: [['Regálate diez minutos sin pendientes: respira, estírate o simplemente mira el cielo.', 'Give yourself ten minutes with no to-dos: breathe, stretch or simply look at the sky.'],
      ['Duerme un poco más temprano estos días; tu cuerpo está pidiendo pausa para recargar.', 'Go to bed a little earlier these days; your body is asking for a pause to recharge.'],
      ['Escribe tres cosas por las que te sientes agradecido: cambia el tono de todo el día.', 'Write down three things you feel grateful for: it changes the tone of the whole day.'],
      ['Aléjate un rato de lo que te satura; volver con calma también es avanzar.', 'Step away for a while from what overwhelms you; coming back calmly is also progress.']] },
};
const hash = (s) => { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };

/** Lecturas por área de un signo en un periodo: [{ id, titulo, estrellas (1–5), texto }]. */
export function areasDe(signo, clave, l, t) {
  return AREAS.map((a) => ({
    id: a.id, titulo: t(a.t),
    estrellas: 2 + (hash(`${signo}|${clave}|${a.id}|e`) % 4),
    texto: a.txt[hash(`${signo}|${clave}|${a.id}`) % a.txt.length][l === 'en' ? 1 : 0],
    ico: a.ico,
    que: INFO[a.id].que[l === 'en' ? 1 : 0],
    mas: INFO[a.id].mas[hash(`${signo}|${clave}|${a.id}|m`) % INFO[a.id].mas.length][l === 'en' ? 1 : 0],
  }));
}

/** Dibuja las cuatro tarjetas una vez; luego solo se actualiza su contenido. */
export function montaAreas(lista, alTocar) {
  lista.innerHTML = AREAS.map((a, k) => `<article class="l022-area" data-area="${a.id}" style="--k:${k}" role="button" tabindex="0">
    <span class="l022-ico"><svg viewBox="0 0 24 24" aria-hidden="true">${a.ico}</svg></span>
    <div class="l022-cuerpo"><div class="l022-cab"><h4></h4><span class="l022-est" role="img"></span></div><p></p></div></article>`).join('');
  let ultimo = [];
  const toca = (e) => { const a = e.target.closest('.l022-area'); if (a) alTocar?.(ultimo[[...lista.children].indexOf(a)]); };
  lista.addEventListener('click', toca);
  lista.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toca(e); } });
  return (datos, t) => (ultimo = datos).forEach((d, k) => {
    const el = lista.children[k];
    el.querySelector('h4').textContent = d.titulo;
    el.querySelector('p').textContent = d.texto;
    const e = el.querySelector('.l022-est');
    e.innerHTML = Array.from({ length: 5 }, (_, j) => `<i class="${j < d.estrellas ? 'on' : ''}"></i>`).join('');
    e.setAttribute('aria-label', t('l02Estrellas').replace('{n}', d.estrellas));
  });
}

/** Contenido de la hoja emergente de un área: icono, título, estrellas, lectura, qué abarca y consejo. */
export function detalleArea(d, { t, sub }) {
  const n = document.createElement('div'); n.className = 'l024-det l022-det';
  const est = Array.from({ length: 5 }, (_, j) => `<i class="${j < d.estrellas ? 'on' : ''}"></i>`).join('');
  n.innerHTML = `<span class="l024-det-ico"><svg viewBox="0 0 24 24" aria-hidden="true">${d.ico}</svg></span><p class="l024-det-tipo"></p><h4 class="l024-det-t"></h4>
    <span class="l022-est l022-det-est" role="img">${est}</span><p class="l024-det-p l022-det-lectura"></p>
    <div class="l023-lect-sec"><h5></h5><p class="l022-det-que"></p></div><div class="l023-lect-sec"><h5></h5><p class="l022-det-mas"></p></div>`;
  n.querySelector('.l024-det-tipo').textContent = sub;
  n.querySelector('.l024-det-t').textContent = d.titulo;
  n.querySelector('.l022-det-est').setAttribute('aria-label', t('l02Estrellas').replace('{n}', d.estrellas));
  n.querySelector('.l022-det-lectura').textContent = d.texto;
  const [h1, h2] = n.querySelectorAll('h5'); h1.textContent = t('l02AreaQue'); h2.textContent = t('l02AreaConsejo');
  n.querySelector('.l022-det-que').textContent = d.que;
  n.querySelector('.l022-det-mas').textContent = d.mas;
  return n;
}
