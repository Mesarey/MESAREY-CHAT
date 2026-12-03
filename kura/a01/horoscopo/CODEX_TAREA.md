# Tarea para Codex · Horóscopo de Alaira (KURA) · ampliación por rondas

> **ESTADO (dic 2026): TODAS LAS RONDAS (1–6) TERMINADAS E INTEGRADAS.** Corpus final auditado; ya no hay tarea pendiente para Codex.

> **MODO COMPLETO:** sigue en orden: termina la Ronda 2 (Leo hasta 72, luego Virgo, Libra y Escorpio hasta 72) y después las Rondas 3, 4, 5 y 6.
> Trabaja en lotes de 12 filas y corre las tres auditorías después de CADA lote; si falla, corrige antes de seguir.
> Si se te acaba el tiempo, entrega lo que tengas terminado y auditado (nunca filas a medias) y di en RESUMEN.md en qué ronda y signo te quedaste.
> El entregable es un .zip listo para reemplazar: misma estructura de carpetas (horoscopo/… y js/horoscopo-corpus.js regenerado).

## Lee esto primero
- **Base:**
  - La ÚNICA base válida es el `horoscopo/corpus.json` de este paquete (versión 5).
  - NO uses ningún paquete anterior.
  - El primer intento se rechazó por estar hecho con plantillas y nada de él debe volver. Por ejemplo:
    - «puedes ensayar una respuesta distinta»
    - «sin esperar a que alguien más tome la iniciativa»
    - «Anota un ajuste concreto que puedas hacer»
    - «Pueden mirar el ejercicio desde…»
- **Auditor:** el ÚNICO válido es el `horoscopo/auditar.py` de este paquete. Detecta plantillas. No lo modifiques.
- **Lee antes, completos:**
  - `horoscopo/INSTRUCCIONES_CONTENIDO.md`: voz de Alaira, estructura y reglas.
  - `horoscopo/INVESTIGACION.md`: ficha de cada signo. Úsala y amplíala.
  - `horoscopo/README.md`: cómo se arma cada lectura.
- **Qué tocar:**
  - El código ya está terminado. Tu trabajo es SOLO escribir contenido nuevo en `corpus.json`.
  - También puedes ampliar `INVESTIGACION.md`.

## Estado actual del corpus (versión 5)
| Bloque | Hoy |
|---|---|
| Temas por signo | Aries, Tauro, Géminis y Cáncer 72 (Ronda 1 completa); Leo 42; Sagitario 36; los demás 18 |
| Tonos por signo | 8 |
| Semana por elemento | 12 |
| Mes por elemento | 9 (fuego: 27) |
| Lecturas por área | 23–25 |
| Compatibilidad por par de elementos | 12 |

## Meta final del repositorio (se completa en varias rondas)
| Bloque | Meta total |
|---|---|
| signos[i].temas | 72 por signo |
| signos[i].tonos | 12 por signo (es y en) |
| semana.{fuego,tierra,aire,agua} | 52 por elemento |
| mes.{fuego,tierra,aire,agua} | 36 por elemento |
| areas.dinero / amor / proyectos / personal | 96 cada una |
| parElementos (10 pares) | 24 por par |
| cielo.luna | 12 por fase |
| cielo.mercurio | 16 |
| especiales | Agrega fechas nuevas («MM-DD») con sentido en México o a nivel mundial: Día del Niño, Día de la Mujer, Día del Padre, inicio de clases, equinoccios y solsticios, Día Mundial de la Salud Mental, Grito de Independencia, etc. Un texto por fecha. |

## Rondas
- **Ronda 1:** temas de Aries, Tauro, Géminis y Cáncer, hasta 72 cada uno.
- **Ronda 2:** temas de Leo, Virgo, Libra y Escorpio, hasta 72 cada uno.
- **Ronda 3:** temas de Sagitario, Capricornio, Acuario y Piscis, hasta 72 cada uno.
- **Ronda 4:** semana (52 por elemento) y mes (36 por elemento).
- **Ronda 5:** áreas (96 cada una) y tonos (12 por signo).
- **Ronda 6:** parElementos (24 por par), cielo.luna, cielo.mercurio y especiales.

Haz solo la ronda indicada. Si no puedes completarla con calidad, entrega menos filas buenas.
**NUNCA rellenes para llegar al número.**

## Cómo escribir (obligatorio)
- **Cada texto es único:**
  - Una escena concreta y cotidiana, con una acción pequeña y realista.
  - Nada de moldes con huecos.
  - En un mismo signo, ningún par de textos comparte el inicio, el final ni la estructura de la frase.
- **Personalidad del signo:**
  - Primero amplía la ficha del signo en INVESTIGACION.md con escenas nuevas; luego escribe un tema por escena.
  - Un tema de dinero de Aries no se parece al de Virgo ni al de Piscis.
- **Reparto de cada 12 temas nuevos de un signo:**
  - 2 de dinero cotidiano
  - 2 de vínculos (pareja, soltería, amistad, familia)
  - 2 de cuerpo o descanso
  - 2 de metas o trabajo
  - 2 de emociones o límites
  - 2 de creatividad o disfrute
- **Semana y Mes:**
  - Semana: escribe para «esta semana», con un pequeño proyecto de varios días.
  - Mes: escribe para «este mes», con intenciones y procesos largos.
  - Reparte el año: arranques, cierres, descanso, vínculos, dinero, casa, estudio y juego.
- **Compatibilidad:** cada reflexión habla de ESE par de elementos con una escena propia.
- **Consejos:** concretos y distintos entre sí. Por ejemplo: «Revisa una suscripción antes de que se renueve». Nunca genéricos.
- **Inglés:** adaptación natural, no traducción literal. Siempre `es` y `en`.

## Reglas que no se rompen
1. **Formato:** exactamente el de las filas existentes del mismo bloque.
2. **No toques lo que ya existe:**
   - Agrega solo AL FINAL de cada lista.
   - No borres, no reordenes y no edites filas existentes.
   - No cambies `version`, `calendario`, `base` ni `separacion`.
   - Solo en `especiales` puedes crear claves nuevas (fechas «MM-DD»).
3. **Etiquetas** en cada tema, semana y mes, según el texto:
   - `energia`: alta, media o baja.
   - `amor`: alto o medio.
   - `enfoque`: alto, medio o bajo.
4. **Palabras prohibidas:** vibración, manifestar, energía cósmica, portal, chakra, karma, «el universo te…», destino.
5. **Persona sin género gramatical:** nada de cansado/cansada, listo/lista, generoso.
6. **Sin fechas fijas** en temas del día y en áreas: nada de hoy, mañana, esta noche, esta semana, este mes.
7. **Sin promesas ni predicciones.** Sin planetas en los temas.
8. **Límites por área:**
   - Dinero: sin inversiones, préstamos ni pronósticos.
   - Personal: sin diagnósticos ni medicamentos.
   - Amor: incluye soltería, amistad y familia, y nunca adivina lo que siente otra persona.
9. **Largos:**
   - Tema: `t` 2–6 palabras; `r` 10–18; `c` 2 frases de 20–35 palabras; `a` 5–12; `p` una pregunta; `f` una afirmación en primera persona.
   - Área: resumen 5–12 palabras; lectura 2 frases de 18–35; consejo 5–10.
10. **Variedad:**
    - Ningún resumen ni consejo se repite.
    - Ningún título se repite en más de 2 signos.
    - No reescribas con otras palabras ideas que ya existen.
    - Relee el bloque completo antes de cada lote.

## Comprobación (obligatoria al terminar cada lote de 12 filas)
```bash
cd horoscopo
python3 generar.py --exportar-js ../js/horoscopo-corpus.js
python3 auditar.py --desde 2026-12-01 --dias 365
python3 auditar.py --desde 2028-01-01 --dias 365
python3 auditar.py --desde 2030-06-01 --dias 365
```
Las tres corridas deben decir «errores: ninguno» y «repeticiones: ninguna».
Si marca plantilla, reescribe esas filas desde cero; no cambies solo una palabra.

## Entregable de la ronda (un .zip con la misma estructura de carpetas)
1. `horoscopo/corpus.json` y `js/horoscopo-corpus.js` actualizados.
2. `horoscopo/INVESTIGACION.md` con las escenas nuevas por signo.
3. `RESUMEN.md`, corto, con:
   - La ronda que hiciste.
   - Filas por bloque (antes → después).
   - La salida LITERAL de las tres auditorías.
   - Lo que quedó pendiente.
