> ⚠️ **Reemplazado por `CODEX_REESCRITURA_V3.md`** (dic 2026): la clienta rechazó las escenas hipotéticas; ahora es horóscopo clásico con pronósticos y consejos de vida.

# Tarea para Codex · Reescritura completa del horóscopo de Alaira (KURA)

## Por qué
La clienta rechazó el estilo actual: los textos son **metáforas y escenas** (un patio antiguo, un mapa sin calles, un abecedario de taller) que obligan a interpretar y «dan dolor de cabeza».
Lo que quiere: **afirmaciones y recomendaciones directas**, como un horóscopo que se lee en 10 segundos y se entiende a la primera.

## Qué hacer
**Reescribe TODOS los textos** de `horoscopo/corpus.json`:
- `signos[i].temas` (12 × 72): `t`, `r`, `c`, `a`, `p`, `f`
- `signos[i].tonos` (12 × 12)
- `semana` (4 × 52) y `mes` (4 × 36)
- `areas.dinero / amor / proyectos / personal` (4 × 96): resumen, lectura y consejo
- `parElementos` (10 × 24)
- `cielo.luna`, `cielo.mercurio`, `enlaces`, `continuacion`, `ventanas`
- `especiales`: solo revisa que sean directos; conserva sus fechas. Solo fechas internacionales: no agregues fechas de un país (el producto es para LATAM y el mundo).
- Usa español neutro latinoamericano: «conversar» (no «platicar»), «las compras» (no «el mandado»), «chaqueta», «autobús», «barrio», «manta», «alquilar». Nada de comidas o costumbres de un solo país.

**No cambies la estructura:** las mismas claves, el mismo número de filas en cada lista y el mismo orden.
No toques `version`, `calendario`, `base` ni `separacion`. Ajusta las etiquetas `energia`, `amor` y `enfoque` para que correspondan al texto nuevo.
Si alguna fila trae el campo `m` (moraleja), bórralo: ya no se usa.

## El estilo nuevo
**Voz:** Alaira te habla como una amiga sabia y cálida que te dice lo que conviene. Segura y positiva. Sin rodeos.

**Regla de oro:** se dice **lo que es** y **lo que conviene hacer**. Nada de escenas que haya que interpretar ni de adivinanzas.

**Cómo se ve:**

| ❌ Antes (metáfora, confuso) | ✅ Ahora (directo) |
|---|---|
| «En una visita escuchas dos versiones sobre para qué se usaba un patio antiguo. Apunta qué detalle sostiene cada versión…» | «Tu mente está ágil y con ganas de entenderlo todo. Antes de opinar sobre un tema que te importa, escucha las dos versiones; vas a decidir mejor.» |
| «Te ofrecen un paseo y enseguida quieres inventar otro plan para no quedar mal…» | «Puedes decir que no sin dar explicaciones. Si un plan no te apetece, declina con amabilidad y guarda tu energía para lo que sí quieres.» |
| «Traza un trayecto que conozcas sin escribir un solo nombre de calle…» | «Tu creatividad está despierta. Dedica un rato a algo que te guste hacer con las manos, aunque sea pequeño; te va a recargar.» |

**Por campo (temas del día):**
- `t` (título, 2–6 palabras): una idea clara. Ej.: «Tu palabra tiene peso», «Descanso sin culpa».
- `r` (resumen, 10–18 palabras): una **afirmación** sobre cómo viene el día para el signo. Ej.: «Tienes la claridad para resolver un pendiente que llevas tiempo posponiendo.»
- `c` (2 frases, 20–35 palabras cada una): frase 1 = qué favorece el día (afirmación); frase 2 = la **recomendación** concreta y qué ganas con ella.
- `a` (consejo, 5–12 palabras): una acción directa. Ej.: «Contesta ese mensaje que tienes pendiente.»
- `p` (pregunta): sencilla y ligera, que se responde en un segundo. Ej.: «¿Qué pendiente te quitarías de encima con gusto?». Nada filosófico.
- `f` (afirmación en primera persona): corta y positiva. Ej.: «Confío en mis decisiones.»

**Áreas:** resumen (5–12 palabras) = afirmación; lectura (2 frases, 18–35 palabras) = cómo viene esa área + recomendación; consejo (5–10 palabras) = acción directa.
Ojo: en la app la lectura va pegada después de «En lo práctico:», «En tus vínculos:», «En lo que estás construyendo:» o «Para ti:», con la primera letra en minúscula. Debe leerse natural así.

**Semana / Mes:** igual de directos, pero hablando de «esta semana» / «este mes» con una meta o enfoque claro.

**Compatibilidad (parElementos):** cómo se llevan esos dos elementos y una recomendación para la pareja, la amistad o la familia. Directo.

## Prueba de claridad (cada texto debe pasarla)
1. Se entiende en **una sola lectura**, en 10 segundos, por alguien de 15 años.
2. Es una **afirmación o recomendación**, no una escena ni una metáfora.
3. Situaciones reales de la vida diaria: trabajo, dinero, pareja, amistades, familia, cuerpo, descanso, metas, creatividad.
4. Frases cortas, sin condicionales encadenados («si… cuando… así…») y sin palabras vagas («eso», «algo», «va llegando»).
5. Tono positivo y cálido; da ánimo, no tareas raras.

## Personalidad de cada signo (obligatorio)
Cada signo debe sonar a su signo (usa INVESTIGACION.md). Aries: impulso, valentía, iniciativa. Tauro: calma, disfrute, estabilidad. Géminis: curiosidad, palabra, ideas. Cáncer: hogar, cuidado, emociones. Leo: brillo, generosidad, creatividad. Virgo: orden, detalle, salud. Libra: armonía, vínculos, belleza. Escorpio: intensidad, profundidad, transformación. Sagitario: aventura, aprendizaje, optimismo. Capricornio: disciplina, metas, logro. Acuario: originalidad, amistad, futuro. Piscis: intuición, empatía, sueños.
Reparto de cada 12 temas de un signo: 2 dinero, 2 vínculos (pareja, soltería, amistad, familia), 2 cuerpo/descanso, 2 metas/trabajo, 2 emociones/límites, 2 creatividad/disfrute.

## Reglas que siguen vigentes
- Siempre `es` y `en`; el inglés es una adaptación natural, no una traducción literal.
- Persona sin género gramatical: nada de cansado/cansada, listo/lista.
- Sin fechas fijas en temas y áreas: nada de hoy, mañana, esta noche, esta semana, este mes.
- Sin promesas ni predicciones («vas a recibir dinero»); sin planetas en los temas.
- Palabras prohibidas: vibración, manifestar, energía cósmica, portal, chakra, karma, «el universo te…», destino.
- Dinero: sin inversiones, préstamos ni pronósticos. Personal: sin diagnósticos ni medicamentos. Amor: nunca adivines lo que siente otra persona.
- Nada se repite: ni resúmenes, ni consejos, ni el inicio de las frases dentro de un mismo signo. No escribas con plantilla: el auditor la detecta.

## Rondas (lotes de 12 filas; audita después de cada lote)
1. Temas de Aries, Tauro, Géminis y Cáncer.
2. Temas de Leo, Virgo, Libra y Escorpio.
3. Temas de Sagitario, Capricornio, Acuario y Piscis.
4. Tonos, semana y mes.
5. Áreas.
6. parElementos, cielo, enlaces, continuacion, ventanas y especiales.

```bash
cd horoscopo
python3 generar.py --exportar-js ../js/horoscopo-corpus.js
python3 auditar.py --desde 2026-12-01 --dias 365
python3 auditar.py --desde 2028-01-01 --dias 365
python3 auditar.py --desde 2030-06-01 --dias 365
```
Las tres deben decir «errores: ninguno» y «repeticiones: ninguna». No modifiques auditar.py.

## Entregable
Un .zip con la misma estructura de carpetas: `horoscopo/corpus.json`, `js/horoscopo-corpus.js`, `horoscopo/INVESTIGACION.md` (si la ampliaste) y `RESUMEN.md` con:
- la ronda que hiciste y cuántas filas reescribiste por bloque;
- 5 ejemplos de antes → después;
- la salida LITERAL de las tres auditorías;
- en qué ronda, signo y fila te quedaste si no terminaste (entrega filas completas, nunca a medias; lo no reescrito se queda como estaba).
