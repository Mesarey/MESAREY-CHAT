// KURA · A01 — Todos los parámetros ajustables en un solo lugar.
// Las coordenadas están en el lienzo de referencia de 899 × 1750 px.

export const CANVAS = { width: 899, height: 1750 };

export const config = {
  stars: {
    countMobile: 90,
    countDesktop: 120,
    flareEvery: 8,           // una de cada N estrellas lleva destello de cuatro puntas
    intensity: 1.25,          // brillo general
    twinkleSpeed: 1.0,       // multiplica la velocidad de titileo
    cycle: [3, 8],           // segundos por ciclo de titileo
    size: [2.2, 4.6],        // tamaño en px de referencia
    flareSize: [18, 28],
  },
  burst: {
    particles: 70,           // chispas finas por toque
    size: [1.1, 2.4],
    speed: [120, 420],       // px/s
    life: [0.7, 1.4],
  },
  clouds: {
    // y, alto, opacidad, espejo, desenfoque (px), deriva (px de referencia), duración (s)
    front:  { y: 1040, h: 260, opacity: 0.22, flip: false, blur: 1.5,   drift: 34, duration: 30 },
    bottom: { y: 1450, h: 300, opacity: 0.50, flip: true,  blur: 0,   drift: 28, duration: 42 },
  },
  // Viento en las nubes de atrás (el mar de nubes del mirador, detrás de los personajes).
  // Varios trozos de la misma textura cruzan de izquierda a derecha, muy despacio, y aparecen
  // y desaparecen con suavidad; las fases escalonadas evitan uniones y reinicios visibles.
  // Coordenadas en px de referencia; duration = segundos por cruce completo.
  wind: {
    speed: 1,
    layers: {
      far:  { y: 190, h: 300, width: 1350, opacity: 0.30, blur: 1.5, duration: 90, count: 3 },
      near: { y: 330, h: 290, width: 1260, opacity: 0.22, blur: 3,   duration: 72, count: 3 },
    },
  },
  lights: {
    violet: 0.08,            // ambiente violeta
    goldLeft: 0.18,
    goldRight: 0.18,
    blueTop: 0.08,
    hudGlow: 0.22,
    breathe: 12,             // segundos de respiración del aura
  },
  button: {
    border: 1.0,             // intensidad del borde luminoso del botón principal
    loop: 7.5,               // segundos que tarda el segmento principal en dar la vuelta
    breathe: 4,              // respiración de intensidad
    inviteEvery: 7,          // segundos entre invitaciones mientras la página está en reposo (sin sonido)
    idleAfter: 4,            // segundos sin tocar ni mover para considerar reposo
  },
  hud: {
    border: 0.7,             // contorno fijo del cristal, más tenue que el botón
    loop: 18,
  },
  // Destellos ópticos horizontales: siguen muy despacio las orillas superior e inferior,
  // van y vienen de un lado a otro y se encienden y apagan con suavidad.
  // Nunca entran al interior del panel, donde va el texto.
  flares: {
    hud:    { count: 2, size: 280, intensity: 0.8, speed: [7, 14], life: [9, 15] },   // speed en px de referencia por segundo
    button: { count: 2, size: 200, intensity: 0.75, speed: [6, 12], life: [8, 13] },
  },
  audio: {
    // Canciones de toda la sección inicial (A01–A05 y el test), en orden; al acabar una
    // empieza la siguiente y al terminar la última vuelve a la 1. Se desvanecen al entrar al mundo de Alaira.
    playlist: [
      'audio/ambiente.mp3',                          // 1
      'audio/musica-kuras-new-world.mp3',            // 2 · Kura's New World
      'audio/musica-kuras-modal-ascent.mp3',         // 3 · Kura's Modal Ascent
      'audio/musica-2-shadow-protocol-inicio.mp3',   // 4 · Start Shadow Protocol
      'audio/musica-3-shadow-protocol-segunda.mp3',  // 5 · Second Shadow Protocol
      'audio/musica-4-shadows-of-the-void.mp3',      // 6 · Shadows of the Void
    ],
    musicVolume: 0.5,        // las seis canciones miden ≈ −13.5 LUFS (diferencia < 1 dB): mismo volumen para todas
    sfxVolume: 1.0,          // efectos un poco por encima de la música, todos al mismo nivel (ver sfxLevels)
    fadeOut: 2.6,            // segundos al silenciar
    fadeIn: 2.0,
    // Sonidos con archivo propio. Los que no están aquí (toque, enfoque, alternar) se sintetizan.
    // Auditoría de volumen: ajuste en dB por sonido para que todos lleguen al mismo nivel
    // (pico de corto plazo ≈ −24 dBFS medido dentro de la app). Medido con audio._measure(nombre).
    sfxLevels: { tap: 14, focus: 20.5, toggle: 17, error: 18, granted: -10, legal: -7, effects: 2.5, createAccount: -9.3, soundIcon: 4, closeLegal: -6.8, start: 14, starFloat: -1, decline: 3, fireworks: -29, greet: -15.4,
      guiaAmaya: -2.1, guiaAzara: -11.5, guiaNova: -21.1, guiaOrion: -1.6, transicion: 1.5, entrarMundo: -9.6,
      frase: 8.4, guardar: -2.3, desguardar: -14.2, borrar: 0.2, portal: -3.4, hora: 9.4, horaListo: -1.3, ritual: 7.6,
      l02Entrar: -4.1, l02Ver: 14.5, l02Ruleta: -4, l02Area: 2.7, l02Categoria: 10, l02Volver: 6.9, l023Entrar: -1.6, l023Ciclo: 8.8, l03Rueda: 1, l03Bruma: 0, l03Alinear: 0, l03Destello: 0 },  // l02Ruleta: un poco bajo el resto porque se repite al girar
    // L01 afirmación: sutiles, todos a la misma sonoridad (≈ −27 dB, un poco bajo el resto de la interfaz)
    // L02: entrar al Horóscopo y «Ver mi día / semana / mes», a la sonoridad media de la interfaz (≈ −28 dB efectivos)
    // los cuatro sonidos de guía de A11 quedan iguales entre sí y 5 dB por debajo del resto de los efectos
    // fireworks: más bajo que la estrella (≈ −49 dB), como un eco lejano
    // L03 (ambiente de la runa, ver production/audio/l03-rueda/sfx-spec.md): rueda ≈ −38 y bruma ≈ −40 dBFS (cama ≈ −36, 12 dB bajo la interfaz),
    // alinear ≈ −34 y destello ≈ −37 dBFS; los archivos nuevos ya vienen a ese nivel
    // starFloat es un fondo muy sutil (≈ 23 dB por debajo de los demás sonidos), en bucle mientras se ve A06
    sfxFiles: {
      l02Entrar: 'audio/sfx/l02-entrar.wav',       // L02: entrar al Horóscopo desde la L01
      l02Ver: 'audio/sfx/l02-ver.wav',             // L02: «Ver mi día / semana / mes»
      l02Ruleta: 'audio/sfx/l02-ruleta.wav',       // L02: la rueda cambia de signo (arrastre, flechas, teclado o tocar un glifo)
      l02Area: 'audio/sfx/l02-area.wav',           // L02: botón «Por área» (entrar a la L02.02)
      l02Categoria: 'audio/sfx/l02-categoria.wav',  // L02.02: tocar Dinero / Amor / Proyectos / Personal
      l02Volver: 'audio/sfx/l02-volver.wav',        // L02.02 → L02: regresar
      l023Entrar: 'audio/sfx/l023-entrar.wav',      // L02.03: entrar a Compatibilidad
      l023Ciclo: 'audio/sfx/l023-ciclo.wav',        // L02.03: botón de mejor afinidad / mayor reto
      error: 'audio/sfx/acceso-fallido.mp3',       // inicio de sesión incorrecto
      granted: 'audio/sfx/acceso-concedido.wav',   // acceso concedido: entra a A06 (correo, Google, otro proveedor o cuenta nueva)
      legal: 'audio/sfx/abrir-aviso.wav',          // abrir Términos o Privacidad
      effects: 'audio/sfx/efectos.wav',            // botón «Reducir / Efectos completos»
      createAccount: 'audio/sfx/crear-cuenta.wav', // «Crear cuenta»
      soundIcon: 'audio/sfx/icono-audio.wav',     // tocar el icono de audio
      closeLegal: 'audio/sfx/cerrar-aviso.wav',    // cerrar Términos / Privacidad (X, tocar fuera o Escape)
      start: 'audio/sfx/empezar.wav',              // «Empezar» en A06
      greet: 'audio/sfx/encantada.wav',            // A07: aparece el saludo con el nombre
      fireworks: 'audio/sfx/fuegos-artificiales.wav', // A07: fuegos artificiales al poner el nombre
      decline: 'audio/sfx/falta-dato.wav',         // falta un dato para avanzar: campos vacíos en A01–A03 y la introducción (A07 en adelante)
      starFloat: 'audio/sfx/estrella-flotando.wav', // la estrella de la mano de Alaira (A06), en bucle y muy suave
      entrarMundo: 'audio/sfx/entrar-mundo.wav',   // entrar al mundo de Alaira (L01) y volver a la app estando en él
      transicion: 'audio/sfx/transicion.wav',      // paso de A09→A10, A10→A11 y A11→A12 (cambio de escenario)
      guiaAmaya: 'audio/sfx/guia-amaya.wav',       // A11: elegir a Amaya (banner o flechas de la vista previa)
      guiaAzara: 'audio/sfx/guia-azara.wav',       // A11: elegir a Azara
      guiaNova: 'audio/sfx/guia-nova.wav',         // A11: elegir a Nova
      guiaOrion: 'audio/sfx/guia-orion.wav',       // A11: elegir a Orion
      frase: 'audio/sfx/l01-frase.wav',            // L01: tocar la afirmación para cambiarla
      guardar: 'audio/sfx/l01-guardar.wav',        // L01: guardar la afirmación (☆)
      desguardar: 'audio/sfx/l01-desguardar.wav',  // L01: quitarla de guardadas
      borrar: 'audio/sfx/l01-borrar.wav',          // L01: borrar la afirmación (×)
      hora: 'audio/sfx/l01-hora.wav',              // L01: abrir «Hora» en el carrusel
      horaListo: 'audio/sfx/l01-hora-listo.wav',   // L01: «Listo» en la hoja de la hora
      ritual: 'audio/sfx/l01-ritual.wav',          // L01: tocar el orbe del Ritual
      l03Rueda: 'audio/sfx/l03-rueda.wav',         // L03: la rueda (runa) girando; bucle solo en la pantalla principal de Cartas
      l03Bruma: 'audio/sfx/l03-bruma.mp3',         // L03: aire celeste de polvo de cristal; bucle de 20 s junto con la rueda (ElevenLabs, toma 2)
      l03Alinear: 'audio/sfx/l03-alinear.wav',     // L03: la estrella de 9 puntas se alinea; brillo y cuenco en Sol3 con quinta (ElevenLabs, toma 4)
      l03Destello: 'audio/sfx/l03-destello.wav',   // L03: chispa de un destello dorado, base Re7; se toca en Re, Sol o Si (ElevenLabs, toma 3)
      portal: 'audio/sfx/l01-portal.wav',          // L01: abrir la hoja de los 51 niveles (tocar la medalla del banner)
    },
  },
  performance: {
    maxPixelRatioMobile: 1.75,
    maxPixelRatioDesktop: 2,
    slowFrameMs: 26,         // si la media supera esto, se reduce la calidad
  },
  parallax: 6,              // px de referencia por unidad de profundidad, con el cursor
  gyroParallax: 10,          // con el giroscopio (el cielo nunca se mueve más que su margen de 12 px)
  // Profundidad de cada capa: positiva = se aleja al mover, negativa = flota delante (HUD).
  depth: { scene: 1, wind: 1.4, front: 3, bottom: 2.4, stars: 0.75, hud: -1.7, logo: -0.8 },
};
