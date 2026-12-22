#!/usr/bin/env bash
# Klotzi: Sucht ein noch nicht fertiges Level (Spec ohne Status
# "umgesetzt"), baut es aus der Spec in src/levels/ und committed+pusht
# selbstständig. Gibt es kein offenes Level, übernimmt er die Aufgabe
# von Fabel (Levelsidee mit dem Kind sammeln) und baut sie direkt.
#
# Start: Im Terminal einfach ./helper-2-start-level-bauen.sh Ausführen.
# Ohne Terminal (z.B. Rechtsklick -> "Als Programm ausführen") öffnet das
# Skript automatisch ein eigenes Terminal-Fenster.
# Nutzt automatisch das lokale Modell (via localcode/Strata) und schickt
# dem Kind beim Start eine Begrüßung.
set -euo pipefail

SELF="$(cd "$(dirname "$0")" && pwd)/$(basename "$0")"
cd "$(dirname "$0")"

# Desktop-Starts lesen .bashrc nicht, deshalb sind opencode und localcode
# dort u.U. nicht im PATH: die üblichen Installationsorte zusätzlich aufnehmen.
if [ -d "$HOME/.local/bin" ]; then PATH="$HOME/.local/bin:$PATH"; fi
if [ -d "$HOME/.opencode/bin" ]; then PATH="$HOME/.opencode/bin:$PATH"; fi
export PATH

# Erste Nachricht: Das Kind wird sofort freundlich begrüßt und muss
# selbst nichts tippen.
BEGRUSSUNG="Hallo! Bitte fang an: Begrüße mich kurz und freundlich, stell dich vor und frag mich, welches Level wir als Nächstes bauen sollen."

# Bereits in einem Terminal (oder in einem von uns geöffneten Fenster):
# direkt starten.
if [ -n "${BOX_HELPER_TERMINAL:-}" ] || { [ -t 0 ] && [ -t 1 ]; }; then
  if ! command -v opencode >/dev/null 2>&1; then
    echo "opencode wurde nicht gefunden. Bitte im Terminal starten:" >&2
    echo "  $SELF $*" >&2
    read -r -t 300 _ || true  # Fenster offen halten, damit die Meldung sichtbar bleibt
    exit 1
  fi
  # Lokales Modell bevorzugen: localcode (Strata) wählt automatisch das
  # beste lokal installierte Modell. Ohne localcode: normales opencode.
  if command -v localcode >/dev/null 2>&1; then
    STARTER=(localcode)
  else
    echo "Hinweis: localcode wurde nicht gefunden – ohne lokales Modell gestartet." >&2
    STARTER=(opencode)
  fi

  if [ "$#" -gt 0 ]; then
    exec "${STARTER[@]}" mini --agent klotzi "$@"   # eigene Argumente: keine automatische Begrüßung
  fi
  exec "${STARTER[@]}" mini --agent klotzi --prompt "$BEGRUSSUNG"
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
