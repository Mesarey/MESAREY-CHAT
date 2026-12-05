# KURA · Horóscopo V4 · Reescritura sin repeticiones

Trabajas sobre el `horoscopo/corpus.json` del ZIP adjunto (KURA V3.1). Es el banco de textos del horóscopo de KURA, una app de bienestar y astrología para jóvenes adultos de LATAM y del mundo. Vas a reescribir los textos para que se lean como **horóscopo clásico**: primero un pronóstico y después un consejo de vida concreto. La regla nueva y más importante es esta:

> **Ninguna frase se puede repetir. En nada.** Ni una oración, ni una secuencia de 5 palabras, ni una forma de empezar dentro del mismo campo, ni un título. Ni en español ni en inglés.

La persona que lee abre la app todos los días durante un año. Si un día ve «No es momento de…» en Dinero y al siguiente lo ve en Amor, siente que habla con una plantilla. Cada texto tiene que sonar escrito para ese día.

---

## 1. Quién lee

Un joven adulto de 20 a 30 años, gamer, que quiere mejorar su vida: su dinero, sus relaciones, sus proyectos y su energía. Lee rápido en el teléfono. Antes de entregar, léelo como esa persona. Si algo le suena raro, cursi, de robot o repetido, reescríbelo.

## 2. La fórmula de cada texto

**Pronóstico (lo que viene) + consejo de vida (qué hacer).** Ejemplos del dueño del producto:

- «Te va a llegar una buena cantidad de dinero. Enfócate en tus proyectos y aparta una parte antes de gastar.»
- «No es buen momento para invertir tu dinero. Espera a tener la información completa.»

Pronósticos permitidos, siempre en tono de posibilidad: llegará dinero o un pago, alguien te buscará, se abre una oportunidad, una conversación pendiente se destraba, tu energía sube o pide pausa, un proyecto avanza, conviene esperar. Prohibido prometer cifras, salud, embarazos, muertes, rupturas seguras, lotería o resultados médicos o legales.

Consejos permitidos: decisiones de vida reales (ahorrar, no invertir todavía, pedir un aumento, hablar con alguien, poner un límite, descansar, terminar algo, pedir ayuda).

## 3. Lo que está prohibido (rechazos anteriores)

1. **Escenas con objetos.** Nada de casilleros, hielo, focos, lámparas, vasos, jarras, cajas, recibos, piezas, canchas, bocinas, mapas, llaves, comprobantes ni paquetes. El horóscopo habla de la vida, no describe una escena.
2. **Arranques hipotéticos** en `r`, `c` y en los dos primeros campos de las áreas: «Antes de…», «Al…», «Si…», «Cuando…», «Mientras…», «Después de…», «Durante…», «En el/la…».
3. **Textos armados por script o plantilla.** Escribe cada texto a mano. Nada de pegar trozos ni rellenar huecos.
4. **Campos que se copian entre sí.** `c` no repite `r`. `a` no está dentro de `c`. En las áreas, la lectura no repite el resumen y el consejo no copia la lectura.
5. **Errores de concordancia** («la optimismo», «una problema»).
6. **Oraciones de más de 28 palabras.**
7. **Cosas de un solo país:** fechas, comidas, modismos o fiestas locales. Usa español latinoamericano neutro. Por ejemplo: autobús, chaqueta, alquilar, refrigerador, conversar.
8. **Fechas fijas dentro del texto** («hoy», «mañana», «esta semana», «este mes», «today», «this week»…). Solo `semana` y `mes` pueden decir «esta semana» o «este mes».

## 4. La regla de no repetir (se revisa con `unicas.py`)

Cada idioma se revisa por separado y contra **todo** el corpus:

| Regla | Meta |
|---|---|
| Una misma oración (3+ palabras) en dos lugares | 0 |
| Las mismas 5 palabras seguidas en dos textos distintos | 0 |
| Dos textos del mismo bloque y campo que empiezan con las mismas 3 palabras | 0 |
| Un título (`t`) repetido | 0 |

Muletillas que hoy rompen la regla y que no puedes usar más de una vez en todo el corpus: «para que la otra persona…», «No es momento de…», «Las estrellas favorecen…», «Buen momento para…», «Se acerca un/una…», «Se abre una…», «te ayuda a elegir…», «Tu curiosidad te ayuda a…», «Tu atención a los detalles te ayuda a…», «antes de decidir si…», «qué parte de la…», «Puedo reservar tiempo…». Varía el verbo, el sujeto y la estructura. Una frase hecha que se repite es una plantilla, aunque el resto cambie.

Estado actual (corpus V3.1): 6,484 problemas. Temas 5,585, semana 477, mes 343, áreas 506, pareja 148, cielo 37, especiales 7.

## 5. Qué se reescribe y en qué orden (una ronda por entrega)

La app ya **no** muestra `tonos`, `enlaces`, `continuacion` ni `ventanas`. No los toques. Tampoco cambies la estructura, las claves, el número de elementos ni los campos `energia`, `amor` y `enfoque`.

| Ronda | Bloque | Cantidad | Campos |
|---|---|---|---|
| 1 | `areas` (dinero, amor, proyectos, personal) | 4 × 96 | `[resumen, lectura, consejo]`. Ya tienen buen estilo; solo quita las repeticiones. |
| 2 | `semana` (fuego, tierra, aire, agua) | 4 × 52 | `t r c a p f` |
| 3 | `mes` | 4 × 36 | `t r c a p f` |
| 4–9 | `signos[i].temas` (Mi día), 2 signos por ronda | 12 × 72 | `t r c a p f` |
| 10 | `parElementos` (10 × 24), `pareja` (10), `cielo.luna` (4 × 12), `cielo.mercurio` (16), `especiales` | — | `[resumen, lectura, consejo]` / `[titulo, texto]` |

Qué es cada campo de un tema:

- `t`: título, de 2 a 6 palabras.
- `r`: el pronóstico en una oración.
- `c`: la lectura, de 2 a 3 oraciones. Desarrolla el pronóstico y da el consejo de vida.
- `a`: una acción concreta, en imperativo.
- `p`: una pregunta para reflexionar.
- `f`: una afirmación en primera persona.

En cada lectura de área, al menos la mitad abre con un pronóstico y el resto va directo a un consejo. El texto en inglés es una adaptación natural, no una traducción literal, y también cumple todas las reglas.

Cada área habla de su tema:

- **Dinero:** ingresos, gastos, ahorro, deudas, cobros, inversión, trabajo pagado.
- **Amor:** pareja, citas, amistades, familia, conversaciones.
- **Proyectos:** trabajo, estudios, ideas, metas, equipo.
- **Personal:** energía, descanso, emociones, hábitos, cuerpo.

## 6. Cómo verificar cada ronda (obligatorio antes de entregar)

Pon `unicas.py` (abajo) junto a `corpus.json` y ejecútalo:

```bash
python3 unicas.py corpus.json --bloque areas
```

1. El bloque de la ronda debe dar **0 problemas**. Una repetición también cuenta contra los bloques que aún no reescribes: si una frase nueva choca con un texto viejo, cambia la frase nueva.
2. `python3 auditar.py --desde 2026-12-05 --dias 365` debe decir `errores: ninguno`. Usa el `auditar.py` del ZIP solo para esta revisión estructural, sin modificarlo.
3. Lee 20 textos al azar como el lector de la sección 1 y corrige lo que suene raro.
4. Regenera el JS: `python3 generar.py --exportar-js ../js/horoscopo-corpus.js`.

## 7. Entrega

Por cada ronda, entrega un ZIP con la misma estructura (`horoscopo/corpus.json`, `js/horoscopo-corpus.js`) y un `RESUMEN.md` que incluya:

- Qué bloque se reescribió.
- La salida completa de `unicas.py` para ese bloque y para todo el corpus.
- 5 ejemplos de antes y después.

No modifiques `auditar.py`, `generar.py` ni `unicas.py`.

---

## Anexo · `unicas.py`

Guárdalo como `horoscopo/unicas.py`:

```python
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
```
