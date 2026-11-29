# L01 «Hoy con Alaira» — Especificación de efectos de sonido del HUD

- **Estado:** borrador para revisión de audio-director
- **Alcance:** 8 eventos de interfaz de la pantalla L01 que hoy usan sonidos genéricos (`tap`, `toggle`, `start`) o ninguno
- **Dirección (del product owner; no existe sound bible):** «HUD moderno, futurista, corto y smooth, tipo Genshin Impact». Tonos de cristal y vidrio suaves, brillo aireado, transitorios de campanilla delicados, magia cálida pero moderna. Nunca ásperos, fuertes ni caricaturescos. Se oyen muy a menudo en el móvil.
- **Mundo:** fantasía celeste. Alaira (guía), castillos de cristal flotando sobre las nubes, escenas de noche, amanecer, día y hora dorada, una estrella 3D dorada y el orbe de cristal del «Ritual».

---

## 0. Lo que ya existe en el código (y gobierna esta especificación)

| Tema | Estado actual (`kura/a01/js/audio.js`, `js/config.js`, `js/l01-hoy.js`) | Qué implica para esta especificación |
|---|---|---|
| Referencia de nivel | `sfxLevels` iguala todos los efectos a un **pico de corto plazo ≈ −24 dBFS** (ventanas de ~43 ms, medido con `audio._measure(nombre)`). `tap` está en ese nivel. | "dB vs tap" en este documento significa: **pico de corto plazo medido = −24 dBFS + desplazamiento**. Ejemplo: −4 dB vs tap → medir ≈ −28 dBFS. |
| `tap` (referencia) | Sintetizado: campana sinusoidal en Sol6 (NOTE 91, ≈ 1568 Hz) + Re7 a 12 ms, decaimiento de 350 ms, envío a reverb de 0.35. | Los sonidos nuevos comparten ese centro tonal (Sol / Re) para que convivan con los taps que siguen sonando en la misma pantalla. |
| Reverb | **Solo los sonidos sintetizados pasan por la reverb.** Los archivos se reproducen secos: `s.connect(out(1, 0))`, envío = 0. | **Conflicto con el brief** ("played through a reverb send"). Ver §6 y CONCERNS. |
| Variaciones / pitch / cooldown | `playSfx` reproduce un archivo fijo por clave, sin variación de pitch, sin round-robin, sin cooldown y sin límite de voces. | Los valores de pitch, variaciones y concurrencia de esta especificación necesitan ganchos que hoy no existen (§8). Mientras no existan, cada evento funciona con un solo archivo y sin variación. |
| Asignaciones actuales en L01 | Pestañas inactivas → `tap` + toast «próximamente». Pestaña activa (`hoy`) → **sin sonido y sin cambio visual**. Orbe → `tap` + `scene.glow()`. Guardar → `start` (empezar.wav de A06). Quitar favorito → `toggle`. Ocultar → `toggle`. Deshacer → `tap`. «Comenzar» del ritual → `start` + glow + toast «llega en la próxima fase»; con «Ritual de los mundos» → `decline`. | Cada evento nuevo **sustituye** a la llamada actual; no se suma encima (evita doble transitorio). |
| Convención de nombres | Claves en camelCase (`entrarMundo`, `closeLegal`); archivos en español, kebab-case (`entrar-mundo.wav`, `cerrar-aviso.wav`). | Se respeta: claves = ids de evento en camelCase; archivos `l01-<sustantivo>-<acción>.wav` en español. |

**Nota sobre el botón del ritual:** el brief dice «Empezar», pero el botón de la hoja dice **«Comenzar»** (`l01Comenzar`). El evento se llama `ritualStart` y el archivo `l01-ritual-comenzar.wav` para no confundirse con `start` / `empezar.wav` (A06), que ya existe.

---

## 1. Paleta común (aplica a los 8 eventos)

- **Materiales:** cristal fino, vidrio soplado, cuenco de cuarzo pequeño, campanillas de cristal, brillo granular aireado ("shimmer"), soplos de aire filtrado. Sin madera, metal duro, plástico, sintetizadores de onda cuadrada ni "boings".
- **Centro tonal:** pentatónica de Sol mayor (Sol, La, Si, Re, Mi), alineada con el `tap` actual (Sol6 / Re7). Los sonidos con altura definida deben caer en esas notas. *(Propuesta; la confirmación de la tonalidad respecto a la música de L01 corresponde a audio-director.)*
- **Rango de frecuencias:** cuerpo principal entre **1.2 y 6 kHz**; brillo hasta ~10 kHz con nivel bajo. Paso alto a **180 Hz** en todos (los altavoces del móvil no reproducen debajo y solo ensucia). Solo `ritualOpen` y `ritualStart` pueden tener un "cuerpo" suave en 250–500 Hz.
- **Dureza:** sin resonancias estrechas en 2.5–4.5 kHz (zona de máxima sensibilidad del oído; ahí un cristal se vuelve chillón en un altavoz pequeño). Sin contenido fuerte por encima de 10 kHz.
- **Envolvente:** ataque de 2–8 ms (nunca 0 ms con clic), cola que cae a silencio digital. **Silencio inicial ≤ 5 ms** en el archivo: la latencia se nota en un toque.
- **Formato de entrega:** WAV, 44.1 kHz, 24 bits (16 aceptable). Mono para los eventos frecuentes; estéreo estrecho permitido solo en `ritualOpen` y `ritualStart` (compatible con mono). Pico del archivo ≤ −1 dBTP. No hace falta normalizar a un valor exacto: `sfxLevels` compensa, pero conviene entregar los 8 archivos a un nivel similar para que los ajustes queden cerca de 0.
- **Espacialización:** no aplica. Son sonidos de interfaz 2D, no posicionales: sin atenuación por distancia, sin rolloff de volumen ni de agudos, centrados.
- **Prompts para el generador:** se escriben en inglés. A todos se les puede añadir el sufijo común: *"Clean UI sound, no music, no voice, no background noise, no long reverb."*

---

## 2. Eventos

### 2.1 `menuTab` — tocar una pestaña del menú inferior (Mundos, Camino, Biblioteca, Perfil)

| Campo | Valor |
|---|---|
| Disparador | `click` en un botón de `.l01-menu` cuyo `data-tab` **no** es la pestaña activa. Sustituye al `sfx('tap')` actual. |
| Intención emocional | "Me muevo con ligereza." Respuesta inmediata, casi táctil; nunca debe cansar. Es el sonido más repetido de la app. |
| Prompt (EN) | *"A tiny, soft glass tick: a single small crystal bead lightly tapped, with a faint airy shimmer of high harmonics on top. Instant 3 ms attack, no pitch movement, clean 70 ms decay into silence, very dry."* |
| Duración objetivo | **90 ms** (rango 70–110 ms, incluida la cola) |
| Pico vs tap | **−4 dB** (medir ≈ −28 dBFS) |
| Pitch aleatorio | **±40 cents** por reproducción |
| Variaciones | **3** (`l01-menu.wav`, `l01-menu-b.wav`, `l01-menu-c.wav`): mismo material y nivel, distinto golpe. Round-robin aleatorio sin repetir la anterior. |
| Concurrencia / cooldown | 1 voz (grupo `menu`). Un toque nuevo corta el anterior con fundido de 10 ms. Cooldown de 50 ms (ignora rebotes de doble disparo). |
| Reverb | Envío bajo: **0.20** (si existe el gancho, §6) |

Alternativa descartada: una nota distinta por pestaña (cinco notas de la pentatónica). Ayuda a memorizar el menú, pero al recorrer pestañas suena a melodía y se vuelve "juguete". Se puede retomar si audio-director lo quiere.

### 2.2 `menuTabActive` — tocar la pestaña en la que ya estás (Hoy)

**Decisión: archivo propio, más corto, más grave y más suave que `menuTab`.**
Motivo: el motor no puede filtrar ni bajar el pitch por llamada, y bajar solo el volumen de `menuTab` daría el mismo carácter "voy a otro lado", cuando aquí el mensaje es "ya estás aquí". Un tick más cerrado y grave comunica "confirmado, sin cambio". Puede derivarse de `l01-menu.wav` en edición (−2 semitonos, paso bajo a ~5 kHz, cola recortada) para que suenen de la misma familia.

| Campo | Valor |
|---|---|
| Disparador | `click` en la pestaña con `aria-current="page"` (hoy `hoy`, que ahora hace `return` sin sonido). |
| Intención emocional | "Ya estás aquí." Asentimiento discreto, casi imperceptible. |
| Prompt (EN) | *"An extremely soft, muted glass tick, like a fingertip touching a thick crystal pane; rounded and slightly lower, with the high shimmer filtered away. 4 ms attack, no pitch movement, 50 ms decay, completely dry."* |
| Duración objetivo | **60 ms** (rango 50–70 ms) |
| Pico vs tap | **−9 dB** (medir ≈ −33 dBFS) |
| Pitch aleatorio | **±20 cents** |
| Variaciones | **1** (es poco frecuente y casi inaudible; la variación no aporta) |
| Concurrencia / cooldown | Comparte el grupo `menu` con `menuTab` (1 voz). Cooldown de **250 ms**: los toques repetidos sobre la misma pestaña no deben "tamborilear". |
| Reverb | **0** (seco; un tick de confirmación no debe "abrirse") |

Ver **Accesibilidad §7**: este evento hoy no tiene cambio visual.

### 2.3 `ritualOpen` — tocar el orbe de cristal del Ritual (abre «Elige tu ritual»)

| Campo | Valor |
|---|---|
| Disparador | `click` en `#cta-l01`, junto a `scene.glow()` y `rd.showModal()`. Sustituye al `sfx('tap')` actual. |
| Intención emocional | El momento protagonista de la pantalla: "algo se despierta para mí". Asombro sereno, invitación; mágico pero contenido, nunca una fanfarria. |
| Prompt (EN) | *"A small crystal orb softly struck and left to resonate: a warm glass-bowl tone on G with a gentle bell transient, followed by a rising airy shimmer of tiny glass sparkles that climbs about an octave and blooms open. 5 ms attack, resonance swells slightly around 200 ms, shimmer rises then fades smoothly into silence by 800 ms."* |
| Duración objetivo | **750 ms** (rango 600–900 ms) |
| Pico vs tap | **+1 dB** (medir ≈ −23 dBFS). Al durar más se percibe más fuerte que el tap aunque el pico sea casi igual; no subir más. |
| Pitch aleatorio | **±15 cents** (es tonal y largo: más variación desafina contra la música) |
| Variaciones | **2**, alternadas en round-robin. Misma nota base; varía la textura del brillo. Se oye pocas veces por sesión. |
| Concurrencia / cooldown | 1 voz. Cooldown de **800 ms** (si la hoja se cierra y se vuelve a abrir rápido, no se apilan dos resonancias). Si llega antes del cooldown: se omite el sonido y la animación sigue. |
| Reverb | **0.35** (igual que el tap sintetizado: comparte el espacio de la app) |
| Estéreo | Permitido, estrecho: el brillo puede abrirse un poco a los lados; el golpe va al centro. |

### 2.4 `ritualStart` — confirmar «Comenzar» en la hoja del ritual

| Campo | Valor |
|---|---|
| Disparador | `close` de `#ritual-hoja` con `returnValue === 'start'` **y** ritual `alaira` seleccionado. Sustituye a `sfx('start')`. Con `mundos` (KURA PASS) se mantiene `decline`: no se cambia aquí. |
| Intención emocional | "Empieza." Un florecer breve de luz: impulso y apertura, sin solemnidad. |
| Prompt (EN) | *"A brief bloom of light: a soft upward whoosh of filtered air that opens into a bright, warm glass chord (G and D) with a quick sparkle on top. 30 ms fade-in swell, the chord peaks at about 150 ms, then a smooth airy tail that fades out by 500 ms."* |
| Duración objetivo | **500 ms** (rango 450–600 ms) |
| Pico vs tap | **0 dB** (medir ≈ −24 dBFS) |
| Pitch aleatorio | **±15 cents** |
| Variaciones | **1** |
| Concurrencia / cooldown | 1 voz, cooldown de 600 ms. Corta con fundido de 80 ms la cola de `ritualOpen` si todavía suena (no deben solaparse dos acordes). |
| Reverb | **0.35** |
| Estéreo | Permitido, estrecho. |

### 2.5 `affirmationSave` — guardar la afirmación como favorita (la estrella se vuelve dorada)

| Campo | Valor |
|---|---|
| Disparador | `click` en `#l01-guardar` cuando pasa a `aria-pressed="true"`. Sustituye a `sfx('start')` (que reutiliza el sonido de A06). |
| Intención emocional | Recompensa: "esto es mío, vale la pena". Brillante y ascendente, un pequeño destello dorado. |
| Prompt (EN) | *"A bright rewarding sparkle: three quick ascending glass chime notes (G, B, D, about 40 ms apart) with a light golden shimmer trailing upward. Crisp 3 ms attacks, gentle and sweet rather than piercing, shimmer decays smoothly by 400 ms."* |
| Duración objetivo | **400 ms** (rango 350–450 ms) |
| Pico vs tap | **−1 dB** (medir ≈ −25 dBFS) |
| Pitch aleatorio | **±20 cents** (el arpegio ya da movimiento; más variación lo desafina) |
| Variaciones | **2**, round-robin. Mismo arpegio; varía el timbre del brillo. |
| Concurrencia / cooldown | Grupo `favorito` (con `affirmationUnsave`), 1 voz: el evento nuevo corta el anterior con fundido de 30 ms. Sin cooldown: cada toque cambia el estado visual y debe oírse su respuesta. |
| Reverb | **0.30** |

### 2.6 `affirmationUnsave` — quitar de favoritos

| Campo | Valor |
|---|---|
| Disparador | `click` en `#l01-guardar` cuando pasa a `aria-pressed="false"`. Sustituye a `sfx('toggle')`. |
| Intención emocional | Neutral y amable: "de acuerdo, quitado". Ni castigo ni pérdida. |
| Prompt (EN) | *"A soft descending pair of glass chime notes (D down to B, about 50 ms apart), quieter and rounder than a reward sound, with almost no shimmer. 4 ms attacks, mellow tone, smooth fade into silence by 280 ms."* |
| Duración objetivo | **280 ms** (rango 250–300 ms) |
| Pico vs tap | **−5 dB** (medir ≈ −29 dBFS) |
| Pitch aleatorio | **±20 cents** |
| Variaciones | **1** |
| Concurrencia / cooldown | Grupo `favorito`, ver 2.5. |
| Reverb | **0.20** |

Nota de diseño: el intervalo descendente acaba en Si (tercera de Sol), no en una nota "triste"; así no suena a error.

### 2.7 `affirmationRemove` — la «×» oculta la afirmación

| Campo | Valor |
|---|---|
| Disparador | `click` en `#l01-ocultar` (aparece la barra «Afirmación oculta · Deshacer»). Sustituye a `sfx('toggle')`. |
| Intención emocional | "Fuera, sin drama." Soltar algo al viento. Ligero y aireado; **no** negativo, **no** de error (no debe parecerse a `decline` / `falta-dato.wav`). |
| Prompt (EN) | *"A soft airy dismiss: a short breath of filtered air sweeping downward from bright to mellow, with a faint glassy glint at the very start. 5 ms attack, gentle downward filter sweep, no low thump, fades out smoothly by 280 ms."* |
| Duración objetivo | **280 ms** (rango 250–320 ms). Debe acabar antes de que entre la frase nueva (cambio de texto a los 260 ms). |
| Pico vs tap | **−4 dB** (medir ≈ −28 dBFS) |
| Pitch aleatorio | **±50 cents** (es ruido filtrado, casi sin altura: tolera más variación) |
| Variaciones | **2**, round-robin. |
| Concurrencia / cooldown | Grupo `ocultar` (con `affirmationUndo`), 1 voz, el nuevo corta al anterior con fundido de 30 ms. Cooldown de 150 ms. |
| Reverb | **0.25** |

### 2.8 `affirmationUndo` — «Deshacer» la recupera

| Campo | Valor |
|---|---|
| Disparador | `click` en `#l01-deshacer-btn`. Sustituye a `sfx('tap')`. |
| Intención emocional | "Vuelve." Recuperar con naturalidad: el gesto inverso al de ocultar. |
| Prompt (EN) | *"A short airy swell rising upward from mellow to bright, like a breath drawn back in, landing on a single tiny glass glint at the end. 40 ms fade-in, upward filter sweep, small soft chime at about 200 ms, quick clean fade by 250 ms."* |
| Duración objetivo | **250 ms** (rango 220–280 ms) |
| Pico vs tap | **−5 dB** (medir ≈ −29 dBFS) |
| Pitch aleatorio | **±40 cents** |
| Variaciones | **1** |
| Concurrencia / cooldown | Grupo `ocultar`, ver 2.7. Cooldown de 150 ms. |
| Reverb | **0.25** |

Decisión sobre el "reverso": **no** usar el archivo de `affirmationRemove` invertido tal cual. Un reverso pone el destello al final con un ataque de reverb invertido que "succiona" y llega tarde respecto al toque. Se pide un sonido propio con la misma forma espejo (sube en vez de bajar) y un destello pequeño de llegada. Si se prefiere derivarlo del reverso, recortarlo a ≤ 250 ms y suavizar los primeros 40 ms.

---

## 3. Resumen de valores

| Evento | Duración | Pico vs tap | Pico medido objetivo | Pitch | Variaciones | Grupo / voces | Cooldown | Envío reverb |
|---|---|---|---|---|---|---|---|---|
| `menuTab` | 90 ms | −4 dB | ≈ −28 dBFS | ±40 c | 3 | `menu` / 1 | 50 ms | 0.20 |
| `menuTabActive` | 60 ms | −9 dB | ≈ −33 dBFS | ±20 c | 1 | `menu` / 1 | 250 ms | 0 |
| `ritualOpen` | 750 ms | +1 dB | ≈ −23 dBFS | ±15 c | 2 | propio / 1 | 800 ms | 0.35 |
| `ritualStart` | 500 ms | 0 dB | ≈ −24 dBFS | ±15 c | 1 | propio / 1 | 600 ms | 0.35 |
| `affirmationSave` | 400 ms | −1 dB | ≈ −25 dBFS | ±20 c | 2 | `favorito` / 1 | — | 0.30 |
| `affirmationUnsave` | 280 ms | −5 dB | ≈ −29 dBFS | ±20 c | 1 | `favorito` / 1 | — | 0.20 |
| `affirmationRemove` | 280 ms | −4 dB | ≈ −28 dBFS | ±50 c | 2 | `ocultar` / 1 | 150 ms | 0.25 |
| `affirmationUndo` | 250 ms | −5 dB | ≈ −29 dBFS | ±40 c | 1 | `ocultar` / 1 | 150 ms | 0.25 |

Jerarquía resultante: el orbe y el comienzo del ritual son lo único que llega al nivel del tap; la recompensa de guardar queda justo debajo; todo lo de navegación y gestión queda claramente por debajo. Lo más frecuente es lo más bajo y lo más corto.

---

## 4. Tabla de nombres

Convención: clave = id del evento (camelCase, como las claves actuales de `sfxFiles`); archivo = `audio/sfx/l01-<sustantivo>-<acción>.wav` en español kebab-case, como los archivos existentes. Las variaciones llevan sufijo `-b`, `-c`, de modo que el primer archivo conserva el nombre base y sirve solo si todavía no existe soporte de variaciones.

| Clave (`sfxFiles` / `sfxLevels`) | Archivo(s) | Sustituye a (en `l01-hoy.js`) |
|---|---|---|
| `menuTab` | `audio/sfx/l01-menu.wav`, `audio/sfx/l01-menu-b.wav`, `audio/sfx/l01-menu-c.wav` | `sfx('tap')` en `.l01-menu` |
| `menuTabActive` | `audio/sfx/l01-menu-activo.wav` | (silencio; `return` en `data-tab === 'hoy'`) |
| `ritualOpen` | `audio/sfx/l01-ritual-abrir.wav`, `audio/sfx/l01-ritual-abrir-b.wav` | `sfx('tap')` en `#cta-l01` |
| `ritualStart` | `audio/sfx/l01-ritual-comenzar.wav` | `sfx('start')` al cerrar con «Comenzar» (solo ritual de Alaira) |
| `affirmationSave` | `audio/sfx/l01-favorito-guardar.wav`, `audio/sfx/l01-favorito-guardar-b.wav` | `sfx('start')` en `#l01-guardar` (activar) |
| `affirmationUnsave` | `audio/sfx/l01-favorito-quitar.wav` | `sfx('toggle')` en `#l01-guardar` (desactivar) |
| `affirmationRemove` | `audio/sfx/l01-afirmacion-ocultar.wav`, `audio/sfx/l01-afirmacion-ocultar-b.wav` | `sfx('toggle')` en `#l01-ocultar` |
| `affirmationUndo` | `audio/sfx/l01-afirmacion-deshacer.wav` | `sfx('tap')` en `#l01-deshacer-btn` |

Total: **13 archivos** (8 si se entrega primero sin variaciones).

---

## 5. Mezcla

- **Bus:** todos van al canal de efectos (`sfxGain`, `sfxVolume` 1.0). Se apagan con el interruptor de efectos como el resto.
- **Niveles:** ajustar `sfxLevels[clave]` hasta que `audio._measure(clave)` dé el "pico medido objetivo" de §3. Con variaciones, medir cada archivo y nivelarlos entre sí en edición (±0.5 dB) para que un único valor de `sfxLevels` sirva a todos.
- **Bajo la música:** la música va a `musicVolume` 0.5 con canciones de ≈ −13.5 LUFS, y los efectos quedan "un poco por encima" (`config.js`). Estos sonidos se diseñan para atravesarla **por timbre** (agudos de cristal en 1.2–6 kHz, donde la música suele estar menos cargada que en medios) y no por volumen. Por eso no hace falta subirlos.
- **Ducking:** **ninguno.** Son demasiado cortos; bajar la música 0.5 s para un toque se oye como un "bombeo". Si `ritualOpen` se pierde bajo la música en la escucha de prueba, primero se revisa su timbre; solo como último recurso, un duck de −2 dB a la música durante 600 ms (lo decide audio-director).
- **Enmascaramiento:**
  - `ritualOpen` → el usuario suele tocar una opción de la hoja enseguida (`tap` sintetizado, Sol6). Por eso el brillo de `ritualOpen` debe ir ya cayendo a los ~400 ms y no tener un pico fuerte en Sol6 al final.
  - `affirmationRemove` coincide con el fundido de la frase (260 ms) y con la aparición de la barra «Deshacer». Nada más suena ahí, pero no debe pasar de 320 ms.
  - `affirmationSave` dispara también el toast y `scene.glow()`; ninguno de los dos tiene sonido, sin conflicto.
- **Reverb:** ver §6. Valores de envío por evento en §3. Los sonidos frecuentes llevan poco (0–0.20) para que no "laven"; los del ritual llevan el mismo 0.35 que el tap sintetizado.

---

## 6. Reverb: conflicto entre el brief y el código

El brief dice que los efectos se reproducen "a través de un envío de reverb". En el código **solo los sintetizados** (`tap`, `focus`, `toggle`) tienen envío; los archivos van secos (`out(1, 0)`). Opciones:

| Opción | Cómo | Ventajas | Inconvenientes |
|---|---|---|---|
| **A (recomendada)** | Gancho para que cada clave tenga su envío a la reverb de la app (p. ej. `sfxWet: { ritualOpen: .35, … }`). Los archivos se generan con cola natural corta y sin reverb larga. | Todos los sonidos de L01, sintetizados y de archivo, comparten el mismo espacio. Se ajusta sin regenerar archivos. | Requiere un cambio pequeño en `audio.js` (lo hace el programador). |
| B | La reverb va "horneada" en el WAV; envío 0 como ahora. | Sin cambios de código. | Cada archivo tendrá un espacio distinto según el generador; para ajustar hay que regenerar; las colas alargan los archivos. |

Los prompts de §2 están escritos para la opción A ("dry", "no long reverb"). Si se elige B, añadir a los prompts de `ritualOpen`, `ritualStart` y `affirmationSave` *"with a short, soft, bright room reverb tail (about 300 ms)"* y aceptar duraciones unos 150 ms más largas.

---

## 7. Accesibilidad

Los efectos pueden apagarse y muchas personas usan el móvil en silencio: **ningún evento puede depender solo del audio.** Revisión:

| Evento | Cambio visual existente | Estado |
|---|---|---|
| `menuTab` | Toast «<Pestaña>: próximamente» | OK |
| `menuTabActive` | **Ninguno.** El botón hace `return` sin feedback. | **ALERTA:** el sonido sería la única respuesta al toque. Recomendación: una micro-pulsación visual del icono (escala o brillo, ~150 ms; sin movimiento si `motion.reduced`). Corresponde a UI / programación. |
| `ritualOpen` | `scene.glow()` + se abre la hoja | OK |
| `ritualStart` | `scene.glow()` + toast | OK |
| `affirmationSave` | Estrella dorada (`aria-pressed="true"`) + glow + toast | OK |
| `affirmationUnsave` | Estrella vacía (`aria-pressed="false"`) + toast | OK |
| `affirmationRemove` | Cambia la frase + barra «Afirmación oculta · Deshacer» | OK |
| `affirmationUndo` | Vuelve la frase, se cierra la barra | OK |

Otras notas:
- **Sensibilidad auditiva:** límite de contenido por encima de 10 kHz y sin resonancias en 2.5–4.5 kHz (§1); importante con auriculares y a volumen alto.
- **Distinción sin oído fino:** el par guardar/quitar y el par ocultar/deshacer se distinguen por **dirección** (sube / baja) y por **nivel**, no solo por timbre.
- **No se confunden con error:** `affirmationRemove` y `affirmationUnsave` no deben parecerse a `decline` (`falta-dato.wav`), que sí significa "falta algo".
- **Hápticos** (vibración): fuera del alcance de este documento; si se añaden, deben seguir la misma jerarquía (solo `ritualOpen` y `affirmationSave` con pulso perceptible).

---

## 8. Ganchos que necesita el programador (no los implementa sound design)

1. **Envío de reverb por clave** para archivos (opción A de §6).
2. **Pitch aleatorio por clave** (`playbackRate = 2^(cents/1200)`, uniforme dentro del rango de §3). Nota: también cambia la duración ±3 %, aceptable.
3. **Variaciones:** `sfxFiles[clave]` acepta una lista; round-robin aleatorio sin repetir la anterior.
4. **Grupos de voces y cooldown:** grupos `menu`, `favorito` y `ocultar` con 1 voz y corte con fundido; cooldown por clave (§3).
5. **Sustituir las llamadas actuales** de `l01-hoy.js` según §4 (sin sumar el `tap` encima) y añadir el sonido a la pestaña activa.
6. **Nivelar** con `audio._measure` y anotar los valores en `sfxLevels`.

Sin los ganchos 1–4 todo funciona igual con el primer archivo de cada evento, seco y sin variación; solo se pierde naturalidad en `menuTab`.
