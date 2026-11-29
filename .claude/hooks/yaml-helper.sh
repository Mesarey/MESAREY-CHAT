#!/usr/bin/env bash
# Versión mínima para KURA del helper de Claude Code Game Studios (el original lee project.yaml, que aquí no existe).
# `resolve_config` devuelve los valores por defecto que usan los skills instalados (team-audio).
case "$1" in
  resolve_config)
    echo "review_mode: lean"
    echo "automation: guided"
    echo "team.size: individual"
    echo "engine.name: (no configurado: app web HTML/CSS/JS con Web Audio)"
    ;;
  *) echo "yaml-helper: comando no soportado: $1" >&2; exit 0 ;;
esac
