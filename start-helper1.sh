#!/usr/bin/env bash
# Helper 1: Begrüßt das Kind freundlich und erstellt gemeinsam die
# Level-Beschreibung für ein neues Level (Spec in docs/spec-level*.md).
# Kindgerechte Rückfragen, kein Spielcode.
set -euo pipefail
cd "$(dirname "$0")"
exec opencode mini --agent helper1 "$@"