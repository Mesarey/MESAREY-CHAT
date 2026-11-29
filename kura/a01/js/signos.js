// Signo zodiacal por fecha de nacimiento (tropical) y su glifo de línea fina (viewBox 24, trazo redondo).
// Límites: el primer día de cada signo (mes, día).
const SIGNOS = [
  ['capricornio', 'Capricornio', 'Capricorn', [12, 22]], ['acuario', 'Acuario', 'Aquarius', [1, 20]], ['piscis', 'Piscis', 'Pisces', [2, 19]],
  ['aries', 'Aries', 'Aries', [3, 21]], ['tauro', 'Tauro', 'Taurus', [4, 20]], ['geminis', 'Géminis', 'Gemini', [5, 21]],
  ['cancer', 'Cáncer', 'Cancer', [6, 21]], ['leo', 'Leo', 'Leo', [7, 23]], ['virgo', 'Virgo', 'Virgo', [8, 23]],
  ['libra', 'Libra', 'Libra', [9, 23]], ['escorpio', 'Escorpio', 'Scorpio', [10, 23]], ['sagitario', 'Sagitario', 'Sagittarius', [11, 22]],
];
export const GLIFOS = {
  aries: '<path d="M12 20.5V10.5C12 6.6 10 4.2 7.3 4.2 5.1 4.2 3.6 5.8 3.6 7.8c0 1.6 1 2.8 2.4 2.8M12 10.5c0-3.9 2-6.3 4.7-6.3 2.2 0 3.7 1.6 3.7 3.6 0 1.6-1 2.8-2.4 2.8"/>',
  tauro: '<path d="M3.5 4c1 3.6 4.3 5.6 8.5 5.6s7.5-2 8.5-5.6"/><circle cx="12" cy="15" r="5.2"/>',
  geminis: '<path d="M4.5 4.5c5 1.4 10 1.4 15 0M4.5 19.5c5-1.4 10-1.4 15 0M9 5.7v12.6M15 5.7v12.6"/>',
  cancer: '<path d="M20.5 9c-1.8-3-5-4.6-8.6-4.6-2.6 0-4.8.8-6.6 2.2M3.5 15c1.8 3 5 4.6 8.6 4.6 2.6 0 4.8-.8 6.6-2.2"/><circle cx="6.6" cy="9.6" r="2.6"/><circle cx="17.4" cy="14.4" r="2.6"/>',
  leo: '<circle cx="7" cy="15.5" r="3"/><path d="M10 15.5c0-3.2-2.2-5.2-2.2-8.3a4.2 4.2 0 0 1 8.4 0c0 3.3-2.7 6-2.7 9.6 0 1.8 1.1 2.9 2.6 2.9 1.3 0 2.2-.8 2.5-2"/>',
  virgo: '<path d="M3.5 6.2c1.5 0 2.5 1 2.5 2.6v9.7M6 8.8c0-1.5 1-2.6 2.3-2.6s2.2 1.1 2.2 2.6v9.7M10.5 8.8c0-1.5 1-2.6 2.3-2.6S15 7.3 15 8.8v6.6c0 2 1 3.6 3.2 4.6M15 13.2c.8-2.6 4.6-2.8 4.6.4 0 3-3 5.7-6.6 7"/>',
  libra: '<path d="M3.5 19.5h17M3.5 15.6h5.2a4.3 4.3 0 1 1 6.6 0h5.2"/>',
  escorpio: '<path d="M3.5 6.2c1.5 0 2.5 1 2.5 2.6v9.7M6 8.8c0-1.5 1-2.6 2.3-2.6s2.2 1.1 2.2 2.6v9.7M10.5 8.8c0-1.5 1-2.6 2.3-2.6S15 7.3 15 8.8v8.4c0 1.4.9 2.3 2.3 2.3h3.2M18.3 17.3l2.2 2.2-2.2 2.2"/>',
  sagitario: '<path d="M4.5 19.5 19.5 4.5M11.8 4.5h7.7v7.7M7.2 11.8l5 5"/>',
  capricornio: '<path d="M3.5 5.2c1.6 0 2.8 1.2 2.8 3v4.3M6.3 8.2c0-1.8 1.3-3 2.9-3s2.8 1.2 2.8 3v8.6c0 1.9-1.2 3.4-3 3.7"/><path d="M12 15.6a3.6 3.6 0 1 0 3.6-3.6c-2 0-3.6 1.6-3.6 3.6v1.2"/>',
  acuario: '<path d="M3.5 10.2 6.6 7.5l3 2.7 3-2.7 3 2.7 3-2.7 2 1.8M3.5 16.6l3.1-2.7 3 2.7 3-2.7 3 2.7 3-2.7 2 1.8"/>',
  piscis: '<path d="M6.2 4c2.9 2.2 4.4 5 4.4 8s-1.5 5.8-4.4 8M17.8 4c-2.9 2.2-4.4 5-4.4 8s1.5 5.8 4.4 8M5.5 12h13"/>',
  generico: '<circle cx="12" cy="12" r="8.5"/><path d="M12 3.5v17M3.5 12h17M6 6l12 12M18 6 6 18"/><circle cx="12" cy="12" r="3.2"/>',
};
// iso «AAAA-MM-DD» → { id, es, en } o null
export function signoDe(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || ''); if (!m) return null;
  const mes = +m[2], dia = +m[3]; if (!mes || !dia) return null;
  let s = SIGNOS[0]; // capricornio (del 22 dic al 19 ene)
  for (const x of SIGNOS.slice(1)) { const [mm, dd] = x[3]; if (mes > mm || (mes === mm && dia >= dd)) s = x; }
  if (mes === 12 && dia >= 22) s = SIGNOS[0];
  return { id: s[0], es: s[1], en: s[2] };
}
