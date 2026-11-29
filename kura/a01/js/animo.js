// Ánimo de Alaira en su mundo (L01), según cómo vas con KURA:
//   · «normal»: todo al día;
//   · «enojada»: rompiste tu racha o un compromiso. Mientras no exista el sistema de rachas, cuenta como racha rota
//     regresar después de faltar al menos un día completo (de 2 a 30 días sin entrar);
//   · «furiosa»: no entraste a KURA en más de un mes.
// El ánimo se decide al abrir la app (con la visita anterior) y se mantiene durante esa sesión; después se guarda la visita.
// Para probar (visor), «kura.alaira.animo» en localStorage lo fija: normal | enojada | furiosa.
const K = { visita: 'kura.ultimaVisita', fijo: 'kura.alaira.animo', sesion: 'kura.alaira.animoSesion' };
const DIA = 864e5;
const dias = (a, b) => Math.floor((new Date(b).setHours(0, 0, 0, 0) - new Date(a).setHours(0, 0, 0, 0)) / DIA);

export function animoAlaira(now = Date.now()) {
  try {
    const fijo = localStorage.getItem(K.fijo);
    if (fijo === 'normal' || fijo === 'enojada' || fijo === 'furiosa') return fijo;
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
