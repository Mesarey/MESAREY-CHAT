# Pendientes del Horóscopo (retomar)
## Reescritura V4 · sin repetir ninguna frase ← ACTUAL
- V4 INTEGRADA (corpus v9, entrega «Ronda16_Especifico_V4.6»): todo el corpus reescrito, `unicas.py` = 0 repeticiones, `auditar.py` sin errores.
  Restos menores de `--estilo` (321, casi todos falsos positivos: «vale», «muestra», «tienda»); pronóstico explícito en ~37 % de áreas y 35 % de temas.
- Instrucciones: `REESCRITURA_V4_SIN_REPETIR.md` (10 rondas). Revisor: `python3 unicas.py [--bloque X]` (meta 0; hoy 6484).
- La app ya no pega frases fijas (ventana + tono en áreas; enlace + continuación en Mi día): `tonos`, `enlaces`, `continuacion`, `ventanas` quedan sin uso.

## Reescritura v3 · horóscopo clásico (dic 2026)
- La clienta rechazó los textos de escenas hipotéticas (casillero, hoja de traslado, número de circo, hielo, focos…).
- Tarea para Codex: `CODEX_REESCRITURA_V3.md` (paquete `entregables/KURA_Horoscopo_Codex_v3.zip`). Reescribe TODO en 4 rondas.
- `python3 auditar.py --estilo` detecta escenas/objetos, arranques hipotéticos («Antes de / Al / Si / Cuando…»), áreas que no hablan de su tema y tonos largos.
  Antes de la v3: 1926 problemas en 968 filas (áreas 725, temas 569, semana 285, compatibilidad 170, mes 151…).
- Primera entrega (KURA_Horoscopo_V3_Final) RECHAZADA: textos armados por script (resumen repetido en el cuerpo 864/864, muletillas en 70 textos, «la optimismo», casi sin pronósticos). Auditor reforzado; sección 8 del prompt explica el rechazo.
- V3.1 INTEGRADA (corpus v8): las 4 áreas × 96 reescritas a mano, con pronóstico + consejo (≈87 % abre con pronóstico, 0 resúmenes repetidos). También sagitario tema 57, semana fuego 9 y mes fuego 28.
  Quedan para Codex: temas de Mi día (863), `semana`, `mes`, `tonos` (la frase «Antes de que termine el día…» que se agrega a cada área viene de ahí), `parElementos`, `pareja`, `cielo`, `continuacion`, `ventanas`.
  Detalle menor: aperturas repetidas en áreas («No es momento…» 42, «Las estrellas favorecen…» 29).
- Al recibirla: auditar con `--estilo`, integrar, subir `version`, exportar JS, publicar.

## Público internacional (dic 2026, corpus v7)
- Fuera las 9 fechas solo de México (Grito, Independencia, Batalla de Puebla, Día de Muertos ×2, Candelaria, Día del Niño, Día de las Madres, Guadalupe).
  Quedan solo fechas internacionales; las estaciones siguen marcadas `norte` y no salen en el hemisferio sur.
- 128 textos pasados a español neutro (conversar, las compras, chaqueta, autobús, barrio, manta, alquilar, acera, bebida…).
- `auditar.py` marca error si vuelve una fecha o palabra de un solo país.

## Reescritura directa (CODEX_REESCRITURA.md)
- Rondas 1–3 integradas (dic 2026): los 864 temas diarios (72 × 12 signos) ya están en estilo directo. Corpus versión 6 (7 tras la limpieza regional).
- Faltan las rondas 4–6: `tonos`, `semana`, `mes`, `areas` (dinero, amor, proyectos, personal), `parElementos`,
  `cielo.luna`, `cielo.mercurio`, `enlaces`, `continuacion`, `ventanas` y revisar `especiales`.
  Mientras tanto, el segundo párrafo de Mi día (la lectura de área) y la línea de la Luna siguen en el estilo de metáforas.

- Codex trabaja por rondas con `entregables/KURA_Horoscopo_Codex_Rondas.zip` (instrucciones en `CODEX_TAREA.md`).
  Al recibir cada entrega: revisar con NUESTRO `auditar.py`, confirmar que parte del corpus v5 (sin plantillas del primer intento),
  integrar, regenerar `js/horoscopo-corpus.js`, publicar el visor y mandar el zip actualizado para la siguiente ronda.
- Mejorar la rotación de semanas (y revisar la de meses) para que recorra toda la lista antes de repetir
  (Codex detectó: con 52 semanas solo salen ~43 distintas en un año). Hacerlo antes de la Ronda 4.
- Confirmar en teléfono real que los botones Por área / Compatibilidad / Guardados ya no parpadean.

## Cerrado (dic 2026)
- Corpus final de Codex integrado (rondas 1–6 completas).
- Rotación semanal corregida en generar.py y horoscopo.js: 51 semanas distintas de 52 en un año.
- Pendiente opcional: dos fechas de Día de Muertos comparten texto.
