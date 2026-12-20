#!/usr/bin/env bash
# Startet den Bau-Agenten (Erwachsenen-Modus): setzt die Specs aus docs/
# in index.html um, testet das Spiel und committed (englische Nachrichten).
set -euo pipefail
cd "$(dirname "$0")"
exec opencode mini --agent bau "$@"