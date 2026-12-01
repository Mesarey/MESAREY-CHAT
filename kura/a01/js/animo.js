// Ánimo de Alaira en su mundo (L01), según cómo vas con KURA:
//   · «normal»: todo al día;
//   · «enojada»: rompiste tu racha o un compromiso. Mientras no exista el sistema de rachas, cuenta como racha rota
//     regresar después de faltar al menos un día completo (de 2 a 30 días sin entrar);
//   · «furiosa»: no entraste a KURA en más de un mes;
//   · «cumple»: hoy es tu cumpleaños (gana sobre todo lo demás: ese día Alaira solo festeja).
// El ánimo se decide al abrir la app (con la visita anterior) y se mantiene durante esa sesión; después se guarda la visita.
// Para probar (visor), «kura.alaira.animo» en localStorage lo fija: normal | enojada | furiosa | cumple.
// La fecha de hoy respeta la simulada del visor («kura.fecha.sim»).
const K = { visita: 'kura.ultimaVisita', fijo: 'kura.alaira.animo', sesion: 'kura.alaira.animoSesion' };
const DIA = 864e5;
const dias = (a, b) => Math.floor((new Date(b).setHours(0, 0, 0, 0) - new Date(a).setHours(0, 0, 0, 0)) / DIA);

/** ¿Hoy es el cumpleaños? (día y mes de «kura.nacimiento», con la fecha simulada del visor si existe) */
export function esCumple(now = Date.now()) {
  try {
    const nac = localStorage.getItem('kura.nacimiento') || '', sim = localStorage.getItem('kura.fecha.sim') || '';
    const hoy = /^\d{4}-\d{2}-\d{2}$/.test(sim) ? sim.slice(5) : (() => { const d = new Date(now); return `${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; })();
    return /^\d{4}-\d{2}-\d{2}$/.test(nac) && nac.slice(5) === hoy;
  } catch { return false; }
}

export function animoAlaira(now = Date.now()) {
  try {
    const fijo = localStorage.getItem(K.fijo);
    if (fijo === 'normal' || fijo === 'enojada' || fijo === 'furiosa' || fijo === 'cumple') return fijo;
    if (esCumple(now)) { localStorage.setItem(K.visita, String(now)); return 'cumple'; }
    let a = sessionStorage.getItem(K.sesion);
    if (!a) {
      const ult = +localStorage.getItem(K.visita) || 0, d = ult ? dias(ult, now) : 0;
      a = d > 30 ? 'furiosa' : d >= 2 ? 'enojada' : 'normal';
      sessionStorage.setItem(K.sesion, a);
    }
    localStorage.setItem(K.visita, String(now));
    return a;
  } catch { return 'normal'; }
}
