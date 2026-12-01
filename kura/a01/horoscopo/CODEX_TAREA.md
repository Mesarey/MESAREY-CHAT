# Tarea para Codex: ampliar el contenido del Horóscopo de Alaira (KURA)

## Contexto
KURA es una app de bienestar con una guía llamada **Alaira**. Su Horóscopo calcula lecturas diarias, semanales y mensuales por signo, por área (Dinero, Amor, Proyectos, Personal) y de compatibilidad.

Todo el texto vive en **`corpus.json`**, en español de México (`es`) y en inglés (`en`). El código ya está terminado. **Tu trabajo es solo escribir contenido nuevo dentro de `corpus.json`.**

Lee primero **`INSTRUCCIONES_CONTENIDO.md`**: tiene las reglas de voz, la estructura exacta, los rasgos de cada signo y ejemplos de prompts.

## Qué entregar
El mismo `corpus.json`, con filas NUEVAS agregadas al final de cada lista, hasta llegar a estas metas:

| Bloque en `corpus.json` | Hay | Meta | Agregar |
|---|---|---|---|
| `signos[i].temas` (cada uno de los 12 signos) | 12 | 24 | +12 por signo (144) |
| `semana.{fuego,tierra,aire,agua}` | 4 | 8 | +4 por elemento (16) |
| `mes.{fuego,tierra,aire,agua}` | 3 | 12 | +9 por elemento (36) |
| `areas.dinero` / `amor` / `proyectos` / `personal` | 12 / 13 / 11 / 12 | 24 c/u | +12 / +11 / +13 / +12 |
| `parElementos.{10 pares}` | 2 | 6 | +4 por par (40) |
| `cielo.luna.{nueva,creciente,llena,menguante}` | 2 | 6 | +4 por fase (16) |
| `cielo.mercurio` | 2 | 6 | +4 |
| `especiales` | 8 fechas | 15 fechas | +7: 03-20 inicio de la primavera, 04-22 Día de la Tierra, 04-30 Día del Niño, 05-10 Día de las Madres (tono incluyente: también para quien la extraña), 06-21 inicio del verano, 09-22 inicio del otoño, 12-21 inicio del invierno |

En `especiales`, la clave es la fecha `MM-DD`.

## Reglas obligatorias (resumen; el detalle está en INSTRUCCIONES_CONTENIDO.md)

1. **Formato:** exactamente el de las filas existentes del mismo bloque. Siempre `es` y `en`.
2. **No toques lo que ya existe:**
   - No borres, no reordenes y no edites filas existentes.
   - No cambies las claves `version`, `calendario`, `base` ni `separacion`.
3. **Voz de Alaira:** de tú, cálida, concreta, palabras de todos los días, una acción pequeña y realista en cada texto.
4. **Sin palabras rebuscadas:** nada de vibración, manifestar, energía cósmica, portal, chakra, karma, «el universo te…», destino.
5. **Sin género gramatical para la persona:** no «cansado/cansada», «listo/lista», «generoso».
6. **Sin fechas fijas** en temas del día y áreas: nada de hoy, mañana, esta noche, esta semana, este mes. Los bancos `semana` sí pueden decir «esta semana» y los de `mes` «este mes».
7. **Sin promesas ni predicciones.** Sin planetas en los temas.
8. **Límites por área:**
   - Dinero: sin inversiones ni préstamos.
   - Personal: sin diagnósticos ni medicamentos.
   - Amor: incluye soltería, amistad y familia, y no adivina lo que siente otra persona.
9. **Etiquetas en cada tema** (`signos[i].temas`, `semana`, `mes`), según lo que dice el texto:
   - `energia`: alta, media o baja.
   - `amor`: alto o medio.
   - `enfoque`: alto, medio o bajo.
10. **Variedad:** ningún `resumen` (`r`, o la posición 0 en áreas) puede repetirse. No reescribas ideas que ya existen con otras palabras.
11. **Temas por signo:** salen de los rasgos de ese signo (tabla en la sección 5 de INSTRUCCIONES). En cada signo, reparte los 12 nuevos así:
    - 2 de dinero cotidiano
    - 2 de vínculos
    - 2 de cuerpo o descanso
    - 2 de metas o trabajo
    - 2 de emociones o límites
    - 2 de creatividad o disfrute
12. **Largos:**
    - Tema: `t` 2–6 palabras, `r` 10–18, `c` 2 frases de 20–35 palabras, `a` 5–12, `p` pregunta, `f` afirmación en primera persona.
    - Área: resumen 5–12 palabras, lectura 2 frases de 18–35, consejo 5–10.
13. **Inglés:** adaptación natural, no traducción literal.

## Cómo comprobar tu trabajo (obligatorio antes de entregar)
```bash
python3 generar.py --exportar-js horoscopo-corpus.js   # debe correr sin errores
python3 auditar.py --desde 2026-12-01 --dias 365       # debe decir «errores: ninguno» y «repeticiones: ninguna»
python3 auditar.py --desde 2027-06-01 --dias 365
```
Si `auditar.py` marca errores, corrígelos y vuelve a correrlo.

## Entregable
- `corpus.json` actualizado y válido.
- Un resumen corto: cuántas filas agregaste por bloque y la salida de `auditar.py` en los dos periodos.
