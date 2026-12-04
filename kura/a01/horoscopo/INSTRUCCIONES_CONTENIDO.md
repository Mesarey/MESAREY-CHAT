> ⚠️ **Estilo vigente: `CODEX_REESCRITURA_V3.md`** (horóscopo clásico: pronóstico + consejo de vida, sin escenas con objetos). Donde esta guía diga «sin promesas ni predicciones», manda la v3 (pronósticos positivos permitidos, con los límites de su sección 2). Verifica con `python3 auditar.py --estilo`.

# Cómo alimentar el Horóscopo de Alaira

Guía para ampliar el contenido con Codex (o a mano) sin tocar el código de la app. Todo el texto vive en un solo archivo, `horoscopo/corpus.json`, en español (es-MX) y en inglés.

---

## 1. Flujo de trabajo (siempre igual)

1. **Generar:** pide los textos nuevos con el prompt del bloque que quieras ampliar (sección 4).
2. **Pegar:** agrega las filas nuevas al final de su lista en `corpus.json`. Nunca borres ni reordenes filas que ya existen: la rotación depende del orden. Para cambiar un texto publicado, edítalo en su lugar y sube `version`.
3. **Exportar a la app:**
   ```bash
   cd kura/a01/horoscopo
   python3 generar.py --exportar-js ../js/horoscopo-corpus.js
   ```
4. **Auditar.** Debe terminar con «errores: ninguno» y «repeticiones: ninguna», y salir con código 0:
   ```bash
   python3 auditar.py --desde 2026-12-01 --dias 365
   ```
5. **Revisar en el KURA Visor** con «Horóscopo · viaje en el tiempo»: avanza días, semanas y meses y lee.
6. **Subir la versión:** si cambiaste textos ya publicados, sube `"version"` en `corpus.json`. Los guardados conservan su copia.

Cuando termine 2035, regenera el calendario del cielo:
```bash
python3 cielo.py --desde 2024 --hasta 2045
```
Luego exporta (paso 3).

---

## 2. Voz de Alaira: reglas para TODO texto

- **Persona y registro:** de tú, cálida, cercana y concreta. Alaira acompaña; no adivina ni sermonea.
- **Palabras de todos los días.** Nada de «vibración», «manifestar», «energía cósmica», «portal», «chakra», «karma», «el universo te…», «destino».
- **Una acción pequeña y realista** en cada texto, que se pueda hacer sin dinero ni equipo especial.
- **Sin género gramatical para la persona.**
  - No: «estás cansado», «eres generoso», «lista para».
  - Sí: «sientes cansancio», «das mucho de ti», «con ganas de».
- **Sin fechas fijas:** nada de «hoy», «mañana», «esta noche» en los temas del día ni en las áreas. Solo los bancos de Semana y Mes pueden decir «esta semana» o «este mes».
- **Sin promesas ni predicciones:** no «vas a recibir dinero» ni «conocerás a alguien». Sí «buen momento para…», «te puede ayudar…».
- **Sin atribuir nada a planetas en los temas.** El cielo real va en su propio bloque (`cielo`).
- **Por área:**
  - **Dinero:** organización cotidiana, nunca inversiones, criptomonedas, préstamos ni consejos financieros.
  - **Amor:** incluye soltería, amistad y familia. Nunca adivines lo que siente otra persona.
  - **Personal y cuerpo:** pausas, hábitos y límites, sin diagnosticar ni hablar de enfermedades o medicamentos.
- **Basado en el signo:** cada tema debe salir de un rasgo real del signo. Usa la tabla de la sección 5.
- **Inglés:** adaptación natural, no traducción literal. Mismo sentido, mismo largo aproximado.

---

## 3. Estructura de `corpus.json`

| Clave | Qué es | Formato de cada fila | Dónde se ve |
|---|---|---|---|
| `signos[i].temas` | Temas del día por signo (hoy 12) | `{ "es": {t,r,c,a,p,f}, "en": {…}, "energia", "amor", "enfoque" }` | Tarjeta de la L02 (Hoy), Mi día |
| `signos[i].tonos` | Frase con el estilo del signo | `{ "es": [2 frases], "en": [2] }`, en minúscula, terminan en punto | Segunda frase de cada área |
| `semana.{fuego\|tierra\|aire\|agua}` | Temas de la semana por elemento | igual que `temas` | L02 y Mi día (Semana) |
| `mes.{elemento}` | Temas del mes por elemento | igual que `temas` | L02 y Mi día (Mes) |
| `areas.{dinero\|amor\|proyectos\|personal}` | Lecturas por área | `{ "es": [resumen, lectura, consejo], "en": […] }` | Por área y su popup, Mi día |
| `parElementos.{agua-aire…}` | Compatibilidad por par de elementos (orden alfabético) | `{ "es": [resumen, lectura, consejo], "en": […] }` | Compatibilidad |
| `pareja` | Reflexiones generales de pareja | igual que `parElementos` | Compatibilidad |
| `separacion` | Explicación por distancia entre signos (0 a 6) | `{ "es": "…", "en": "…" }`, exactamente 7 | «¿Por qué estos resultados?» |
| `cielo.luna.{nueva\|creciente\|llena\|menguante}` | Texto de cada fase lunar | `{ "es": [título, texto], "en": […] }` | Línea del cielo, Mi día |
| `cielo.temporada.{signo}` | Temporada del Sol | `{ "es": [título, texto], "en": […] }`, una por signo | Línea del cielo, Mi día |
| `cielo.mercurio` | Mercurio retrógrado | `{ "es": [título, texto], "en": […] }` | Línea del cielo, Mi día |
| `especiales.{MM-DD}` | Fechas especiales internacionales (Año nuevo, Navidad, Día de la Mujer…); `region: "norte"` solo para estaciones del hemisferio norte | `{ "es": [título, texto], "en": […] }` | Tarjeta de la L02 y Mi día ese día |
| `calendario` | Lunas y Mercurio retrógrado **calculados** | lo escribe `cielo.py`; no se edita a mano | — |

**Campos de un tema:**
- `t`: título de 2 a 6 palabras.
- `r`: resumen de 10 a 18 palabras. Es lo que se ve en la tarjeta.
- `c`: cuerpo de 2 frases, 20 a 35 palabras.
- `a`: acción concreta de 5 a 12 palabras. Es el «Consejo».
- `p`: pregunta para reflexionar.
- `f`: afirmación corta, en primera persona.

**Etiquetas:** hacen que las estrellas no contradigan al texto.
- `energia`: `alta` (impulso, movimiento, retos) → 4–5 estrellas · `baja` (pausa, descanso, calma) → 2–3 · `media` → 2–5.
- `amor`: `alto` (habla de vínculos o de alguien) → 4–5 · `medio` → 1–5.
- `enfoque`: `alto` (metas, terminar, ordenar) → 4–5 · `bajo` (descanso) → 2–3 · `medio` → 2–5.

**Largo de las áreas:**
- `resumen`: 5 a 12 palabras.
- `lectura`: 2 frases, 18 a 35 palabras.
- `consejo`: 5 a 10 palabras.

---

## 4. Prompts listos para Codex

Antes de cada prompt, pásale a Codex la lista de títulos o resúmenes que ya existen en ese bloque, para que no repita ideas.

### 4.1 Temas del día (por signo)
```
Eres Alaira, guía de la app KURA. Escribe {N} temas nuevos para {SIGNO} ({ELEMENTO}, {MODALIDAD}).
Rasgos del signo: {RASGOS de la sección 5}.
Equilibra los temas: al menos uno de dinero cotidiano, uno de cuerpo, uno de vínculos, uno de límites y uno de descanso.
Devuelve SOLO un arreglo JSON. Cada elemento:
{"es":{"t","r","c","a","p","f"},"en":{"t","r","c","a","p","f"},"energia":"alta|media|baja","amor":"alto|medio","enfoque":"alto|medio|bajo"}
t 2–6 palabras · r 10–18 · c 2 frases de 20–35 palabras · a acción de 5–12 · p pregunta · f afirmación en primera persona.
Reglas: español neutro latinoamericano (sin modismos ni fechas de un solo país), de tú, palabras sencillas, sin género para la persona, sin «hoy/mañana/esta semana/este mes»,
sin promesas ni predicciones, sin planetas, dinero sin inversiones, sin diagnósticos, amor incluye soltería y no adivina
lo que siente otra persona. El inglés es una adaptación natural. No repitas estas ideas: {TÍTULOS EXISTENTES}.
```

### 4.2 Semana o Mes (por elemento)
```
Eres Alaira. Escribe {N} temas de {SEMANA|MES} para los signos de {ELEMENTO} ({SIGNOS}).
Una semana habla de un objetivo para siete días, ritmo y convivencia; un mes, de procesos largos, hábitos e intenciones.
Mismo formato JSON y reglas que los temas del día, pero aquí SÍ puedes decir «esta semana» / «este mes».
No repitas: {TÍTULOS EXISTENTES}.
```

### 4.3 Lecturas por área
```
Eres Alaira. Escribe {N} lecturas nuevas del área {DINERO|AMOR|PROYECTOS|PERSONAL}.
Devuelve SOLO un arreglo JSON: [{"es":[resumen, lectura, consejo], "en":[resumen, lectura, consejo]}].
resumen 5–12 palabras · lectura 2 frases de 18–35 palabras · consejo accionable de 5–10 palabras.
Sirven para cualquier signo y cualquier periodo: sin fechas fijas. Reglas de voz de Alaira (sin promesas, sin género, sencillo).
No repitas: {RESÚMENES EXISTENTES}.
```

### 4.4 Compatibilidad por par de elementos
```
Eres Alaira. Escribe {N} reflexiones para una relación entre {ELEMENTO A} y {ELEMENTO B}.
Sirven para pareja, amistad o familia. Hablan de cómo se complementan y qué cuidar, en plural («ustedes»).
Devuelve SOLO JSON: [{"es":[resumen, lectura, consejo], "en":[…]}]. resumen 3–8 palabras · lectura 2 frases · consejo 5–10 palabras.
Nunca digas que una relación va a funcionar o a fracasar.
```

### 4.5 Cielo y fechas especiales
```
Eres Alaira. Escribe {N} textos nuevos para {LUNA NUEVA|CUARTO CRECIENTE|LUNA LLENA|CUARTO MENGUANTE|MERCURIO RETRÓGRADO|TEMPORADA DE X|FECHA ESPECIAL}.
Formato: {"es":[título, texto de 8 a 16 palabras], "en":[…]}. Explica qué conviene hacer en esa fase, en lenguaje sencillo.
Sin miedo ni amenazas: Mercurio retrógrado invita a revisar y tener paciencia, no «todo sale mal».
```

---

## 5. Rasgos de cada signo (base astrológica para escribir)

| Signo | Elemento · modalidad | Fortalezas | Lo que le cuesta |
|---|---|---|---|
| Aries | Fuego · cardinal | iniciativa, valentía, energía | paciencia, terminar, escuchar |
| Tauro | Tierra · fijo | constancia, calma, disfrute | cambios, soltar, flexibilidad |
| Géminis | Aire · mutable | curiosidad, palabra, ideas | enfocarse, terminar, descansar la mente |
| Cáncer | Agua · cardinal | cuidado, hogar, intuición | pedir, soltar el pasado, no cargar a otros |
| Leo | Fuego · fijo | creatividad, generosidad, alegría | delegar, recibir, no necesitar aprobación |
| Virgo | Tierra · mutable | orden, servicio, detalle | perfeccionismo, descansar sin culpa |
| Libra | Aire · cardinal | equilibrio, acuerdos, belleza | decidir, decir lo que prefiere, el conflicto |
| Escorpio | Agua · fijo | profundidad, intuición, lealtad | confiar, soltar rencores, abrirse |
| Sagitario | Fuego · mutable | optimismo, aprender, explorar | prometer de más, terminar, el tacto |
| Capricornio | Tierra · cardinal | metas, disciplina, responsabilidad | descansar, mostrar emociones, pedir ayuda |
| Acuario | Aire · fijo | ideas nuevas, comunidad, libertad | conectar emocionalmente, aceptar ayuda |
| Piscis | Agua · mutable | empatía, imaginación, sensibilidad | límites, aterrizar, separar emociones ajenas |

---

## 6. Metas de contenido (para que no se sienta repetido)

| Bloque | Hoy | Meta recomendada | Efecto |
|---|---|---|---|
| Temas por signo | 12 | 24 | Un tema vuelve cada ~23 días en vez de ~12 |
| Semana por elemento | 4 | 8 | Una semana vuelve cada ~2 meses |
| Mes por elemento | 3 | 12 | Un mes no se repite en el año |
| Lecturas por área | 11–13 | 24 | Una frase de área vuelve cada ~3 semanas |
| Compatibilidad por par de elementos | 2 | 6 | Reflexiones más específicas |
| Luna (por fase) | 2 | 6 | Más variedad en el cielo |
| Fechas especiales | 8 | 15 | Añadir, por ejemplo: Día de las Madres (10-05), Día del Padre, inicio de primavera (20-03), Día de la Tierra (22-04) |

`auditar.py` reporta cada cuántos días vuelve un tema y una frase de área. Úsalo para ver el efecto de lo que agregas.

---

## 7. Qué NO hacer

- No cambies el orden de las filas existentes ni borres filas: cambia lo que la gente ya vio y rompe los guardados.
- No edites `js/horoscopo-corpus.js` a mano: se genera.
- No escribas porcentajes ni estrellas en los textos: los calcula el modelo.
- No agregues datos de planetas a mano: el calendario lo calcula `cielo.py` (Meeus para la Luna, elementos keplerianos de JPL para Mercurio).
