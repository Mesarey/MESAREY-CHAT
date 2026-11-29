# Skills de desarrollo de videojuegos (terceros)

Subconjunto de [gamedev-skills/awesome-gamedev-agent-skills](https://github.com/gamedev-skills/awesome-gamedev-agent-skills)
(commit `c6ca6c41c839b68319ffc08430b99ab768debc32`, licencia Apache-2.0: `gamedev-skills.LICENSE`, `gamedev-skills.NOTICE`).
Se copiaron sin cambios; solo se quitó la carpeta `agents/`, que es configuración para otro agente.

Elegidos para KURA (app web gamificada: HTML/CSS/JS, WebGL, three.js, GSAP):
- `router`: decide qué skill cargar para cada tarea.
- Disciplinas: `game-ui-ux`, `game-feel`, `audio-design`, `shader-programming`, `performance-optimization`,
  `save-systems`, `create-game-assets`, `dialogue-systems`.
- Géneros: `rpg` (progresión del Aura, XP, rachas, recompensas), `card-game` (tiradas de tarot).
- Flujos: `game-docs` (documento de diseño del juego).
- Web: `threejs-scene-setup`, `threejs-materials-lighting`.

No se instalaron los de Godot, Unity, Unreal, Roblox, Ebitengine, Bevy, Phaser y otros motores que KURA no usa;
el `router` puede mencionarlos, pero aquí no aplican.

Regla del proyecto: las pantallas A (A01–A12) no se tocan por ahora; el trabajo con estos skills es en el mundo
de Alaira (serie L, empezando por L01).

## SFX (Claude Code Game Studios)

De [Donchitos/Claude-Code-Game-Studios](https://github.com/Donchitos/Claude-Code-Game-Studios) (licencia MIT:
`claude-code-game-studios.LICENSE`), copiados sin cambios:
- `team-audio/SKILL.md` (`/team-audio [área]`): orquesta el audio de una función o pantalla.
- `.claude/agents/sound-designer.md`: el agente de SFX (fichas de cada sonido, lista de eventos, mezcla, variaciones).

En KURA solo interesa la parte de SFX: con la configuración por defecto (`team.size: individual`) el skill
solo lanza al `sound-designer`; los demás agentes que nombra (audio-director, technical-artist, etc.) no están
instalados. Tampoco están los scripts y documentos de ese repositorio que el skill lee al inicio, así que usa sus
valores por defecto. Las fichas se escriben en `production/audio/[área]/sfx-spec.md`.
