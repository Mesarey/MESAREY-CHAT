"""Auditoría del horóscopo: comprueba que el contenido no se repita durante un año.

    python3 auditar.py --desde 2026-12-01 --dias 365

Revisa, para los 12 signos y las 78 parejas:
- que Hoy, Semana y Mes nunca digan lo mismo el mismo día (lectura, áreas y compatibilidad);
- que ningún día repita al anterior, ninguna semana a la anterior y ningún mes al anterior;
- cada cuántos días vuelve a salir el mismo tema o la misma frase de un área;
- cuántas lecturas diarias distintas recibe cada signo en el periodo.
Sale con código 1 si encuentra repeticiones."""
import argparse
from datetime import date, timedelta
import json, re, collections
from pathlib import Path
from generar import reading, pair, ORDER

# ---------- 1. validación del corpus (estructura, idiomas, reglas de voz) ----------
C = json.loads((Path(__file__).resolve().parent / 'corpus.json').read_text(encoding='utf8'))
TIEMPO = re.compile(r'\b(hoy|mañana|esta semana|este mes|esta noche|today|tomorrow|tonight|this week|this month)\b', re.I)
RAROS = re.compile(r'\b(vibraci[oó]n|manifestar|energ[ií]a c[oó]smica|portal|chakra|karma|universo te|destino)\b', re.I)
errores = []
def revisa(donde, obj, campos, etiquetas=True, permite=None):
    for l in ('es', 'en'):
        if l not in obj: errores.append(f'{donde}: falta {l}'); continue
        for c in campos:
            v = obj[l][c] if isinstance(obj[l], dict) else obj[l][c]
            if not str(v).strip(): errores.append(f'{donde}.{l}.{c}: vacío')
            if TIEMPO.search(permite.sub('', str(v)) if permite else str(v)): errores.append(f'{donde}.{l}.{c}: fecha fija «{v}»')
            if RAROS.search(str(v)): errores.append(f'{donde}.{l}.{c}: palabra rebuscada «{v}»')
    if etiquetas:
        if obj.get('energia', 'media') not in ('alta', 'media', 'baja'): errores.append(f'{donde}: energia inválida')
K = ['t', 'r', 'c', 'a', 'p', 'f']
for s in C['signos']:
    for n, t in enumerate(s['temas']): revisa(f"{s['id']}.tema{n}", t, K)
for b in ('semana', 'mes'):
    for el, rows in C[b].items():
        for n, t in enumerate(rows): revisa(f'{b}.{el}{n}', t, K, permite=re.compile(r'\b(esta semana|this week)\b' if b == 'semana' else r'\b(este mes|this month)\b', re.I))
for a, rows in C['areas'].items():
    for n, r in enumerate(rows): revisa(f'{a}{n}', r, [0, 1, 2], False)
for k, rows in C['parElementos'].items():
    for n, r in enumerate(rows): revisa(f'par.{k}{n}', r, [0, 1, 2], False)
# moraleja (m) de cada tema del día: una frase que explica en lenguaje directo qué enseña la metáfora
morales, n_m = [], 0
for s in C['signos']:
    for n, t in enumerate(s['temas']):
        tiene = [l for l in ('es', 'en') if t[l].get('m', '').strip()]
        if not tiene: continue
        n_m += 1
        if len(tiene) < 2: errores.append(f"{s['id']}.tema{n}: moraleja sin {'en' if 'es' in tiene else 'es'}")
        for l in tiene:
            v = t[l]['m']; w = len(v.split())
            if not 8 <= w <= 22: errores.append(f"{s['id']}.tema{n}.{l}.m: {w} palabras (8–22)")
            if TIEMPO.search(v) or RAROS.search(v): errores.append(f"{s['id']}.tema{n}.{l}.m: fecha o palabra prohibida «{v}»")
            if v.strip().lower() in (t[l]['r'].strip().lower(), t[l]['a'].strip().lower(), t[l]['f'].strip().lower()): errores.append(f"{s['id']}.tema{n}.{l}.m: copia otro campo")
        morales.append(t['es'].get('m', ''))
dm = {x for x in morales if x and morales.count(x) > 1}
if dm: errores.append(f'moralejas repetidas: {sorted(dm)[:5]}')
print(f"moralejas: {n_m} de {sum(len(s['temas']) for s in C['signos'])} temas")
resumenes = [t['es']['r'] for s in C['signos'] for t in s['temas']] + [t['es']['r'] for b in ('semana', 'mes') for v in C[b].values() for t in v] + [r['es'][0] for v in C['areas'].values() for r in v]
dup = {x for x in resumenes if resumenes.count(x) > 1}
if dup: errores.append(f'resúmenes repetidos: {sorted(dup)[:5]}')
# ---------- 1b. contenido escrito con plantilla (relleno que se nota) ----------
def frases(x): return [f.strip() for f in re.split(r'(?<=[.!?])\s+', x) if len(f.split()) >= 4]
def ngramas(x, n=5):
    w = re.findall(r'\w+', x.lower()); return {' '.join(w[i:i + n]) for i in range(len(w) - n + 1)}
bloques = {}
for s in C['signos']: bloques[f"temas.{s['id']}"] = [' '.join(t['es'][c] for c in 'rca') for t in s['temas']]
bloques['temas.todos'] = [' '.join(t['es'][c] for c in 'rca') for s in C['signos'] for t in s['temas']]
for b in ('semana', 'mes'):
    bloques[b] = [' '.join(t['es'][c] for c in 'rca') for v in C[b].values() for t in v]
for a, rows in C['areas'].items(): bloques[f'areas.{a}'] = [' '.join(r['es']) for r in rows]
bloques['parElementos'] = [' '.join(r['es']) for v in C['parElementos'].values() for r in v]
for nombre, textos in bloques.items():
    cuenta = collections.Counter(f for x in textos for f in set(frases(x)))
    rep = [f for f, k in cuenta.items() if k > 2]
    if rep: errores.append(f'{nombre}: frase repetida en {cuenta[rep[0]]} textos (plantilla) «{rep[0]}»')
    ng = collections.Counter(g for x in textos for g in ngramas(x))
    lim = max(3, len(textos) // 8)
    plant = [g for g, k in ng.items() if k > lim]
    if plant: errores.append(f'{nombre}: «{plant[0]}…» aparece en {ng[plant[0]]} de {len(textos)} textos (plantilla)')
titulos = collections.Counter(t['es']['t'] for s in C['signos'] for t in s['temas'])
dup_t = [x for x, k in titulos.items() if k > 2]
if dup_t: errores.append(f'títulos de tema repetidos en varios signos: {dup_t[:4]}')
for a, rows in C['areas'].items():
    cons = collections.Counter(r['es'][2] for r in rows)
    if cons.most_common(1)[0][1] > 1: errores.append(f'areas.{a}: consejo repetido «{cons.most_common(1)[0][0]}»')
minimos = {'temas por signo': min(len(s['temas']) for s in C['signos']), 'semana por elemento': min(len(v) for v in C['semana'].values()), 'mes por elemento': min(len(v) for v in C['mes'].values()), 'lecturas por área': min(len(v) for v in C['areas'].values())}
for k, v, m in [('temas por signo', minimos['temas por signo'], 8), ('semana por elemento', minimos['semana por elemento'], 4), ('mes por elemento', minimos['mes por elemento'], 3), ('lecturas por área', minimos['lecturas por área'], 8)]:
    if v < m: errores.append(f'{k}: {v} (mínimo {m})')
# Público internacional y LATAM: nada de fechas ni palabras que solo se entienden en un país.
REGION = re.compile(r"\b(m[eé]xic\w*|mexican\w*|cdmx|grito|guadalupe|puebla|candelaria|d[ií]a de muertos|day of the dead|tamal\w*|tortilla\w*|comal|tianguis|mandados?|platic\w*|platiqu\w*|pl[aá]ticas?|chamarras?|banquetas?|cobijas?|cami[oó]n|refri|quincenas?|colonia|renta\w*|refrescos?|ahorita|chido|padr[ií]simo|g[üu]ey|chamba|lana|cuate|checa\w*|jala\w*|pesos? mexicanos?|thanksgiving|super bowl|fourth of july)\b", re.I)
REGION_EN = re.compile(r"\b(mexic\w*|grito|guadalupe|puebla|day of the dead|candlemas|tamal\w*|tortilla\w*|thanksgiving|super bowl|fourth of july|independence day)\b", re.I)
def regional(o, donde, rx=REGION):
    if isinstance(o, dict):
        for k, v in o.items():
            if k != 'calendario': regional(v, f'{donde}.{k}' if donde else k, REGION_EN if k == 'en' else rx)
    elif isinstance(o, list):
        for i, v in enumerate(o): regional(v, f'{donde}.{i}', rx)
    elif isinstance(o, str) and rx.search(o): errores.append(f'{donde}: regional «{rx.search(o).group(0)}» en «{o[:80]}»')
regional({k: v for k, v in C.items() if k not in ('calendario', 'version', 'nota')}, '')
for k, v in C['especiales'].items():
    if v.get('region') not in (None, 'norte'): errores.append(f'especiales.{k}: región «{v.get("region")}» (solo fechas internacionales; «norte» para estaciones)')

# ---------- 1b. estilo «horóscopo de verdad» (python3 auditar.py --estilo): nada de escenas con objetos ----------
import sys
if '--estilo' in sys.argv:
    ARRANQUE = re.compile(r'^\s*(antes de|al |si |cuando |mientras |después de|durante |en el |en la |en un |en una )', re.I)
    ESCENA = re.compile(r"\b(casilleros?|roscas?|envases?|focos?|bombillas?|l[aá]mparas?|manteles?|canchas?|hielo|sombrillas?|granel|traslados?|veh[ií]culos?|cajas?|circo|formatos?|registros?|muestras?|etiquetas?|recibos?|tickets?|boletos?|rifas?|manojos?|pescado|hierbas?|repuestos?|macetas?|ollas?|recipientes?|congelador|estantes?|bordado|telas?|l[aá]piz|fachadas?|mapas?|callej[oó]n|piezas?|soportes?|porciones?|paquetes?|cupones?|vales?|carteras?|mochilas?|monedas? sueltas|cambio exacto|tornillos?|cables?|cargadores?|llaves?|cajones?|tapas?|frascos?|servilletas?|cubiertos?|platos?|vasos?|jarras?|sillas?|mesas? (?:de|del)|asientos?|bocinas?|aud[ií]fonos?|pantallas? de|tarjetas? de|facturas?|comprobantes?|totales?|precios? por|costo por|por pieza|por hoja|n[uú]mero de circo|ensayo|muestrario|pintura|madera|cuadra|acera|barrio|parque|mercado|tienda|caja registradora)\b", re.I)
    TEMA = {'dinero': r'dinero|ingreso|ahorr|gast|deuda|pag|presupuesto|finanz|cobr|sueldo|negocio|inver|econom|abundancia|prosperidad|compra|cuenta|recurso',
            'amor': r'amor|pareja|relaci|v[ií]nculo|cari[ñn]o|coraz[oó]n|solter|amist|familia|alguien|persona|cita|conquista|romance|ternura|afecto',
            'proyectos': r'proyecto|meta|trabajo|idea|plan|avance|logr|carrera|estudi|objetivo|equipo|propuesta|reto|oportunidad|esfuerzo|ambici',
            'personal': r'descans|cuerpo|mente|emoci|calma|energ[ií]a|autoestima|bienestar|ti mism|cuid|paz|[aá]nimo|intuici|sue[ñn]o|l[ií]mite|tranquil'}
    def estilo(donde, txt, arranque=True):
        if ESCENA.search(txt): errores.append(f'{donde}: escena u objeto concreto «{ESCENA.search(txt).group(0)}» en «{txt[:90]}»')
        if arranque and ARRANQUE.search(txt): errores.append(f'{donde}: empieza como escena hipotética («{ARRANQUE.search(txt).group(0).strip()}…») «{txt[:70]}»')
    for s in C['signos']:
        for n, t in enumerate(s['temas']):
            for c in 'trcapf': estilo(f"{s['id']}.tema{n}.{c}", t['es'][c], c in 'rc')
        for n, x in enumerate(s['tonos']['es']):
            estilo(f"{s['id']}.tono{n}", x, False)
            if len(x.split()) > 10: errores.append(f"{s['id']}.tono{n}: {len(x.split())} palabras (máximo 10)")
    for per in ('semana', 'mes'):
        for el, filas in C[per].items():
            for n, t in enumerate(filas):
                for c in 'trcapf': estilo(f'{per}.{el}{n}.{c}', t['es'][c], c in 'rc')
    for a, filas in C['areas'].items():
        for n, f in enumerate(filas):
            for j, x in enumerate(f['es']): estilo(f'areas.{a}{n}.{j}', x, j < 2)
            if not re.search(TEMA[a], f['es'][0] + ' ' + f['es'][1], re.I): errores.append(f'areas.{a}{n}: no habla de {a} «{f["es"][0]}»')
    for par, filas in C['parElementos'].items():
        for n, f in enumerate(filas):
            for j, x in enumerate(f['es']): estilo(f'parElementos.{par}{n}.{j}', x, j < 2)
    for n, f in enumerate(C['pareja']):
        for j, x in enumerate(f['es']): estilo(f'pareja{n}.{j}', x, j < 2)
    for fase, filas in C['cielo']['luna'].items():
        for n, f in enumerate(filas): estilo(f'cielo.luna.{fase}{n}', f['es'][1])
    for n, f in enumerate(C['cielo']['mercurio']): estilo(f'cielo.mercurio{n}', f['es'][1])
    # --- plantillas armadas por código (rechazo de la entrega v3 de Codex) ---
    MASC = r'(optimismo|cuidado|entusiasmo|impulso|instinto|ingenio|orden|criterio|carisma|magnetismo|equilibrio|sentido|deseo|brillo|valor|talento|humor|afecto|liderazgo|detalle|ritmo|esfuerzo|empuje|coraje|tacto|aplomo|ánimo|enfoque|carácter)'
    PRONOSTICO = re.compile(r'se acerca|lleg[aóu]|se abre|se abren|buen momento|no es momento|estrellas|astros|sorpresa|noticia|suerte|racha|viene[n]? |trae[n]? |se presenta|aparece|se mueve', re.I)
    def frases_de(x): return [f for f in re.split(r'(?<=[.!?])\s+', x) if f]
    def calidad(donde, txt):
        m = re.search(r'\b(la|una) ' + MASC + r'\b', txt, re.I)
        if m: errores.append(f'{donde}: concordancia «{m.group(0)}»')
        m = re.search(r'\b(\w{3,}) \1\b', txt, re.I)
        if m: errores.append(f'{donde}: palabra repetida «{m.group(0)}»')
        for f in frases_de(txt):
            if len(f.split()) > 28: errores.append(f'{donde}: frase de {len(f.split())} palabras (máximo 28) «{f[:60]}…»')
    todos, tit_fin, con_pron, n_pron = [], collections.Counter(), 0, 0
    def bloque_tema(donde, t):
        global con_pron, n_pron
        e = t['es']
        for c in 'trcapf': calidad(f'{donde}.{c}', e[c])
        if e['c'][:35].lower() == e['r'][:35].lower(): errores.append(f'{donde}: el cuerpo repite el resumen')
        if e['a'].rstrip('.').lower() in e['c'].lower(): errores.append(f'{donde}: el consejo está copiado del cuerpo')
        tit_fin[' '.join(e['t'].lower().split()[-2:])] += 1
        todos.append(e['r'] + ' ' + e['c'])
    for s in C['signos']:
        for n, t in enumerate(s['temas']):
            bloque_tema(f"{s['id']}.tema{n}", t); n_pron += 1; con_pron += bool(PRONOSTICO.search(t['es']['r'] + ' ' + t['es']['c']))
    for per in ('semana', 'mes'):
        for el, filas in C[per].items():
            for n, t in enumerate(filas): bloque_tema(f'{per}.{el}{n}', t)
    for a, filas in C['areas'].items():
        for n, f in enumerate(filas):
            r, l, k = f['es']; calidad(f'areas.{a}{n}', ' '.join(f['es']))
            if l[:35].lower() == r[:35].lower(): errores.append(f'areas.{a}{n}: la lectura repite el resumen')
            if k.rstrip('.').lower() in l.lower(): errores.append(f'areas.{a}{n}: el consejo está copiado de la lectura')
            todos.append(l); n_pron += 1; con_pron += bool(PRONOSTICO.search(r + ' ' + l))
    for par, filas in C['parElementos'].items():
        for n, f in enumerate(filas): calidad(f'parElementos.{par}{n}', ' '.join(f['es'])); todos.append(f['es'][1])
    rep = [(k, v) for k, v in tit_fin.items() if v > 12]
    if rep: errores.append(f'títulos con la misma terminación (plantilla): {sorted(rep, key=lambda x: -x[1])[:5]}')
    ng = collections.Counter()
    for x in todos:
        w = re.findall(r'\w+', x.lower()); ng.update({' '.join(w[i:i + 6]) for i in range(len(w) - 5)})
    mule = [(k, v) for k, v in ng.most_common(40) if v > 6]
    for k, v in mule[:10]: errores.append(f'muletilla de plantilla en {v} textos: «{k}…»')
    if n_pron and con_pron / n_pron < .4: errores.append(f'pronósticos de horóscopo en solo {con_pron} de {n_pron} temas y áreas (mínimo 40 %): usa «se acerca», «llega», «buen momento», «no es momento», «las estrellas»…')
    (Path(__file__).resolve().parent / 'auditoria_estilo.txt').write_text('\n'.join(errores) + '\n', encoding='utf8')  # lista completa
    print(f'estilo: {len(errores)} problemas de estilo (lista completa en auditoria_estilo.txt)')
print('corpus:', minimos, '· errores:', errores[:12] or 'ninguno')

ap = argparse.ArgumentParser()
ap.add_argument('--desde', type=date.fromisoformat, default=date.today())
ap.add_argument('--dias', type=int, default=365)
ap.add_argument('--estilo', action='store_true', help='revisa el estilo directo (sin escenas con objetos)')
a = ap.parse_args()
dias = [a.desde + timedelta(days=t) for t in range(a.dias)]
fallas, unicas, gap_tema, gap_area = {}, [], [], []
def falla(k): fallas[k] = fallas.get(k, 0) + 1
for i in range(12):
    vistas, ult, ult_a, prev, prev_s, prev_m = set(), {}, {}, None, None, None
    for t, d in enumerate(dias):
        h, s, m = (reading(d, p, i, 'es') for p in ('hoy', 'semana', 'mes'))
        if len({h['resumen'], s['resumen'], m['resumen']}) < 3: falla('hoy/semana/mes iguales')
        for ar in ORDER:
            if len({h['areas'][ar]['resumen'], s['areas'][ar]['resumen'], m['areas'][ar]['resumen']}) < 3: falla(f'área {ar}: hoy/semana/mes iguales')
            k = ar + h['areas'][ar]['resumen']
            if k in ult_a: gap_area.append(t - ult_a[k])
            ult_a[k] = t
        if prev and prev['resumen'] == h['resumen']: falla('día igual al anterior')
        if prev and any(prev['areas'][ar]['resumen'] == h['areas'][ar]['resumen'] for ar in ORDER): falla('área igual al día anterior')
        if prev_s and prev_s['inicio'] != s['inicio'] and prev_s['resumen'] == s['resumen']: falla('semana igual a la anterior')
        if prev_m and prev_m['inicio'] != m['inicio'] and prev_m['resumen'] == m['resumen']: falla('mes igual al anterior')
        if h['resumen'] in ult: gap_tema.append(t - ult[h['resumen']])
        ult[h['resumen']] = t
        vistas.add(h['resumen'] + '|' + '|'.join(h['areas'][ar]['resumen'] for ar in ORDER))
        prev, prev_s, prev_m = h, s, m
    unicas.append(len(vistas))
for i in range(12):
    for j in range(i, 12):
        prev = None
        for d in dias[:120]:
            r = [pair(d, p, i, j, 'es')['resumen'] for p in ('hoy', 'semana', 'mes')]
            if len(set(r)) < 3: falla('compatibilidad hoy/semana/mes iguales')
            if prev == r[0]: falla('compatibilidad igual al día anterior')
            prev = r[0]
print(f'{a.dias} días desde {a.desde}')
print('lecturas diarias distintas por signo:', min(unicas), 'a', max(unicas))
print('días hasta repetir el tema de un signo: mínimo', min(gap_tema), '· promedio', round(sum(gap_tema) / len(gap_tema), 1))
print('días hasta repetir una frase de área: mínimo', min(gap_area), '· promedio', round(sum(gap_area) / len(gap_area), 1))
print('repeticiones:', fallas or 'ninguna')
raise SystemExit(1 if fallas or errores else 0)
