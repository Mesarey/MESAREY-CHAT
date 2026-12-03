# Auditoría del Horóscopo de Alaira (30 nov 2026)

> **Actualización del 1 de diciembre de 2026: las recomendaciones de la sección 4 ya se aplicaron.**
> - **Temas:** 12 por signo (antes 8), con temas de dinero, cuerpo, límites y descanso en cada signo.
> - **Semana y Mes:** tienen sus propios textos por elemento: 16 de semana y 12 de mes.
> - **Compatibilidad:** 20 reflexiones por par de elementos, sumadas a las 10 generales.
> - **Calendario astrológico real (2024–2035):** fases lunares con su signo, temporada del Sol y Mercurio retrógrado (`cielo.py`).
> - **Estrellas:** Energía, Amor y Enfoque siguen etiquetas del texto.
> - **Afirmación** visible en Mi día.
> - **8 fechas especiales** de México.
> - **Botón «Me resonó»** en Mi día.
> - **Auditoría de un año:** 0 errores en el corpus y 0 repeticiones. Un tema vuelve como mínimo a los 7 días (11.8 en promedio).
> - **Cómo seguir ampliando:** ver `INSTRUCCIONES_CONTENIDO.md`.


Revisión de todo el contenido en `corpus.json` y de cómo lo usan las pantallas L02, L02.01 (Mi día), L02.02 (Por área), L02.03 (Compatibilidad) y L02.04 (Guardados).

## 1. Inventario actual

Todo el contenido existe en español y en inglés.

| Bloque | Cantidad | Dónde se ve |
|---|---|---|
| Temas por signo (título, resumen, cuerpo, acción, pregunta, afirmación) | 8 × 12 = 96 | Tarjeta de L02, Mi día |
| Tonos por signo | 2 × 12 = 24 | Segunda frase de cada área |
| Lecturas por área | Dinero 12 · Amor 13 · Proyectos 11 · Personal 12 | Por área y su popup, párrafo 2 de Mi día |
| Reflexiones de pareja | 10 | Compatibilidad |
| Explicación por separación zodiacal | 7 | «¿Por qué estos resultados?» |
| Ventanas de tiempo y cierres por periodo | 9 + 3 | Áreas, Mi día |

## 2. Lo que ya está bien (verificado con `auditar.py` y pruebas de la app)

- **Sin repeticiones en un año, probado en tres años distintos:**
  - Hoy, Semana y Mes nunca dicen lo mismo, ni en la lectura principal, ni en las áreas, ni en la compatibilidad.
  - Ningún día repite al anterior, ninguna semana a la anterior y ningún mes al anterior.
- **Variedad:** cada signo recibe 363–365 lecturas diarias distintas al año.
- **Paridad:** la app y `generar.py` dan exactamente el mismo resultado (2,808 casos comparados).
- **Energía coherente con el texto:**
  - Antes, en 1 de cada 4 lecturas la estrella de Energía contradecía al texto (por ejemplo, «tienes energía para arrancar» con 1 estrella).
  - Ahora cada tema lleva su nivel de energía (14 alta, 22 baja, 60 media) y las estrellas lo respetan: 0 contradicciones en 1,325 casos.
- **Sin referencias de tiempo fijas:** se corrigieron 4 frases que decían «esta semana» o «mañana» y que chocaban al leerse en Mes o en Semana.
- **Voz y reglas de contenido:**
  - Lenguaje sencillo, de tú.
  - Sin pronósticos de dinero, sin diagnósticos y sin adivinar lo que siente otra persona.
  - Español con lenguaje incluyente: no hay frases como «estás cansado/cansada».

## 3. Hallazgos que todavía limitan el contenido

1. **Las frases vuelven pronto.** La combinación diaria es nueva cada día, pero un mismo tema regresa cada ~8 días (mínimo 4) y una frase de área cada ~12 (mínimo 7). Un usuario diario lo va a notar en unas dos semanas.
2. **Semana y Mes usan el mismo banco que Hoy.** Son distintos en cada fecha, pero el tono no cambia: una lectura de mes debería hablar de intenciones y procesos largos, no de «diez minutos».
3. **Temas desbalanceados.** De los 96 temas:
   - Emociones: 22. Vínculos: 20. Metas: 19. Creatividad: 13.
   - Cuerpo: 7. Descanso: 6. Límites: 5. **Dinero: 2.**
4. **Amor y Enfoque siguen saliendo al azar.** No contradicen frases explícitas como pasaba con Energía, pero tampoco salen del texto.
5. **Las afirmaciones no se muestran.** Hay 96 afirmaciones escritas que ninguna pantalla usa todavía.
6. **No hay astrología real del calendario.** El modelo usa elemento, modalidad y separación entre signos (astrología tradicional), pero no la temporada solar, la fase lunar ni Mercurio retrógrado. Es lo que más «se siente» astrológico para la gente.
7. **Compatibilidad con poca variedad.** Las 78 parejas comparten 10 reflexiones y 7 explicaciones, sin textos propios por par de elementos (por ejemplo, Fuego + Agua).
8. **Lecturas más cortas que el modelo editorial.** Las áreas tienen 17–28 palabras; el modelo editorial original pide 30–55. Fue a propósito, para que se lea fácil en el teléfono, pero Mi día podría usar versiones un poco más largas.

## 4. Con qué alimentarlo (en orden de impacto)

| # | Qué agregar | Cuánto | Para qué |
|---|---|---|---|
| 1 | **Más temas por signo** | de 8 a 16–24 por signo, en es y en | Que un tema tarde 15–23 días en volver |
| 2 | **Bancos propios de Semana y Mes** | 6 semanales + 6 mensuales por signo | Que el mes hable de intenciones y procesos, no de tareas de diez minutos |
| 3 | **Calendario astrológico real** | Temporada solar (12), fases lunares (4 a 8 textos cada una), Mercurio retrógrado (3–4 veces al año) | Frases como «Luna llena en Géminis: buen momento para cerrar algo». Le da al modelo una base astronómica real |
| 4 | **Textos por par de elementos** | 10 combinaciones (Fuego+Fuego, Fuego+Tierra…) × 3 reflexiones | Compatibilidad más específica |
| 5 | **Balance de temas** | +2 temas de dinero, +1 de cuerpo y +1 de límites por signo | Cubrir lo que la gente busca más (dinero, salud, límites) |
| 6 | **Etiquetas de Amor y Enfoque** | Marcar cada lectura de área con un nivel, como ya se hizo con Energía | Que todas las estrellas sean coherentes con el texto |
| 7 | **Afirmaciones a la vista** | Ya existen 96 | Mostrarlas en Mi día o rotarlas en la L01 |
| 8 | **Fechas especiales de México** | Año Nuevo, 14 de febrero, Día de Muertos, Navidad: 1 texto por signo cada una | Que la app se sienta viva en fechas importantes |
| 9 | **«Me resonó»** | Un botón en cada lectura | Medir qué textos gustan y escribir más de ese estilo |

**Nota sobre la carta natal:** el signo ascendente y la Luna natal necesitan hora y lugar de nacimiento. Hoy la A08 solo pide la fecha. Se podría pedir la hora como dato opcional más adelante.

## 5. Cómo agregar contenido con Codex

1. Pide los textos con el prompt de abajo.
2. Pega las filas en `corpus.json`.
3. Corre `python3 generar.py --exportar-js ../js/horoscopo-corpus.js`.
4. Corre `python3 auditar.py --desde AAAA-MM-DD --dias 365`. Debe terminar con «repeticiones: ninguna».

Prompt sugerido (temas nuevos para un signo):

```
Eres Alaira, guía de la app KURA. Escribe 8 temas nuevos para el signo {SIGNO} ({ELEMENTO}, {MODALIDAD}).
Formato JSON, un objeto por tema: {"es": {"t","r","c","a","p","f"}, "en": {...}, "energia": "alta"|"media"|"baja"}.
t: título de 2 a 6 palabras. r: resumen de 10 a 18 palabras. c: cuerpo de 2 frases (20 a 35 palabras).
a: una acción concreta de 5 a 12 palabras. p: una pregunta para reflexionar. f: una afirmación corta.
Reglas:
- Español de México, de tú, palabras de todos los días, cálido y concreto.
- Sin palabras rebuscadas.
- Sin «hoy», «mañana», «esta semana» ni «este mes»: el texto debe servir para cualquier periodo.
- Sin género gramatical para la persona (no «cansado/cansada»).
- Sin pronósticos ni promesas.
- No atribuyas nada a planetas.
- Dinero: sin inversiones.
- Personal: sin diagnósticos.
- Amor: incluye soltería y no adivines lo que siente otra persona.
- Basa cada tema en un rasgo real del signo.
- No repitas ideas de estos temas que ya existen: {LISTA DE TÍTULOS ACTUALES}.
El inglés es una adaptación natural, no una traducción literal.
```


# Cierre de la Ronda 6 · Lotes y auditorías

## aire-aire

```text
corpus: {'temas por signo': 72, 'semana por elemento': 52, 'mes por elemento': 36, 'lecturas por área': 96} · errores: ninguno
365 días desde 2026-12-01
lecturas diarias distintas por signo: 360 a 365
días hasta repetir el tema de un signo: mínimo 7 · promedio 65.7
días hasta repetir una frase de área: mínimo 7 · promedio 88.5
repeticiones: ninguna
```

```text
corpus: {'temas por signo': 72, 'semana por elemento': 52, 'mes por elemento': 36, 'lecturas por área': 96} · errores: ninguno
365 días desde 2028-01-01
lecturas diarias distintas por signo: 361 a 365
días hasta repetir el tema de un signo: mínimo 7 · promedio 65.8
días hasta repetir una frase de área: mínimo 7 · promedio 87.6
repeticiones: ninguna
```

```text
corpus: {'temas por signo': 72, 'semana por elemento': 52, 'mes por elemento': 36, 'lecturas por área': 96} · errores: ninguno
365 días desde 2030-06-01
lecturas diarias distintas por signo: 364 a 365
días hasta repetir el tema de un signo: mínimo 7 · promedio 66.0
días hasta repetir una frase de área: mínimo 7 · promedio 87.1
repeticiones: ninguna
```

## agua-aire

```text
corpus: {'temas por signo': 72, 'semana por elemento': 52, 'mes por elemento': 36, 'lecturas por área': 96} · errores: ninguno
365 días desde 2026-12-01
lecturas diarias distintas por signo: 360 a 365
días hasta repetir el tema de un signo: mínimo 7 · promedio 65.7
días hasta repetir una frase de área: mínimo 7 · promedio 88.5
repeticiones: ninguna
```

```text
corpus: {'temas por signo': 72, 'semana por elemento': 52, 'mes por elemento': 36, 'lecturas por área': 96} · errores: ninguno
365 días desde 2028-01-01
lecturas diarias distintas por signo: 361 a 365
días hasta repetir el tema de un signo: mínimo 7 · promedio 65.8
días hasta repetir una frase de área: mínimo 7 · promedio 87.6
repeticiones: ninguna
```

```text
corpus: {'temas por signo': 72, 'semana por elemento': 52, 'mes por elemento': 36, 'lecturas por área': 96} · errores: ninguno
365 días desde 2030-06-01
lecturas diarias distintas por signo: 364 a 365
días hasta repetir el tema de un signo: mínimo 7 · promedio 66.0
días hasta repetir una frase de área: mínimo 7 · promedio 87.1
repeticiones: ninguna
```

## agua-agua

```text
corpus: {'temas por signo': 72, 'semana por elemento': 52, 'mes por elemento': 36, 'lecturas por área': 96} · errores: ninguno
365 días desde 2026-12-01
lecturas diarias distintas por signo: 360 a 365
días hasta repetir el tema de un signo: mínimo 7 · promedio 65.7
días hasta repetir una frase de área: mínimo 7 · promedio 88.5
repeticiones: ninguna
```

```text
corpus: {'temas por signo': 72, 'semana por elemento': 52, 'mes por elemento': 36, 'lecturas por área': 96} · errores: ninguno
365 días desde 2028-01-01
lecturas diarias distintas por signo: 361 a 365
días hasta repetir el tema de un signo: mínimo 7 · promedio 65.8
días hasta repetir una frase de área: mínimo 7 · promedio 87.6
repeticiones: ninguna
```

```text
corpus: {'temas por signo': 72, 'semana por elemento': 52, 'mes por elemento': 36, 'lecturas por área': 96} · errores: ninguno
365 días desde 2030-06-01
lecturas diarias distintas por signo: 364 a 365
días hasta repetir el tema de un signo: mínimo 7 · promedio 66.0
días hasta repetir una frase de área: mínimo 7 · promedio 87.1
repeticiones: ninguna
```

## agua-tierra

```text
corpus: {'temas por signo': 72, 'semana por elemento': 52, 'mes por elemento': 36, 'lecturas por área': 96} · errores: ninguno
365 días desde 2026-12-01
lecturas diarias distintas por signo: 360 a 365
días hasta repetir el tema de un signo: mínimo 7 · promedio 65.7
días hasta repetir una frase de área: mínimo 7 · promedio 88.5
repeticiones: ninguna
```

```text
corpus: {'temas por signo': 72, 'semana por elemento': 52, 'mes por elemento': 36, 'lecturas por área': 96} · errores: ninguno
365 días desde 2028-01-01
lecturas diarias distintas por signo: 361 a 365
días hasta repetir el tema de un signo: mínimo 7 · promedio 65.8
días hasta repetir una frase de área: mínimo 7 · promedio 87.6
repeticiones: ninguna
```

```text
corpus: {'temas por signo': 72, 'semana por elemento': 52, 'mes por elemento': 36, 'lecturas por área': 96} · errores: ninguno
365 días desde 2030-06-01
lecturas diarias distintas por signo: 364 a 365
días hasta repetir el tema de un signo: mínimo 7 · promedio 66.0
días hasta repetir una frase de área: mínimo 7 · promedio 87.1
repeticiones: ninguna
```

## Luna, primer lote

```text
corpus: {'temas por signo': 72, 'semana por elemento': 52, 'mes por elemento': 36, 'lecturas por área': 96} · errores: ninguno
365 días desde 2026-12-01
lecturas diarias distintas por signo: 360 a 365
días hasta repetir el tema de un signo: mínimo 7 · promedio 65.7
días hasta repetir una frase de área: mínimo 7 · promedio 88.5
repeticiones: ninguna
```

```text
corpus: {'temas por signo': 72, 'semana por elemento': 52, 'mes por elemento': 36, 'lecturas por área': 96} · errores: ninguno
365 días desde 2028-01-01
lecturas diarias distintas por signo: 361 a 365
días hasta repetir el tema de un signo: mínimo 7 · promedio 65.8
días hasta repetir una frase de área: mínimo 7 · promedio 87.6
repeticiones: ninguna
```

```text
corpus: {'temas por signo': 72, 'semana por elemento': 52, 'mes por elemento': 36, 'lecturas por área': 96} · errores: ninguno
365 días desde 2030-06-01
lecturas diarias distintas por signo: 364 a 365
días hasta repetir el tema de un signo: mínimo 7 · promedio 66.0
días hasta repetir una frase de área: mínimo 7 · promedio 87.1
repeticiones: ninguna
```

## Luna, segundo lote

```text
corpus: {'temas por signo': 72, 'semana por elemento': 52, 'mes por elemento': 36, 'lecturas por área': 96} · errores: ninguno
365 días desde 2026-12-01
lecturas diarias distintas por signo: 360 a 365
días hasta repetir el tema de un signo: mínimo 7 · promedio 65.7
días hasta repetir una frase de área: mínimo 7 · promedio 88.5
repeticiones: ninguna
```

```text
corpus: {'temas por signo': 72, 'semana por elemento': 52, 'mes por elemento': 36, 'lecturas por área': 96} · errores: ninguno
365 días desde 2028-01-01
lecturas diarias distintas por signo: 361 a 365
días hasta repetir el tema de un signo: mínimo 7 · promedio 65.8
días hasta repetir una frase de área: mínimo 7 · promedio 87.6
repeticiones: ninguna
```

```text
corpus: {'temas por signo': 72, 'semana por elemento': 52, 'mes por elemento': 36, 'lecturas por área': 96} · errores: ninguno
365 días desde 2030-06-01
lecturas diarias distintas por signo: 364 a 365
días hasta repetir el tema de un signo: mínimo 7 · promedio 66.0
días hasta repetir una frase de área: mínimo 7 · promedio 87.1
repeticiones: ninguna
```

## Mercurio

```text
corpus: {'temas por signo': 72, 'semana por elemento': 52, 'mes por elemento': 36, 'lecturas por área': 96} · errores: ninguno
365 días desde 2026-12-01
lecturas diarias distintas por signo: 360 a 365
días hasta repetir el tema de un signo: mínimo 7 · promedio 65.7
días hasta repetir una frase de área: mínimo 7 · promedio 88.5
repeticiones: ninguna
```

```text
corpus: {'temas por signo': 72, 'semana por elemento': 52, 'mes por elemento': 36, 'lecturas por área': 96} · errores: ninguno
365 días desde 2028-01-01
lecturas diarias distintas por signo: 361 a 365
días hasta repetir el tema de un signo: mínimo 7 · promedio 65.8
días hasta repetir una frase de área: mínimo 7 · promedio 87.6
repeticiones: ninguna
```

```text
corpus: {'temas por signo': 72, 'semana por elemento': 52, 'mes por elemento': 36, 'lecturas por área': 96} · errores: ninguno
365 días desde 2030-06-01
lecturas diarias distintas por signo: 364 a 365
días hasta repetir el tema de un signo: mínimo 7 · promedio 66.0
días hasta repetir una frase de área: mínimo 7 · promedio 87.1
repeticiones: ninguna
```

## Fechas especiales

```text
corpus: {'temas por signo': 72, 'semana por elemento': 52, 'mes por elemento': 36, 'lecturas por área': 96} · errores: ninguno
365 días desde 2026-12-01
lecturas diarias distintas por signo: 360 a 365
días hasta repetir el tema de un signo: mínimo 7 · promedio 65.7
días hasta repetir una frase de área: mínimo 7 · promedio 88.5
repeticiones: ninguna
```

```text
corpus: {'temas por signo': 72, 'semana por elemento': 52, 'mes por elemento': 36, 'lecturas por área': 96} · errores: ninguno
365 días desde 2028-01-01
lecturas diarias distintas por signo: 361 a 365
días hasta repetir el tema de un signo: mínimo 7 · promedio 65.8
días hasta repetir una frase de área: mínimo 7 · promedio 87.6
repeticiones: ninguna
```

```text
corpus: {'temas por signo': 72, 'semana por elemento': 52, 'mes por elemento': 36, 'lecturas por área': 96} · errores: ninguno
365 días desde 2030-06-01
lecturas diarias distintas por signo: 364 a 365
días hasta repetir el tema de un signo: mínimo 7 · promedio 66.0
días hasta repetir una frase de área: mínimo 7 · promedio 87.1
repeticiones: ninguna
```

