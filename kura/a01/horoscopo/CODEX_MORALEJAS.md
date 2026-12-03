# Tarea para Codex · Moralejas de los temas del día (KURA · Alaira)

> Ahora forma parte de **CODEX_CLARIDAD.md** (claridad + moraleja en la misma pasada). Este archivo queda como la guía de cómo escribir la moraleja.

## Qué es
En «Mi día», el primer párrafo de cada tema (`c`) es una **metáfora**: una escena pequeña (un patio antiguo, un mapa sin calles, un abecedario de taller) que en realidad habla de una habilidad o una actitud de la vida diaria.
La app ya muestra la etiqueta «Metáfora del día» y un botón **«i»**. Al tocarlo se despliega la **moraleja**: qué quiere decir la metáfora, en palabras directas.

Tu trabajo: agregar el campo **`m`** (moraleja) a los **864 temas** (12 signos × 72), en `es` y `en`.

## Formato
Dentro de `es` y `en` de cada tema, agrega `"m"` al final del objeto, sin tocar nada más:
```json
"es": { "t": "...", "r": "...", "c": "...", "a": "...", "p": "...", "f": "...", "m": "MORALEJA" }
```
- No cambies ni reordenes ninguna otra clave ni fila. Solo agrega `m`.
- Base: el `horoscopo/corpus.json` de este paquete.

## Cómo escribir la moraleja
- **Una sola frase**, de 8 a 22 palabras.
- **Traduce la metáfora a la vida real**: nombra la situación cotidiana a la que se parece (trabajo, pareja, familia, amistades, dinero, cuerpo, decisiones) y la enseñanza.
- Fórmula orientativa (no la uses siempre igual): *«Cuando [situación real], [enseñanza]»*. También sirve: *«Antes de [x], [y]»* o *«No hace falta [x] para [y]»*.
- **No repitas** el resumen (`r`), el consejo (`a`) ni la afirmación (`f`); la moraleja explica el **porqué**, no repite la tarea.
- Habla en segunda persona («tú»), sin género gramatical, sin fechas («hoy», «esta semana»), sin predicciones ni planetas.
- Palabras prohibidas: vibración, manifestar, energía cósmica, portal, chakra, karma, «el universo te…», destino.
- Ninguna moraleja se repite. En un mismo signo, varía el inicio de la frase.
- El inglés es una adaptación natural, no traducción literal.

## Ejemplos
| Metáfora (`c`) | Moraleja (`m`) |
|---|---|
| En una visita escuchas dos versiones sobre para qué se usaba un patio antiguo. Apunta qué detalle sostiene cada versión… | Cuando alguien te cuenta dos versiones de un mismo problema, busca los hechos de cada una antes de decidir a quién creerle. |
| Traza un trayecto que conozcas sin escribir un solo nombre de calle… | Puedes explicar algo complejo con tus propias referencias; no necesitas el lenguaje oficial para que te entiendan. |
| Escucha el golpe de una puerta… elige cuál merece una letra inventada… | La creatividad empieza por prestar atención a lo de siempre; lo común se vuelve material cuando lo miras con calma. |

EN de los ejemplos: «When someone tells you two sides of the same problem, look for the facts behind each before choosing who to believe.» / «You can explain something complex with your own landmarks; you don't need official language to be understood.» / «Creativity starts with noticing the ordinary; familiar things become material once you look at them slowly.»

## Orden de trabajo
Lotes de 12 temas. Después de cada lote:
```bash
cd horoscopo
python3 generar.py --exportar-js ../js/horoscopo-corpus.js
python3 auditar.py --desde 2026-12-01 --dias 365
```
Debe decir «errores: ninguno» y «repeticiones: ninguna», y la línea «moralejas: N de 864 temas» debe subir.
Si se acaba el tiempo, entrega lo terminado (temas completos, nunca a medias) y di en RESUMEN.md en qué signo y tema te quedaste.

## Entregable
Un .zip con `horoscopo/corpus.json`, `js/horoscopo-corpus.js` y `RESUMEN.md` (cuántas moralejas, salida literal de la auditoría, lo pendiente).
