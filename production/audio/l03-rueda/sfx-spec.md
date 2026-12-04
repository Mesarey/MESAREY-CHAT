# L03 «Cartas» — Ambiente de la runa en capas

- **Estado:** borrador. Equipo de una sola persona: este documento también fija la dirección de audio (identidad, paleta, niveles). No pasó por revisión de audio-director.
- **Alcance:** fondo sonoro de la runa 3D de la pantalla principal de L03. No cubre los sonidos de interfaz que ya existen (`l02Entrar`, `l02Ver`, `l02Categoria`, `closeLegal`, etc.) ni el sonido de revelar la carta.
- **Base en el código:** `js/l03.js` (abrir, cerrar, hoja, página), `js/l03-runa.js` (`frame()`: ciclo de 16 s, `pulso`, destellos), `js/audio.js` (`loop`, `playSfx`, `_measure`), `js/config.js` (`sfxLevels`, `sfxFiles`).
- **Convención (igual que en L01):** clave en camelCase con prefijo `l03`; archivo `audio/sfx/l03-<nombre>.wav` en español y kebab-case.

---

## 1. Identidad sonora

Una maquinaria celeste de cristal que respira en silencio: anillos de luz que giran sin rozar nada y polvo de estrellas suspendido en el aire. Lo que se oye todo el rato es casi aire. La magia se nota en pocos momentos: cuando la estrella de 9 puntas se alinea y cuando un destello dorado chispea.
Materiales: cristal, vidrio, aire filtrado y brillo granular, sin metal, sin graves retumbantes y sin sintetizador "de videojuego". Las notas salen de la pentatónica de Sol (Sol, Si, Re), la misma de la paleta de L01, y solo aparecen en los eventos. Los bucles no tienen altura definida para no chocar con la música.

---

## 2. Capas

Hay 4 recursos: uno ya existe y 3 son nuevos. Los 4 van en mono. Los bucles y los eventos se oyen a ritmos distintos para que el conjunto no se repita de forma evidente.

### Niveles objetivo

El nivel es el pico de corto plazo: el RMS máximo en ventanas de 46 ms, el mismo método que `audio._measure`. La referencia de la interfaz es −24 dBFS.

| Capa | Tipo | Objetivo | vs ref. | `sfxLevels` |
|---|---|---|---|---|
| `l03Rueda` (existente) | bucle | **−38 dBFS** | −14 dB | **8.5 → 1.0** (−7.5 dB, sin tocar el archivo) |
| `l03Bruma` (nueva) | bucle | **−40 dBFS** | −16 dB | 0 (el archivo se entrega a ese nivel, §4) |
| **Cama completa (las dos capas sumadas)** | | **≈ −36 dBFS** | −12 dB | **≈ 5.5 dB por debajo del −30.5 actual** |
| `l03Alinear` (nuevo) | evento cada 16 s | **−34 dBFS** | −10 dB | 0 |
| `l03Destello` (nuevo) | evento escaso | **−37 dBFS** | −13 dB | 0 |

Los eventos suenan solo 2 a 4 dB por encima de la cama. Se notan, pero siguen por debajo de cualquier toque de la interfaz.

### 2.1 `l03Rueda` — el giro (se queda)
| Campo | Valor |
|---|---|
| Archivo | `audio/sfx/l03-rueda.wav` (el actual, 5 s, ya aprobado por el product owner) |
| Papel | El zumbido mágico del círculo girando. Sigue a los anillos (enrejado, rayos, cuentas). |
| Disparador | Bucle. Suena solo mientras se cumple `ambienteL03` (§3.1). |
| Cambio | Solo se baja el nivel: `sfxLevels.l03Rueda: 1.0`. Es el «aún más quedito» que pidió el product owner. |
| Opcional | Hoy se repite cada 4.4 s. Si eso se nota al lado de la bruma, se puede regenerar como bucle de 20 s con la misma clave y el mismo nombre de archivo. Prompt (EN, loop **sí**, 20 s, influencia 0.7): *"Seamless loop of a slow magical rotating ring of light: a soft, smooth whirring hum of a large crystal disc turning slowly in the air, with a gentle cyclic airy swish every few seconds and a faint high glassy shimmer. Even and constant. No music, no melody, no notes, no rhythm, no beat, no voice, no deep bass rumble, no mechanical motor noise."* |

### 2.2 `l03Bruma` — el aire celeste (bucle nuevo)
| Campo | Valor |
|---|---|
| Archivo | `audio/sfx/l03-bruma.wav` |
| Papel | El espacio donde flota la runa: polvo de estrellas y cristal en suspensión. Sigue las capas de polvo y de cuentas. Rellena los huecos de la rueda y oculta su repetición. |
| Disparador | Bucle. Enciende y apaga junto con `l03Rueda` (§3.1). |
| Duración a generar | **20 s**, loop **sí**. El periodo en el motor queda en 19.4 s, frente a 4.4 s de la rueda: casi nunca coinciden. |
| Carácter | Sin altura definida. Cuerpo entre 400 Hz y 8 kHz, brillo bajo hasta ~10 kHz. Parejo, sin crescendos ni eventos. |
| Prompt (EN) | *"Seamless ambient texture loop: a soft, airy celestial atmosphere of fine glass dust slowly drifting and glittering, faint high crystalline shimmer and gently filtered air, like tiny starlight particles swirling slowly inside a quiet crystal chamber at night. Constant and even, no swells, no sudden events. No music, no melody, no chords, no notes, no rhythm, no beat, no drums, no voice, no deep bass rumble, no wind gusts."* |
| prompt_influence | **0.75**. Con un valor bajo el generador tiende a añadir pads musicales. |
| Tomas | Pedir 4 y elegir la más pareja. Hay que descartar las que tengan notas o un pulso rítmico. |

### 2.3 `l03Alinear` — la estrella de 9 puntas se alinea (evento)
| Campo | Valor |
|---|---|
| Archivo | `audio/sfx/l03-alinear.wav` |
| Papel | El momento mágico del ciclo: los tres triángulos se juntan, la luz late y los anillos aceleran un instante. |
| Forma | **1.0 s de "inhalación"** (brillo de cristal que crece), **golpe exactamente en 1.00 s** (cuenco de cristal suave en Sol con una quinta Re tenue encima) y luego un florecimiento con soplo de aire que se apaga en ~2 s. Así acompaña el `pulso`, que cae al 20 % cada segundo, y el acelerón de los anillos. |
| Duración | Generar **3 s**, loop **no**. Tras el recorte queda en ≈ 3.0 s. |
| Disparador | Gancho `onAlinea` en `l03-runa.js` (§3.3). El golpe coincide con el fotograma en que se dispara `pulso += .35`. |
| Variación | 2 alturas alternadas con el mismo archivo: `rate` 1 (Sol) y 0.7492 (Re, −5 semitonos). Requiere el gancho `rate` (§3.5). |
| Antifatiga | Las primeras 8 alineaciones seguidas (~2 min) suenan todas. Desde ahí suena 1 de cada 2 (cada 32 s). El contador se reinicia al apagarse el ambiente. |
| Concurrencia | 1 voz. Nunca coinciden porque hay 16 s entre una y otra. |
| Prompt (EN) | *"A single magical alignment chime: for one second a soft breathy rising shimmer of tiny glass particles swells up, then a gentle struck crystal singing bowl rings one pure clear tone with a faint higher fifth, blooming with a soft sparkle and a slow airy whoosh, then fades smoothly into silence over two seconds. Delicate, calm, mystical. One single sound event. No music, no melody, no rhythm, no voice, no low boom, no harsh metallic ring."* |
| prompt_influence | **0.6** |
| Tomas | Pedir 4. Elegir la de golpe más limpio y cola más suave. La altura se corrige en la posproducción (§4). |

### 2.4 `l03Destello` — chispa de un destello dorado (evento escaso)
| Campo | Valor |
|---|---|
| Archivo | `audio/sfx/l03-destello.wav` |
| Papel | Un tintineo de estrella cuando chispea uno de los 4 destellos cardinales dorados. Los 4 morados no suenan: con los 8 habría ~1 flash por segundo. |
| Forma | Ataque de 3–5 ms, tintineo de cristal muy suave en Sol y una cola de brillo corta. Sin soplo de aire. |
| Duración | Generar **1 s** (mínimo práctico), loop **no**. Tras el recorte queda en **≈ 0.6 s**. |
| Disparador | Gancho `onDestello(i)` cuando el flash de un destello dorado (`i < 4`) sube y cruza `fl ≥ 0.9`. Eso pasa ≈ 80 ms antes del pico de luz, más o menos lo que tarda el audio en un móvil. |
| Límite | Enfriamiento **aleatorio de 9 a 15 s** entre destellos que suenan. No suena **3 s antes ni 3 s después** del golpe de `l03Alinear`. En promedio queda 1 chispa cada ~12 s, a intervalos irregulares. |
| Variación | 3 alturas con el mismo archivo: `rate` 1, 1.2599 y 1.4983 (Sol, Si, Re). Al azar, sin repetir la anterior. Requiere el gancho `rate`. |
| Prompt (EN) | *"One tiny crystal glint: a single very soft high glass ting with a quick airy sparkle, like a star twinkling, clean 4 ms attack and a short delicate shimmer tail fading out within half a second. Single isolated sound. No music, no melody, no voice, no whoosh, no background noise, no reverb wash."* |
| prompt_influence | **0.65** |
| Tomas | Pedir 4. Elegir la más redonda, sin resonancia aguda en 2.5–4.5 kHz. |

---

## 3. Reglas de mezcla y de comportamiento

### 3.1 Cuándo suena (pedido del product owner: solo en la pantalla principal de L03)
- Hay una sola condición, `ambienteL03 = abierta && !document.hidden && hoja sin .on && página sin .on`. Se recalcula en `abrir`, `cerrar`, `abreHoja`, `cierraHoja`, `abreGuardadas`, `cierraPagina` y `visibilitychange`, y enciende o apaga **las dos capas a la vez**: `loop('l03Rueda', x)` y `loop('l03Bruma', x)`.
- **Bajo cualquier ventana se apaga del todo.** Eso incluye los arcanos (L03.02 y L03.03, `abreHoja(..., true)`), Guardadas (L03.01), el detalle de una guardada y la hoja de fecha, que no ocupa toda la pantalla. El motor no puede atenuar un bucle sin apagarlo, y el pedido es silencio, no un fondo más bajo. *Falta confirmar con el product owner la hoja de fecha (CONCERNS).*
- Fundidos: los del motor, sin cambios. Entrada de 1.6 s al abrir o al cerrar una ventana. Salida de 0.9 s al abrir una ventana. Como la entrada es suave, el regreso no compite con `closeLegal` ni con `l02Volver`.
- **Error actual en el código:** `visibilitychange` vuelve a encender `l03Rueda` aunque haya una ventana abierta. La condición única lo corrige.
- Los eventos (`l03Alinear`, `l03Destello`) **solo se disparan si `ambienteL03` es verdadero.** Así no suenan bajo una ventana ni durante los 420 ms en que la runa sigue animándose después de cerrar L03.

### 3.2 Efectos apagados, música y movimiento reducido
- Con los efectos apagados todo calla: los bucles pasan por `sfxGain`, que baja a 0 en 0.2 s, y `playSfx` sale sin sonar. Opcional: apagar también los bucles para ahorrar CPU. No cambia lo que se oye.
- Con la música encendida (≈ −13 LUFS × 0.5), la cama queda casi tapada y apenas se nota. Así debe ser. **Los niveles se ajustan con la música apagada** y luego se confirman con ella.
- Con movimiento reducido, el sonido sigue al visual: alineación cada 64 s y destellos cada ~28 s, sin reglas extra.

### 3.3 Sincronía de la alineación con el pulso de luz
- En `frame()`, `pulso` se dispara cuando `al > .6`, es decir a 1/35 de ciclo de la alineación exacta. Eso ocurre **≈ 0.46 s antes** de que los triángulos queden quietos, o ≈ 1.8 s con movimiento reducido. La luz salta de golpe y luego decae. Por eso **el golpe del sonido va en ese mismo fotograma, sin desfase.**
- La inhalación de 1.0 s exige disparar el archivo antes de tiempo. `onAlinea` se emite cuando el tiempo que falta para el pulso, `((c + 1 − 1/35) − fase) · 16 / vel`, baja de `1.0 / rate` s. Con `rate` 0.7492 la inhalación dura 1.33 s. El cálculo es exacto porque el ciclo es determinista.
- Solo se dispara al **cruzar** ese umbral, nunca porque al empezar ya se esté dentro de la ventana. La primera alineación de la sesión (`fase = 0` al crear la runa) cae justo con `l02Entrar` y no debe sonar. Además se ignoran las alineaciones de los primeros **2.5 s** después de abrir L03.
- Revelar la carta (`runa.pulso(1)`) no lleva sonido de alineación: ya tiene `l02Ver`. Si un sfx de interfaz sonó en los últimos 0.8 s, se omite ese disparo de `l03Alinear` o de `l03Destello`.

### 3.4 Fatiga (el sonido corre mientras el usuario se quede)
- La cama no tiene altura definida y queda 12 dB por debajo de la interfaz. Sus dos bucles no comparten periodo (4.4 s y 19.4 s).
- La alineación alterna dos alturas y pasa a sonar 1 de cada 2 veces después de ~2 min.
- La chispa sale a intervalos aleatorios de 9–15 s, en 3 alturas, sin repetir la anterior.
- Las notas son solo Sol, Si y Re, y los eventos están demasiado espaciados para que se oigan como una melodía.

### 3.5 Ganchos que necesita la persona que programa (no los escribo yo)
1. `audio.sfx(name, { rate })`: añadir `s.playbackRate.value = rate ?? 1` en `playSfx`. Una línea, y los sonidos sintetizados lo ignoran. **Por qué hace falta:** con 2 archivos nuevos se obtienen 5 alturas afinadas. Si no, habría que entregar 5 archivos.
2. `makeRuna(canvas, { reducido, onAlinea(adelanto), onDestello(i) })` en `l03-runa.js`, con la lógica de §3.3 y §2.4.
3. La condición única `ambienteL03()` en `l03.js` (§3.1).
4. Las entradas nuevas en `config.js`: `sfxFiles.l03Bruma`, `l03Alinear` y `l03Destello`, y `sfxLevels.l03Rueda: 1.0`.
5. (Opcional) Una bandera `seamless` en `loop()` para usar `AudioBufferSourceNode.loop = true` sin fundido cruzado con los archivos generados como bucle perfecto. Evita la caída de ~3 dB en cada unión (CONCERNS).

---

## 4. Posproducción con ffmpeg

Objetivo: entregar cada archivo a su nivel final para que `sfxLevels` quede en 0. Los archivos se reproducen secos, así que el espacio va "horneado" en la generación.

**Medir** el RMS máximo en ventanas de 46 ms, el mismo método que `_measure`:
```
ffmpeg -hide_banner -i X.wav -af "astats=length=0.046:measure_perchannel=none:measure_overall=RMS_peak" -f null - 2>&1 | grep "RMS peak"
```
El ajuste de volumen es `G = objetivo − medido` en dB, con el objetivo de §2. Después de aplicarlo hay que volver a medir.

**Bucle (`l03-bruma.wav`).** No se recorta ni se le aplica fundido, para no romper la unión. Los filtros IIR meten un transitorio al principio, así que se procesan 3 copias seguidas y se guarda la del medio. D es la duración exacta del original (`ffprobe`):
```
ffmpeg -stream_loop 2 -i bruma-el.wav -af "pan=mono|c0=0.5*c0+0.5*c1,\
highpass=f=180:poles=2,highpass=f=180:poles=2,\
equalizer=f=3300:t=o:w=1:g=-3,lowpass=f=9000,\
atrim=start=D:end=2*D,asetpts=PTS-STARTPTS,volume=GdB" \
-ar 44100 -c:a pcm_s16le audio/sfx/l03-bruma.wav
```
- El paso alto es de 24 dB/oct a 180 Hz porque el altavoz del móvil no reproduce por debajo. El corte de −3 dB alrededor de 3.3 kHz quita dureza. El paso bajo a 9 kHz evita un siseo cansado.
- Antes de fijar el mono hay que escuchar la mezcla: si el estéreo del generador tiene partes en contrafase, se cancelan. En ese caso se usa solo `c0`.

**Eventos (`l03-alinear.wav`, `l03-destello.wav`):**
```
ffmpeg -i in.wav -af "pan=mono|c0=0.5*c0+0.5*c1,highpass=f=180:poles=2,lowpass=f=12000,\
silenceremove=start_periods=1:start_threshold=-60dB:start_silence=0.002,\
areverse,silenceremove=start_periods=1:start_threshold=-70dB,areverse,\
afade=t=out:st=<dur-0.25>:d=0.25,volume=GdB" -ar 44100 -c:a pcm_s16le out.wav
```
- **Alinear:** después del recorte, el golpe debe quedar **exactamente en 1.000 s**. Se ubica el ataque con un editor o con `astats` en ventanas de 10 ms. Si cae en otro punto, se corrige el inicio con `atrim=start=` o se añade silencio al principio con `adelay`. Si la inhalación sale débil, se recorta a 0 s, se quita el adelanto del gancho y el archivo se dispara en el fotograma del pulso.
- **Destello:** la cola total debe quedar en ≤ 0.6 s y el silencio inicial en ≤ 3 ms.
- **Afinación:** el generador no da notas exactas. Hay que medir la fundamental (analizador de espectro o `aubiopitch`) y llevarla a **Sol**: Sol5 = 784 Hz o Sol6 = 1568 Hz para el destello, y Sol4 = 392 Hz o Sol5 para el cuenco. Se hace con `rubberband=pitch=<ratio>` si ffmpeg lo trae, o con `asetrate=44100*<ratio>,aresample=44100`, que cambia un poco la duración y es aceptable en eventos. **Hay que afinar antes de ajustar el volumen.**
- **Revisión común:** no debe haber resonancia estrecha en 2.5–4.5 kHz. Si aparece, se aplica `equalizer=f=<Hz>:t=q:w=4:g=-4`. El pico real debe quedar en ≤ −1 dBTP, cosa que se cumple de sobra con estos niveles.

**Formato:** WAV mono, 44.1 kHz, 16 bits. Pesos aproximados: bruma ≈ 1.7 MB, alinear ≈ 0.26 MB, destello ≈ 0.05 MB.

**Comprobación en la app:** con la música apagada, `_measure` sirve para los eventos. Para los bucles **no sirve**, porque solo lee los primeros 1.8 s reproduciéndolos una vez. Para ellos se usa la medición fuera de la app de arriba. Después se escucha en un teléfono real, a volumen medio, 3 minutos en L03 con la música apagada y luego encendida.

---

## 5. CONCERNS

- La hoja de fecha (que no ocupa toda la pantalla) la interpreto como «no es la pantalla principal» y la dejo en silencio. Hay que confirmarlo con el product owner.
- La tonalidad de las 6 canciones no está confirmada. Las notas Sol, Si y Re de los eventos podrían chocar con alguna. Hay que escucharlas encima de las 6 canciones.
- El generador no afina notas exactas. La afinación en la posproducción es obligatoria, y si una toma tiene notas mezcladas se descarta.
- El fundido cruzado lineal de 0.6 s baja ~3 dB cada 19.4 s la bruma y cada 4.4 s la rueda. En un bucle tan bajo apenas se nota, pero el gancho opcional `seamless` (§3.5, punto 5) lo elimina.
- `l03-rueda.wav` repite cada 4.4 s. Si se nota durante una estancia larga, conviene regenerarlo a 20 s (§2.1).
- Un WAV de 20 s pesa 1.7 MB. Comprimido en AAC o MP3 a 96 kbps (~240 KB) bastaría, y el fundido cruzado oculta el relleno del codificador. Hay que decidir si se cambia el formato.
- A −36 dBFS la cama puede ser inaudible en un altavoz de móvil con la música encendida. Así se pidió, pero puede leerse como «no suena».
- `visibilitychange` en `l03.js` hoy reactiva el bucle aunque haya una ventana encima. Es un error real que corrige la condición única de §3.1.
- Sin revisión de audio-director: la identidad sonora y los niveles de este documento los fijó el mismo diseñador de sonido.
