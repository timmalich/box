#!/usr/bin/env bash
# Helper 3: Hilft dem Kind, einen Fehler zu beschreiben und einzugrenzen
# (kindgerechte Rückfragen), dokumentiert ihn und behebt ihn anschließend
# selbstständig (Commit + Push).
set -euo pipefail
cd "$(dirname "$0")"
exec opencode mini --agent helper3 "$@"