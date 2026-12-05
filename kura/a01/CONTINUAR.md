# KURA · Cómo continuar en otro chat (corte: 5 dic 2026)

Pega este archivo (o di "lee kura/a01/CONTINUAR.md") al empezar el chat nuevo.

## Dónde está todo
- Repo GitHub: `Mesarey/MESAREY-CHAT`, rama **`claude/compassionate-shannon-up916j`** (último commit: "L03: textos de las Cartas de Alaira en inglés"). No abrir PR.
- App: `kura/a01/` (HTML/CSS/JS sin framework, módulos en `js/`, assets en `assets/`).
- Visor (artifact): https://claude.ai/artifact/ACboGj89mQRxEGDXyc6Wct · slug `4a80dfd2-4def-4783-a4f2-44822ac352ad` · última versión `1796507104-4c71`.

## Cómo trabajamos
- Responder siempre en español. Español latino neutro (público LATAM e internacional, sin modismos de un solo país).
- Cada cambio: probar en Playwright (sin errores de consola), commit + push a la rama, y publicar el visor.
- Publicar visor: `python3 build_visor.py`, luego `publish_files` con el slug de arriba y `base_version` = la última versión, incluyendo siempre `_artifact/index.html`→`index.html`, `_artifact/app.html`→`app.html`, `_artifact/styles.css`→`styles.css`, más los `js/…` y assets que cambiaron.
- No mandar datos personales a servicios externos.

## Estado por sección
- **A06–A11 (onboarding)**: terminados (Alaira con parallax/WebGL, fecha de nacimiento, identidad, etc.).
- **L01 (inicio)**: terminado, escena 4K con parallax; rangos y niveles (50 medallas) terminados.
- **L02 (horóscopo)**: corpus `horoscopo/corpus.json` v9 (Ronda16_Especifico_V4.6).
  - Exportar: `python3 generar.py --exportar-js ../js/horoscopo-corpus.js`
  - Auditoría: `python3 auditar.py --desde AAAA-MM-DD --dias 365 [--estilo]`
  - Regla: **ninguna frase se repite**. Revisar con `python3 unicas.py` (debe dar 0). Instrucciones para reescritura: `horoscopo/REESCRITURA_V4_SIN_REPETIR.md`. Pendientes: `horoscopo/PENDIENTES.md`.
- **L03 (Cartas)**: runa 3D, revelado, Guardadas (`#l03.01`), Nacimiento (`.02`), Año (`.03`), Lectura rápida (`.04`).
  - Día y Mes usan las 78 **Cartas de Alaira** (`js/l03-mazo.js`, ES + EN). Fuentes: `tarot/cartas-de-alaira.json`, `tarot/alaira-cards.en.json`, reglas en `tarot/pantallas-carta-dia-y-mes.md` y `tarot/day-and-month-content.en.md`.
  - Nunca mostrar: tarot, arcano, hito, destino, invertida; ni `guia_tarot`/`visual`.
  - Nacimiento y Año siguen con tarot tradicional.

## Preguntas abiertas (esperan respuesta del usuario)
1. Botones/páginas de Nacimiento y Año aún dicen "arcano": ¿cambiar la palabra a "carta"?
2. Frente de cartas mayores muestra símbolo astrológico: ¿dejarlo o usar un símbolo por camino?

## Más contexto
- `CHECKPOINTS.md` y `README.md` en esta carpeta; historial completo en `git log`.
