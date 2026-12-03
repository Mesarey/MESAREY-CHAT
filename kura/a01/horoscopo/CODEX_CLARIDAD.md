# Tarea para Codex · Auditoría de claridad + moralejas (KURA · Alaira)

> Esta tarea REEMPLAZA a CODEX_MORALEJAS.md: en una sola pasada por cada tema, primero lo haces claro y luego le escribes su moraleja (las reglas de la moraleja están en CODEX_MORALEJAS.md).
> **Excepción a la regla de siempre:** aquí SÍ puedes reescribir filas existentes (solo los textos; nunca el orden, las claves ni las etiquetas, salvo que la etiqueta ya no corresponda al texto nuevo).

## El problema
Muchos textos se entienden mal a la primera lectura. Ejemplos reales que la clienta marcó:

> «Te ofrecen un paseo y enseguida quieres inventar otro plan para no quedar mal. Declina con claridad y deja abierta la posibilidad de invitar cuando algo te apetezca de verdad.»

Por qué falla: no queda claro si el paseo te apetece o no, qué es «inventar otro plan» (¿una excusa? ¿una contrapropuesta?) ni a quién invitarías después.
Versión clara: «Te invitan a salir y no tienes ganas, pero sientes que debes inventar una excusa. Di que no con amabilidad y sin pretextos; cuando de verdad quieras ver a esa persona, tú la invitas.»

> «En tus vínculos: si quieres hacerle la cena a alguien que va llegando, puedes dejarle dos opciones por escrito. Así la persona elige cuando tenga un rato y tú sabes qué te toca preparar.»

Por qué falla: «alguien que va llegando» es ambiguo, la situación es rebuscada y la utilidad no se ve.
Versión clara: «Si vas a cocinar para alguien, mándale dos opciones de cena y que elija. Te ahorras adivinar y esa persona se siente tomada en cuenta.»

## Qué revisar (TODO)
1. `signos[i].temas[*].es/en` → `c` (y `r`, `a`, `p`, `f` si no son claros).
2. `areas.{dinero,amor,proyectos,personal}[*]` → la lectura (posición 1) y el consejo (posición 2). Ojo: en la app la lectura va pegada después de «En lo práctico:», «En tus vínculos:», «En lo que estás construyendo:» o «Para ti:», con la primera letra en minúscula; debe leerse bien así.
3. `semana`, `mes` y `parElementos`.

## Prueba de claridad (cada texto debe pasar las 6)
1. **Una sola lectura:** alguien de 15 años lo entiende a la primera, leyéndolo en voz alta.
2. **Situación reconocible:** algo que de verdad le pasa a la gente (trabajo, casa, celular, pareja, amistades, familia, dinero, cuerpo). Evita escenas exóticas (patios antiguos, talleres, museos) salvo que el sentido sea obvio.
3. **Quién, qué y por qué:** queda claro quién hace qué, y para qué sirve la acción.
4. **Sin condicionales encadenados** ni rodeos («si quieres… cuando… así…»). Frases cortas.
5. **Sin ambigüedades:** nada de «va llegando», «eso», «algo», «lo otro» sin referente.
6. **La acción es concreta y la ganancia se ve:** qué haces y qué obtienes.

Si un texto ya pasa las 6, NO lo toques.

## Además: moraleja (`m`) de cada tema del día
Tras dejar claro un tema, agrégale su `m` según CODEX_MORALEJAS.md (una frase de 8–22 palabras que traduce la metáfora a la vida real).

## Reglas que siguen vigentes
- Todo lo de INSTRUCCIONES_CONTENIDO.md: voz de Alaira, sin género gramatical, sin fechas en temas y áreas, sin predicciones, palabras prohibidas, límites de dinero, amor y personal, largos de cada campo.
- Siempre `es` y `en`; el inglés es una adaptación natural.
- Nada se repite: ni resúmenes, ni consejos, ni moralejas.

## Orden de trabajo
- Ronda A: temas de Aries a Virgo (claridad + moraleja).
- Ronda B: temas de Libra a Piscis (claridad + moraleja).
- Ronda C: áreas (las 4 × 96).
- Ronda D: semana, mes y parElementos.
Lotes de 12 filas; después de cada lote:
```bash
cd horoscopo
python3 generar.py --exportar-js ../js/horoscopo-corpus.js
python3 auditar.py --desde 2026-12-01 --dias 365
python3 auditar.py --desde 2028-01-01 --dias 365
python3 auditar.py --desde 2030-06-01 --dias 365
```
Las tres deben decir «errores: ninguno» y «repeticiones: ninguna».

## Entregable
Un .zip con `horoscopo/corpus.json`, `js/horoscopo-corpus.js` y:
- `CLARIDAD.md`: una tabla con cada fila cambiada (id, antes, después). Así la clienta puede revisar.
- `RESUMEN.md`: ronda hecha, cuántas filas reescribiste y cuántas moralejas agregaste, la salida LITERAL de las auditorías, y en qué te quedaste.
Si se acaba el tiempo, entrega lo terminado (filas completas) y di dónde te quedaste.
