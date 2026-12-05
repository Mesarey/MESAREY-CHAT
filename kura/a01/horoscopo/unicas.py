#!/usr/bin/env python3
"""Revisa que NINGUNA frase del horóscopo se repita.  Uso: python3 unicas.py [corpus.json] [--bloque temas]

Reglas (cada idioma por separado, en todos los textos que la app muestra):
  1. Ninguna oración (3+ palabras) aparece dos veces en todo el corpus.
  2. Ninguna secuencia de 5 palabras seguidas aparece en dos textos distintos.
  3. Dentro de cada bloque y campo, ningún texto empieza con las mismas 3 palabras que otro.
  4. Ningún título (t) se repite en todo el corpus.
Sale con código 1 si hay problemas y escribe la lista completa en unicas.txt.
"""
import json, re, sys, collections as C
from pathlib import Path

argv = sys.argv[1:]
solo = argv.pop(argv.index('--bloque') + 1) if '--bloque' in argv else None
args = [a for a in argv if not a.startswith('--')]
ruta = Path(args[0]) if args else Path(__file__).with_name('corpus.json')
c = json.loads(ruta.read_text(encoding='utf8'))
CAMPOS = 'trcapf'


def textos(l):
    """(bloque, campo, dónde, texto) de todo lo que se muestra en pantalla."""
    for s in c['signos']:
        for n, t in enumerate(s['temas']):
            for k in CAMPOS:
                if t[l].get(k): yield 'temas', k, f"{s['id']}.tema{n}.{k}", t[l][k]
    for b in ('semana', 'mes'):
        for e, filas in c[b].items():
            for n, t in enumerate(filas):
                for k in CAMPOS:
                    if t[l].get(k): yield b, k, f'{b}.{e}{n}.{k}', t[l][k]
    for a, filas in c['areas'].items():
        for n, x in enumerate(filas):
            for k, v in zip(('resumen', 'lectura', 'consejo'), x[l]): yield 'areas', k, f'{a}{n}.{k}', v
    for par, filas in c['parElementos'].items():
        for n, x in enumerate(filas):
            for k, v in zip(('resumen', 'lectura', 'consejo'), x[l]): yield 'pareja', k, f'{par}{n}.{k}', v
    for n, x in enumerate(c['pareja']):
        for k, v in zip(('resumen', 'lectura', 'consejo'), x[l]): yield 'pareja', k, f'pareja{n}.{k}', v
    for fase, filas in c['cielo']['luna'].items():
        for n, x in enumerate(filas):
            for k, v in zip(('titulo', 'texto'), x[l]): yield 'cielo', k, f'luna.{fase}{n}.{k}', v
    for n, x in enumerate(c['cielo']['mercurio']):
        for k, v in zip(('titulo', 'texto'), x[l]): yield 'cielo', k, f'mercurio{n}.{k}', v
    for f, x in c.get('especiales', {}).items():
        for k, v in zip(('titulo', 'texto'), x[l]): yield 'especiales', k, f'especial.{f}.{k}', v


def palabras(v): return re.findall(r"[\wáéíóúüñ']+", v.lower())


problemas = []
for l in ('es', 'en'):
    T = [x for x in textos(l) if not solo or x[0] == solo]
    todos = list(textos(l))  # las repeticiones se buscan contra TODO el corpus
    ora, gr, ab, tit = C.defaultdict(list), C.defaultdict(set), C.defaultdict(list), C.defaultdict(list)
    for b, k, d, v in todos:
        for o in re.split(r'(?<=[.!?…])\s+', v.strip()):
            if len(palabras(o)) >= 3: ora[' '.join(palabras(o))].append(d)
        w = palabras(v)
        for i in range(len(w) - 4): gr[' '.join(w[i:i + 5])].add(d)
        if len(w) >= 3: ab[(b, k, ' '.join(w[:3]))].append(d)
        if k in ('t', 'titulo'): tit[' '.join(w)].append(d)
    mios = {d for _, _, d, _ in T}
    for o, ds in ora.items():
        if len(ds) > 1 and mios & set(ds): problemas.append(f'[{l}] oración repetida ×{len(ds)} «{o}» en {", ".join(ds[:6])}')
    for g, ds in gr.items():
        if len(ds) > 1 and mios & ds: problemas.append(f'[{l}] 5 palabras repetidas ×{len(ds)} «{g}» en {", ".join(sorted(ds)[:6])}')
    for (b, k, a), ds in ab.items():
        if len(ds) > 1 and mios & set(ds): problemas.append(f'[{l}] misma apertura ×{len(ds)} en {b}.{k} «{a}…» en {", ".join(ds[:6])}')
    for t, ds in tit.items():
        if len(ds) > 1 and mios & set(ds): problemas.append(f'[{l}] título repetido ×{len(ds)} «{t}» en {", ".join(ds[:6])}')

Path(__file__).with_name('unicas.txt').write_text('\n'.join(problemas) + '\n', encoding='utf8')
tipos = C.Counter(p.split(' ×')[0].split('] ')[1] for p in problemas)
print(f'unicas: {len(problemas)} problemas' + (f' {dict(tipos)}' if problemas else ' · ninguna frase se repite') + (f' (bloque {solo})' if solo else ''))
for p in problemas[:15]: print(' ', p[:220])
sys.exit(1 if problemas else 0)
