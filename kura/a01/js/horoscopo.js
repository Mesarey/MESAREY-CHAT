// Horóscopo de Alaira: lecturas por signo y periodo, áreas y compatibilidad.
// Es el mismo cálculo que horoscopo/generar.py (paquete KURA_Horoscopo_MVP, versión bilingüe): mismas claves,
// mismo SHA-256 y mismos textos (horoscopo/corpus.json → js/horoscopo-corpus.js). Así el teléfono muestra lo mismo
// que publicaría el backend, y cuando exista el feed diario basta con leerlo en lugar de calcular aquí.
// Contenido editorial simbólico: sin efemérides ni carta natal; estrellas y porcentajes no miden ni predicen nada.
import C from './horoscopo-corpus.js';

export const ORDEN_AREAS = ['dinero', 'amor', 'proyectos', 'personal'];
const ELEMENTOS = ['fuego', 'tierra', 'aire', 'agua'];
const MODOS = ['cardinal', 'fijo', 'mutable'];
export const REVISION = C.version;

/* ---------- SHA-256 síncrono (UTF-8) ---------- */
const K = new Uint32Array([0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5, 0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174, 0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da, 0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967, 0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85, 0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070, 0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3, 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2]);
const enc = new TextEncoder();
function sha256(txt) {
  const m = enc.encode(txt), l = m.length, n = ((l + 9 + 63) >> 6) << 6, b = new Uint8Array(n);
  b.set(m); b[l] = 0x80; const dv = new DataView(b.buffer); dv.setUint32(n - 4, l * 8); dv.setUint32(n - 8, Math.floor(l / 0x20000000));
  const H = new Uint32Array([0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19]), W = new Uint32Array(64);
  const r = (x, y) => (x >>> y) | (x << (32 - y));
  for (let o = 0; o < n; o += 64) {
    for (let t = 0; t < 16; t++) W[t] = dv.getUint32(o + t * 4);
    for (let t = 16; t < 64; t++) { const s0 = r(W[t - 15], 7) ^ r(W[t - 15], 18) ^ (W[t - 15] >>> 3), s1 = r(W[t - 2], 17) ^ r(W[t - 2], 19) ^ (W[t - 2] >>> 10); W[t] = (W[t - 16] + s0 + W[t - 7] + s1) | 0; }
    let [a, bb, c, d, e, f, g, h] = H;
    for (let t = 0; t < 64; t++) {
      const t1 = (h + (r(e, 6) ^ r(e, 11) ^ r(e, 25)) + ((e & f) ^ (~e & g)) + K[t] + W[t]) | 0, t2 = ((r(a, 2) ^ r(a, 13) ^ r(a, 22)) + ((a & bb) ^ (a & c) ^ (bb & c))) | 0;
      h = g; g = f; f = e; e = (d + t1) | 0; d = c; c = bb; bb = a; a = (t1 + t2) | 0;
    }
    H[0] += a; H[1] += bb; H[2] += c; H[3] += d; H[4] += e; H[5] += f; H[6] += g; H[7] += h;
  }
  return H;
}
/** Igual que num() de generar.py: los primeros 8 bytes del SHA-256 de 'a|b|c', módulo m. */
const num = (m, ...items) => { const h = sha256(items.join('|')); return Number(((BigInt(h[0]) << 32n) | BigInt(h[1])) % BigInt(m)); };

/* ---------- fechas (calendario local, semana de lunes a domingo) ---------- */
const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const ordinal = (d) => Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000) + 719163;
export function limites(d, p) {
  const x = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  if (p === 'hoy') return [x, x, ordinal(x)];
  if (p === 'semana') { const s = new Date(x); s.setDate(x.getDate() - ((x.getDay() + 6) % 7)); const f = new Date(s); f.setDate(s.getDate() + 6); return [s, f, Math.floor(ordinal(s) / 7)]; }
  return [new Date(x.getFullYear(), x.getMonth(), 1), new Date(x.getFullYear(), x.getMonth() + 1, 0), x.getFullYear() * 12 + x.getMonth() + 1];
}

/* ---------- rotación sin repeticiones (igual que rotacion() de generar.py) ---------- */
const elegir = (n, excl, idx) => { let c = []; for (let x = 0; x < n; x++) if (!excl.has(x)) c.push(x); if (!c.length) c = [...Array(n).keys()]; return c[((idx % c.length) + c.length) % c.length]; };
const masDias = (x, k) => { const y = new Date(x); y.setDate(x.getDate() + k); return y; };
// Todas las secuencias empiezan el lunes 1 de enero de 2024 y se guardan en memoria: así «ayer» siempre es lo que se mostró.
const EPOCA = new Date(2024, 0, 1), SEM = new Map(), DIA = new Map();
const dias = (a, b) => ordinal(b) - ordinal(a);
/** Índice (0..n-1) para mes, semana y día: Hoy ≠ Semana ≠ Mes; el mes no repite al anterior, la semana no repite
 *  las dos anteriores y el día no repite lo de sus últimos días (3 a 6, según el tamaño de la lista). */
export function rotacion(n, d0, salt, solo) {
  let d = new Date(d0.getFullYear(), d0.getMonth(), d0.getDate()); if (d < EPOCA) d = EPOCA;
  const M = (x) => (x.getFullYear() * 12 + x.getMonth() + 1 + salt) % n;
  const kw = n >= 8 ? Math.max(2, n - 3) : 1, kd = Math.max(1, Math.min(6, n - 5)), key = `${n}|${salt}`;
  const excl = (base, h, k) => { const e = new Set(base); for (let q = Math.max(0, h.length - k); q < h.length; q++) e.add(h[q]); return e; };
  if (!SEM.has(key)) { SEM.set(key, []); DIA.set(key, []); }
  const sem = SEM.get(key), dia = DIA.get(key);
  const W = (x) => {
    const k = Math.floor(dias(EPOCA, masDias(x, -((x.getDay() + 6) % 7))) / 7);
    while (sem.length <= k) { const l = masDias(EPOCA, 7 * sem.length); sem.push(elegir(n, excl([M(l), M(masDias(l, 6))], sem, kw), Math.floor(ordinal(l) / 7) + salt)); }
    return sem[k];
  };
  if (solo === 'mes') return { mes: M(d) };
  if (solo === 'semana') return { semana: W(d) };
  const k = dias(EPOCA, d);
  while (dia.length <= k) { const y = masDias(EPOCA, dia.length); dia.push(elegir(n, excl([M(y), W(y)], dia, kd), ordinal(y) + salt)); }
  return { mes: M(d), semana: W(d), hoy: dia[k] };
}

/* ---------- fecha que usa el horóscopo (la real, o la simulada desde el KURA Visor) ---------- */
const SIM = 'kura.fecha.sim';
/** Fecha de hoy para el horóscopo. El KURA Visor puede fijar otra (kura.fecha.sim = AAAA-MM-DD) para probar el paso de los días. */
export function fechaActual() {
  try { const s = localStorage.getItem(SIM); if (/^\d{4}-\d{2}-\d{2}$/.test(s || '')) { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d, 12); } } catch {}
  return new Date();
}
export const fechaSimulada = () => { try { return localStorage.getItem(SIM) || ''; } catch { return ''; } };
/** Etiqueta clara del periodo: «lunes 30 de noviembre de 2026», «30 nov – 6 dic 2026», «noviembre de 2026». */
export function etiquetaPeriodo(p, l = 'es', d = fechaActual()) {
  const loc = l === 'en' ? 'en-US' : 'es-MX', [a, b] = limites(d, p);
  const f = (x, o) => x.toLocaleDateString(loc, o).replace(/\./g, '');
  const may = (t) => t.charAt(0).toUpperCase() + t.slice(1);
  if (p === 'hoy') return may(f(a, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }));
  if (p === 'mes') return may(f(a, { month: 'long', year: 'numeric' }));
  const mismoAnio = a.getFullYear() === b.getFullYear();
  if (l === 'en') return `${f(a, { month: 'short', day: 'numeric', ...(mismoAnio ? {} : { year: 'numeric' }) })} – ${f(b, { month: 'short', day: 'numeric', year: 'numeric' })}`;
  return `${f(a, { day: 'numeric', month: 'short', ...(mismoAnio ? {} : { year: 'numeric' }) })} – ${f(b, { day: 'numeric', month: 'short', year: 'numeric' })}`;
}

/* ---------- signos ---------- */
export const signos = C.signos.map((s, i) => ({ id: s.id, glifo: s.glifo, nombre: s.nombre, elemento: ELEMENTOS[i % 4], modalidad: MODOS[i % 3], opuesto: (i + 6) % 12 }));
export const elementoTxt = (e, l) => C.elementos[e][l];
export const modalidadTxt = (m, l) => C.modalidades[m][l];
export const nota = (l) => C.nota[l];

/** Lectura de un signo (0–11) en un periodo ('hoy' | 'semana' | 'mes') para la fecha d, en 'es' o 'en'. */
const CORTES = [[1, 20, 10], [2, 19, 11], [3, 21, 0], [4, 20, 1], [5, 21, 2], [6, 21, 3], [7, 23, 4], [8, 23, 5], [9, 23, 6], [10, 23, 7], [11, 22, 8], [12, 22, 9]];
/** Signo en el que está el Sol (temporada) en la fecha d. */
export function signoSol(d) { let s = 9; for (const [m, dd, i] of CORTES) if (d.getMonth() + 1 > m || (d.getMonth() + 1 === m && d.getDate() >= dd)) s = i; return s; }
const estrellas = (key, m, nivel, alto = [4, 2], bajo = [2, 2], medio = [2, 4]) => {
  const [base, n] = (nivel === 'alta' || nivel === 'alto') ? alto : (nivel === 'baja' || nivel === 'bajo') ? bajo : medio;
  return base + num(n, key, m);
};
/** El cielo del periodo (igual que cielo() de generar.py): temporada del Sol, Luna y Mercurio retrógrado. */
function cieloDe(d, p, l, key) {
  const [ini, fin] = limites(d, p), a = iso(ini), b = iso(fin), hoy = iso(d), cal = C.calendario, sid = C.signos.map((x) => x.id);
  const nom = (id) => C.signos[sid.indexOf(id)].nombre[l], en = l === 'es' ? 'en' : 'in', out = [];
  const t = C.cielo.temporada[sid[signoSol(d)]][l];
  out.push({ tipo: 'temporada', titulo: t[0], texto: t[1] });
  if (p === 'hoy') {
    let f = null; for (const x of cal.lunas) { if (x.fecha <= hoy) f = x; else break; }
    if (f) { const vs = C.cielo.luna[f.fase], txt = vs[num(vs.length, key, 'luna')][l];
      out.push({ tipo: 'luna', fase: f.fase, fecha: f.fecha, hoy: f.fecha === hoy, titulo: txt[0] + (f.fase === 'nueva' || f.fase === 'llena' ? ` ${en} ${nom(f.signo)}` : ''), texto: txt[1] }); }
  } else {
    for (const f of cal.lunas) if (f.fecha >= a && f.fecha <= b && (f.fase === 'nueva' || f.fase === 'llena')) {
      const vs = C.cielo.luna[f.fase], txt = vs[num(vs.length, key, 'luna', f.fecha)][l];
      out.push({ tipo: 'luna', fase: f.fase, fecha: f.fecha, titulo: `${txt[0]} ${en} ${nom(f.signo)}`, texto: txt[1] });
    }
  }
  for (const r of cal.mercurioRetrogrado) if (r.inicio <= b && r.fin >= a) {
    const txt = C.cielo.mercurio[num(C.cielo.mercurio.length, key, 'mercurio')][l];
    out.push({ tipo: 'mercurio', inicio: r.inicio, fin: r.fin, titulo: txt[0], texto: txt[1] });
  }
  return out;
}

const cache = new Map();
/** Lectura de un signo (0–11) en un periodo ('hoy' | 'semana' | 'mes') para la fecha d, en 'es' o 'en'. */
// Dónde está la persona (por la zona horaria del teléfono): las fechas de México solo salen en México
// y los inicios de estación del hemisferio norte no salen en el sur.
let ZONA = null;
export function zona() {
  if (ZONA) return ZONA;
  let tz = ''; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch { /* sin zona */ }
  const MX = /^America\/(Mexico_City|Monterrey|Merida|Cancun|Chihuahua|Ciudad_Juarez|Ojinaga|Hermosillo|Mazatlan|Bahia_Banderas|Tijuana|Matamoros)$/;
  const SUR = /^(America\/(Argentina\/|Buenos_Aires|Cordoba|Mendoza|Santiago|Montevideo|Asuncion|Sao_Paulo|Punta_Arenas)|Australia\/|Pacific\/Auckland|Africa\/(Johannesburg|Maputo|Windhoek))/;
  const langs = (typeof navigator !== 'undefined' && navigator.languages) || [];
  ZONA = { mx: MX.test(tz) || (!tz && langs.some((x) => /-MX$/i.test(x))), sur: SUR.test(tz) };
  return ZONA;
}
export function lectura(i, p, l = 'es', d = fechaActual()) {
  const [inicio, fin, k] = limites(d, p), s = C.signos[i], key = `alaira:${s.id}:${p}:${iso(inicio)}`;
  const ck = `${key}|${l}|${iso(d)}`; if (cache.has(ck)) return cache.get(ck);
  // Hoy usa los temas del signo; Semana y Mes, sus propios textos según el elemento del signo (nunca coinciden con Hoy)
  const [banco, sal] = p === 'hoy' ? [s.temas, i * 7] : [C[p][ELEMENTOS[i % 4]], i * 5];
  const T = banco[rotacion(banco.length, d, sal, p)[p]], tema = T[l];
  const ventana = C.ventanas[p][l][(k + i) % 3];
  // las estrellas siguen al texto: Energía, Amor y Enfoque según las etiquetas del tema
  const ind = { energia: estrellas(key, 'energia', T.energia), amor: estrellas(key, 'amor', T.amor, undefined, undefined, [1, 5]), enfoque: estrellas(key, 'enfoque', T.enfoque) };
  const areas = {};
  ORDEN_AREAS.forEach((a, j) => {
    const filas = C.areas[a], [resumen, texto, consejo] = filas[rotacion(filas.length, d, i * 3 + j * 5, p)[p]][l];
    areas[a] = { id: `${key}:${a}`, resumen, lectura: [texto, `${ventana} ${s.tonos[l][num(s.tonos[l].length, key, a, 'tono')]}`], consejo, nivel: a === 'amor' ? ind.amor : 1 + num(5, key, a) };
  });
  const elegida = ORDEN_AREAS[(k + i) % 4], t0 = areas[elegida].lectura[0];
  const espC = p === 'hoy' ? C.especiales[`${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`] : null;
  const esp = espC && (espC.region === 'mx' ? zona().mx : espC.region === 'norte' ? !zona().sur : true) ? espC : null;
  const r = { id: key, signo: s.id, periodo: p, inicio: iso(inicio), fin: iso(fin), titulo: tema.t, resumen: tema.r, moraleja: p === 'hoy' ? (tema.m || null) : null,
    lectura: [tema.c, `${C.enlaces[elegida][l]} ${t0[0].toLowerCase()}${t0.slice(1)}`, C.continuacion[p][l]],
    indicadores: ind, consejo: tema.a, pregunta: tema.p, afirmacion: tema.f, areas, cielo: cieloDe(d, p, l, key),
    especial: esp ? { titulo: esp[l][0], texto: esp[l][1] } : null, revision: REVISION };
  cache.set(ck, r); return r;
}

/** Compatibilidad del par (a, b) en el periodo: igual sin importar el orden; barras 0–100 y afinidad = promedio. */
export function pareja(a, b, p = 'hoy', l = 'es', d = fechaActual()) {
  const [inicio] = limites(d, p), [i, j] = a <= b ? [a, b] : [b, a], gap = Math.min(j - i, 12 - j + i);
  const si = C.signos[i].id, sj = C.signos[j].id, f = iso(inicio);
  const key = p === 'hoy' ? `alaira:par:${si}:${sj}:${f}` : `alaira:par:${si}:${sj}:${p}:${f}`;
  const [bc, be, bv] = C.base[gap];
  const ind = { comunicacion: bc + num(11, key, 'comunicacion') - 5, emocion: be + num(11, key, 'emocion') - 5, valores: bv + num(11, key, 'valores') - 5 };
  // reflexiones: primero las de su par de elementos (Fuego + Agua…), luego las generales
  const pool = [...C.parElementos[[ELEMENTOS[i % 4], ELEMENTOS[j % 4]].sort().join('-')], ...C.pareja];
  const [resumen, texto, consejo] = pool[rotacion(pool.length, d, i * 7 + j * 3 + 1, p)[p]][l];
  return { id: key, periodo: p, fecha: f, signos: [si, sj], mismoSigno: i === j, opuestos: gap === 6, separacion: gap,
    elementos: [ELEMENTOS[i % 4], ELEMENTOS[j % 4]], modalidades: [MODOS[i % 3], MODOS[j % 3]],
    afinidad: Math.round((ind.comunicacion + ind.emocion + ind.valores) / 3), indicadores: ind, resumen, lectura: texto, consejo,
    explicacion: C.separacion[gap][l], revision: REVISION };
}
