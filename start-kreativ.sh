#!/usr/bin/env bash
# Startet den Kreativ-Agenten (Kind-Modus): Ideen für neue Level und
# Challenges sammeln – wird in docs/spec-level*.md festgehalten,
# ohne am Spielcode zu basteln.
set -euo pipefail
cd "$(dirname "$0")"
exec opencode mini --agent kreativ "$@"