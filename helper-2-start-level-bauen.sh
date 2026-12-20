#!/usr/bin/env bash
# Klotzi: Sucht ein noch nicht fertiges Level (Spec ohne Status
# "umgesetzt"), baut es aus der Spec in index.html und committed+pusht
# selbstständig. Gibt es kein offenes Level, übernimmt er die Aufgabe
# von Fabel (Levelsidee mit dem Kind sammeln) und baut sie direkt.
#
# Start: Im Terminal einfach ./helper-2-start-level-bauen.sh Ausführen.
# Ohne Terminal (z.B. Rechtsklick -> "Als Programm ausführen") öffnet das
# Skript automatisch ein eigenes Terminal-Fenster.
set -euo pipefail

SELF="$(cd "$(dirname "$0")" && pwd)/$(basename "$0")"
cd "$(dirname "$0")"

# opencode hängt am PATH via .bashrc, die nur interaktive Shell-Lader
# lesen. Ein frisch geöffnetes Terminal-Fenster (z.B. per Doppelklick
# von der Desktop-Oberfläche) führt das Skript non-interaktiv aus –
# deshalb die Standard-Installationsstelle zusätzlich prüfen.
if ! command -v opencode >/dev/null 2>&1 && [ -x "$HOME/.opencode/bin/opencode" ]; then
  PATH="$HOME/.opencode/bin:$PATH"
  export PATH
fi

# Bereits in einem Terminal (oder in einem von uns geöffneten Fenster):
# direkt starten.
if [ -n "${BOX_HELPER_TERMINAL:-}" ] || { [ -t 0 ] && [ -t 1 ]; }; then
  if ! command -v opencode >/dev/null 2>&1; then
    echo "opencode wurde nicht gefunden. Bitte im Terminal starten:" >&2
    echo "  $SELF $*" >&2
    read -r -t 300 _ || true  # Fenster offen halten, damit die Meldung sichtbar bleibt
    exit 1
  fi
  exec opencode mini --agent klotzi "$@"
fi

# Kein Terminal vorhanden: eigenes Terminal-Fenster öffnen und hier
# erneut starten (BOX_HELPER_TERMINAL=1 verhindert eine Endlosschleife).
export BOX_HELPER_TERMINAL=1
if command -v gnome-terminal >/dev/null 2>&1; then
  exec gnome-terminal --title "Klotzi – Level bauen" -- "$SELF" "$@"
elif command -v konsole >/dev/null 2>&1; then
  exec konsole --noclose --title "Klotzi – Level bauen" -e "$SELF" "$@"
elif command -v xterm >/dev/null 2>&1; then
  exec xterm --title "Klotzi – Level bauen" -e "$SELF" "$@"
fi

echo "Kein Terminal-Programm gefunden. Bitte im Terminal starten:" >&2
echo "  $SELF $*" >&2
exit 1
