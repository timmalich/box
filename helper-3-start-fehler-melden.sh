#!/usr/bin/env bash
# Fips: Hilft dem Kind, einen Fehler zu beschreiben und einzugrenzen
# (kindgerechte Rückfragen), dokumentiert ihn und behebt ihn anschließend
# selbstständig (Commit + Push).
#
# Start: Im Terminal einfach ./helper-3-start-fehler-melden.sh Ausführen.
# Ohne Terminal (z.B. Rechtsklick -> "Als Programm ausführen") öffnet das
# Skript automatisch ein eigenes Terminal-Fenster.
set -euo pipefail

SELF="$(cd "$(dirname "$0")" && pwd)/$(basename "$0")"
cd "$(dirname "$0")"

# Bereits in einem Terminal (oder in einem von uns geöffneten Fenster):
# direkt starten.
if [ -n "${BOX_HELPER_TERMINAL:-}" ] || { [ -t 0 ] && [ -t 1 ]; }; then
  exec opencode mini --agent fips "$@"
fi

# Kein Terminal vorhanden: eigenes Terminal-Fenster öffnen und hier
# erneut starten (BOX_HELPER_TERMINAL=1 verhindert eine Endlosschleife).
export BOX_HELPER_TERMINAL=1
if command -v gnome-terminal >/dev/null 2>&1; then
  exec gnome-terminal --title "Fips – Fehler melden" -- "$SELF" "$@"
elif command -v konsole >/dev/null 2>&1; then
  exec konsole --noclose --title "Fips – Fehler melden" -e "$SELF" "$@"
elif command -v xterm >/dev/null 2>&1; then
  exec xterm --title "Fips – Fehler melden" -e "$SELF" "$@"
fi

echo "Kein Terminal-Programm gefunden. Bitte im Terminal starten:" >&2
echo "  $SELF $*" >&2
exit 1
