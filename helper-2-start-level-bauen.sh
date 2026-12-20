#!/usr/bin/env bash
# Helper 2: Sucht ein noch nicht fertiges Level (Spec ohne Status
# "umgesetzt"), baut es aus der Spec in index.html und committed+pusht
# selbstständig. Gibt es kein offenes Level, übernimmt er die Aufgabe
# von Helper 1 (Levelsidee mit dem Kind sammeln) und baut sie direkt.
set -euo pipefail
cd "$(dirname "$0")"
exec opencode mini --agent helper2 "$@"