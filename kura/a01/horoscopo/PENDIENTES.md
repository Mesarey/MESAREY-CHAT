# Pendientes del Horóscopo (retomar)
## Reescritura directa (CODEX_REESCRITURA.md)
- Rondas 1–3 integradas (dic 2026): los 864 temas diarios (72 × 12 signos) ya están en estilo directo. Corpus versión 6.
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
