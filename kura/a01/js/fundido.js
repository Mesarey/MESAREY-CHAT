// Fundido «parejo» para pantallas con cristal desenfocado (backdrop-filter).
// Si un contenedor se desvanece con opacity, el navegador apaga el desenfoque de todo lo que lleva dentro
// hasta que el fundido termina, y el blur «aparece» de golpe al final. Aquí el contenedor se queda en
// opacidad 1 y se desvanecen solo las piezas de la «frontera»: los elementos con desenfoque y los que no
// contienen ninguno. Así nadie con blur tiene un ancestro semitransparente y todo aparece al mismo tiempo.
const vivas = new WeakMap();

const conBlur = (el) => { const s = getComputedStyle(el); return (s.backdropFilter && s.backdropFilter !== 'none') || (s.webkitBackdropFilter && s.webkitBackdropFilter !== 'none'); };

/** Piezas a desvanecer dentro de `raiz`. */
function frontera(raiz) {
  const camino = new Set([raiz]);
  const busca = (el) => { for (const h of el.children) { if (h instanceof SVGElement) continue; if (conBlur(h)) { for (let p = h.parentElement; p && p !== raiz; p = p.parentElement) camino.add(p); } busca(h); } };
  busca(raiz);
  const fuera = [];
  for (const p of camino) for (const h of p.children) if (!camino.has(h)) fuera.push(h);
  return fuera;
}

/** on = true: aparece; false: se va. Devuelve la duración en ms. */
export function fundido(raiz, on, { dur = 450, delay = on ? 80 : 0, reducido = false } = {}) {
  (vivas.get(raiz) || []).forEach((a) => a.cancel()); vivas.delete(raiz);
  if (reducido) return 0;
  const anims = [];
  for (const el of frontera(raiz)) {
    const o = parseFloat(getComputedStyle(el).opacity);
    if (!(o > 0)) continue;
    anims.push(el.animate(on ? [{ opacity: 0 }, { opacity: o }] : [{ opacity: o }, { opacity: 0 }],
      { duration: dur, delay, easing: 'ease', fill: on ? 'backwards' : 'forwards' }));
  }
  vivas.set(raiz, anims);
  if (!on) setTimeout(() => { if (vivas.get(raiz) === anims) { anims.forEach((a) => a.cancel()); vivas.delete(raiz); } }, dur + 260);
  return dur + delay;
}
