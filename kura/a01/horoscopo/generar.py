"""Horóscopo de Alaira · generador del feed (versión bilingüe del paquete KURA_Horoscopo_MVP).

    python generar.py --fecha YYYY-MM-DD --dias 14 --idioma es --salida feed.es.json
    python generar.py --idioma en --salida feed.en.json
    python generar.py --exportar-js ../js/horoscopo-corpus.js   # actualiza el corpus que usa la app

Mismo contrato que el MVP (signos, lecturas por signo/periodo con áreas, compatibilidad por par), con los textos
en corpus.json. La app genera exactamente lo mismo en el teléfono (js/horoscopo.js) mientras no haya backend;
cuando exista, este script corre tras la medianoche y la app puede leer el feed publicado.
Contenido editorial simbólico: sin efemérides ni carta natal; estrellas y porcentajes no miden ni predicen nada.
"""
import argparse, json, hashlib
from pathlib import Path
from datetime import date, timedelta
from calendar import monthrange

ROOT = Path(__file__).resolve().parent
ZONE = 'America/Mexico_City'
C = json.loads((ROOT / 'corpus.json').read_text(encoding='utf8'))
VERSION = C['version']
ELEMENTS = ['fuego', 'tierra', 'aire', 'agua']
MODES = ['cardinal', 'fijo', 'mutable']
PERIODS = ['hoy', 'semana', 'mes']
ORDER = ['dinero', 'amor', 'proyectos', 'personal']


def num(*items):
    return int.from_bytes(hashlib.sha256('|'.join(map(str, items)).encode()).digest()[:8], 'big')


def bounds(d, p):
    if p == 'hoy': return d, d, d.toordinal()
    if p == 'semana':
        s = d - timedelta(days=d.weekday())
        return s, s + timedelta(days=6), s.toordinal() // 7
    if p == 'mes': return d.replace(day=1), d.replace(day=monthrange(d.year, d.month)[1]), d.year * 12 + d.month
    raise ValueError('periodo')


def elegir(n, excl, idx):
    c = [x for x in range(n) if x not in excl] or list(range(n))
    return c[idx % len(c)]


EPOCA = date(2024, 1, 1)          # lunes: todas las secuencias empiezan aquí, así «ayer» es siempre lo que se mostró
_SEM, _DIA = {}, {}


def rotacion(n, d, salt, solo=None):
    """Índice (0..n-1) para el mes, la semana y el día de la fecha d, sin azar:
    - Hoy, Semana y Mes siempre son distintos entre sí;
    - el mes no repite al anterior y la semana no repite las dos anteriores;
    - el día no repite lo que salió en sus últimos días (3 a 6, según el tamaño de la lista).
    Las secuencias se calculan una vez desde EPOCA y se guardan en memoria.
    Con `solo` se calcula únicamente ese periodo (los bancos de Semana y Mes son pequeños y no tienen secuencia diaria)."""
    def M(x): return (x.year * 12 + x.month + salt) % n
    kw, kd = (max(2, n - 3) if n >= 8 else 1), max(1, min(6, n - 5))  # la semana no repite hasta recorrer casi toda su lista
    d = max(d, EPOCA)
    sem = _SEM.setdefault((n, salt), [])
    def W(x):
        k = ((x - timedelta(days=x.weekday())) - EPOCA).days // 7
        while len(sem) <= k:
            l = EPOCA + timedelta(days=7 * len(sem))
            sem.append(elegir(n, {M(l), M(l + timedelta(days=6))} | set(sem[-kw:]), l.toordinal() // 7 + salt))
        return sem[k]
    if solo == 'mes': return {'mes': M(d)}
    if solo == 'semana': return {'semana': W(d)}
    dia = _DIA.setdefault((n, salt), [])
    k = (d - EPOCA).days
    while len(dia) <= k:
        y = EPOCA + timedelta(days=len(dia))
        dia.append(elegir(n, {M(y), W(y)} | set(dia[-kd:]), y.toordinal() + salt))
    return {'mes': M(d), 'semana': W(d), 'hoy': dia[k]}


CORTES = [(1, 20, 10), (2, 19, 11), (3, 21, 0), (4, 20, 1), (5, 21, 2), (6, 21, 3), (7, 23, 4), (8, 23, 5), (9, 23, 6), (10, 23, 7), (11, 22, 8), (12, 22, 9)]


def signo_sol(d):
    """Signo en el que está el Sol (temporada) para la fecha d: fechas de entrada habituales."""
    s = 9                                   # Capricornio hasta el 19 de enero
    for m, dia, i in CORTES:
        if (d.month, d.day) >= (m, dia): s = i
    return s


def estrellas(key, m, nivel, alto=(4, 2), bajo=(2, 2), medio=(2, 4)):
    base, n = {'alta': alto, 'alto': alto, 'baja': bajo, 'bajo': bajo}.get(nivel, medio)
    return base + num(key, m) % n


def cielo(d, p, lang, key):
    """El cielo del periodo: temporada del Sol, fase de la Luna (o lunas nueva/llena del periodo) y Mercurio retrógrado."""
    start, end, _ = bounds(d, p)
    cal, nom = C['calendario'], lambda i: C['signos'][i]['nombre'][lang]
    sid = [x['id'] for x in C['signos']]
    out = []
    t = C['cielo']['temporada'][sid[signo_sol(d)]][lang]
    out.append({'tipo': 'temporada', 'titulo': t[0], 'texto': t[1]})
    if p == 'hoy':
        previas = [x for x in cal['lunas'] if x['fecha'] <= str(d)]
        if previas:
            f = previas[-1]
            txt = C['cielo']['luna'][f['fase']][num(key, 'luna') % len(C['cielo']['luna'][f['fase']])][lang]
            tit = txt[0] + (f" {'en' if lang == 'es' else 'in'} {nom(sid.index(f['signo']))}" if f['fase'] in ('nueva', 'llena') else '')
            out.append({'tipo': 'luna', 'fase': f['fase'], 'fecha': f['fecha'], 'hoy': f['fecha'] == str(d), 'titulo': tit, 'texto': txt[1]})
    else:
        for f in cal['lunas']:
            if str(start) <= f['fecha'] <= str(end) and f['fase'] in ('nueva', 'llena'):
                txt = C['cielo']['luna'][f['fase']][num(key, 'luna', f['fecha']) % len(C['cielo']['luna'][f['fase']])][lang]
                out.append({'tipo': 'luna', 'fase': f['fase'], 'fecha': f['fecha'], 'titulo': f"{txt[0]} {'en' if lang == 'es' else 'in'} {nom(sid.index(f['signo']))}", 'texto': txt[1]})
    for r in cal['mercurioRetrogrado']:
        if r['inicio'] <= str(end) and r['fin'] >= str(start):
            txt = C['cielo']['mercurio'][num(key, 'mercurio') % len(C['cielo']['mercurio'])][lang]
            out.append({'tipo': 'mercurio', 'inicio': r['inicio'], 'fin': r['fin'], 'titulo': txt[0], 'texto': txt[1]})
    return out


def reading(d, p, i, lang):
    start, end, k = bounds(d, p)
    s = C['signos'][i]
    key = f"alaira:{s['id']}:{p}:{start}"
    # Hoy usa los temas del signo; Semana y Mes, sus propios textos según el elemento del signo (nunca coinciden con Hoy)
    if p == 'hoy': banco, sal = s['temas'], i * 7
    else: banco, sal = C[p][ELEMENTS[i % 4]], i * 5
    T = banco[rotacion(len(banco), d, sal, p)[p]]
    tema = T[lang]
    window = C['ventanas'][p][lang][(k + i) % 3]
    # las estrellas siguen al texto: Energía, Amor y Enfoque según las etiquetas del tema
    metrics = {'energia': estrellas(key, 'energia', T.get('energia')),
               'amor': estrellas(key, 'amor', T.get('amor'), medio=(1, 5)),
               'enfoque': estrellas(key, 'enfoque', T.get('enfoque'))}
    areas = {}
    for j, a in enumerate(ORDER):
        rows = C['areas'][a]
        resumen, lectura, consejo = rows[rotacion(len(rows), d, i * 3 + j * 5, p)[p]][lang]
        areas[a] = {'id': f'{key}:{a}', 'resumen': resumen, 'lectura': [lectura, f"{window} {s['tonos'][lang][num(key, a, 'tono') % len(s['tonos'][lang])]}"], 'consejo': consejo,
                    'nivel': metrics['amor'] if a == 'amor' else 1 + num(key, a) % 5}
    elegida = ORDER[(k + i) % 4]
    puente = areas[elegida]['lectura'][0]
    puente = f"{C['enlaces'][elegida][lang]} {puente[0].lower()}{puente[1:]}"
    esp = C['especiales'].get(f'{d.month:02d}-{d.day:02d}') if p == 'hoy' else None
    return {'id': key, 'signo': s['id'], 'periodo': p, 'inicio': str(start), 'fin': str(end),
            'titulo': tema['t'], 'resumen': tema['r'], 'lectura': [tema['c'], puente, C['continuacion'][p][lang]],
            'indicadores': metrics, 'consejo': tema['a'], 'pregunta': tema['p'], 'afirmacion': tema['f'],
            'areas': areas, 'cielo': cielo(d, p, lang, key),
            'especial': {'titulo': esp[lang][0], 'texto': esp[lang][1]} if esp else None, 'revision': VERSION}


def pair(d, p, a, b, lang):
    start = bounds(d, p)[0]
    i, j = sorted((a, b))
    gap = min(j - i, 12 - j + i)
    si, sj = C['signos'][i]['id'], C['signos'][j]['id']
    key = f'alaira:par:{si}:{sj}:{start}' if p == 'hoy' else f'alaira:par:{si}:{sj}:{p}:{start}'
    bars = {m: v + num(key, m) % 11 - 5 for m, v in zip(('comunicacion', 'emocion', 'valores'), C['base'][gap])}
    # reflexiones: primero las de su par de elementos (Fuego + Agua…), luego las generales
    pool = C['parElementos']['-'.join(sorted((ELEMENTS[i % 4], ELEMENTS[j % 4])))] + C['pareja']
    resumen, lectura, consejo = pool[rotacion(len(pool), d, i * 7 + j * 3 + 1, p)[p]][lang]
    return {'id': key, 'periodo': p, 'fecha': str(start), 'signos': [si, sj], 'mismoSigno': i == j, 'opuestos': gap == 6,
            'separacion': gap, 'elementos': [ELEMENTS[i % 4], ELEMENTS[j % 4]], 'modalidades': [MODES[i % 3], MODES[j % 3]],
            'afinidad': round(sum(bars.values()) / 3), 'indicadores': bars, 'resumen': resumen, 'lectura': lectura,
            'consejo': consejo, 'explicacion': C['separacion'][gap][lang], 'revision': VERSION}


def feed(start, days, lang):
    lecturas, combos = {}, {}
    for t in range(days):
        day = start + timedelta(days=t)
        for i in range(12):
            for p in PERIODS:
                r = reading(day, p, i, lang); lecturas[r['id']] = r
                for j in range(i, 12):
                    c = pair(day, p, i, j, lang); combos[c['id']] = c
    return {'version': VERSION, 'zona': ZONE, 'idioma': 'es-MX' if lang == 'es' else 'en', 'metodo': 'editorial_simbolico',
            'nota': C['nota'][lang],
            'signos': [{'id': s['id'], 'nombre': s['nombre'][lang], 'glifo': s['glifo'], 'elemento': ELEMENTS[i % 4],
                        'modalidad': MODES[i % 3], 'opuesto': C['signos'][(i + 6) % 12]['id']} for i, s in enumerate(C['signos'])],
            'lecturas': list(lecturas.values()), 'compatibilidad': list(combos.values())}


if __name__ == '__main__':
    from datetime import datetime
    from zoneinfo import ZoneInfo
    ap = argparse.ArgumentParser()
    ap.add_argument('--fecha', type=date.fromisoformat, default=datetime.now(ZoneInfo(ZONE)).date())
    ap.add_argument('--dias', type=int, default=14)
    ap.add_argument('--idioma', choices=['es', 'en'], default='es')
    ap.add_argument('--salida', type=Path, default=Path('feed.json'))
    ap.add_argument('--exportar-js', type=Path, help='escribe el corpus como módulo JS para la app')
    args = ap.parse_args()
    if args.exportar_js:
        args.exportar_js.write_text('// Generado por horoscopo/generar.py --exportar-js desde horoscopo/corpus.json: no editar a mano.\n'
                                    'export default ' + json.dumps(C, ensure_ascii=False, separators=(',', ':')) + ';\n', encoding='utf8')
        raise SystemExit
    if not 1 <= args.dias <= 90: ap.error('dias debe estar entre 1 y 90')
    tmp = args.salida.with_name(args.salida.name + '.tmp')
    tmp.write_text(json.dumps(feed(args.fecha, args.dias, args.idioma), ensure_ascii=False, indent=2), encoding='utf8')
    tmp.replace(args.salida)
