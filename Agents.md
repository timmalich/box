# Agents.md — Hinweise für KI-Agenten in diesem Repo

## Projekt

Sandbox-Experiment: Kinder arbeiten beaufsichtigt mit KI an einem Browsergame
(siehe README.md). Das Spiel heißt **„Box – Das Würfels-Abenteuer"** und ist
vollständig spielbar (Level 1 + Level 2). Aktueller Stand:
`docs/Spielstand.md`.

## Technische Architektur

Das **AI-Agent ist für die technische Architektur verantwortlich.** Das
frühere Single-File-Prinzip (alles in `index.html`) ist **aufgehoben** –
Dateien und Struktur dürfen bei Bedarf aufgeteilt/erweitert werden
(JS-Module, Assets, Build-Tools). Dabei gelten weiterhin zwei Vorgaben:

1. **Läuft im Browser** – ohne Server-Zwang startklar.
2. **Leicht hostbar** – später ohne Aufwand als z. B. GitHub Pages
   veröffentlichen (statische Dateien, relative Pfade, kein Backend nötig).

## Harte Regeln

1. **Code auf Englisch** — Bezeichner, Kommentare, Commit-Messages.
   **Spieltext auf Deutsch** — Toasts, Titel, HUD, Dialoge (inkl. Umlauten).
2. **Docs und Specs auf Deutsch** (`docs/`).
3. Bestehenden Stil beibehalten, wo vorhanden: Abschnitte sind mit
   `/* ---------------- ... ---------------- */` kommentiert; neuen Code an
   der passenden Stelle einfügen statt irgendwo neues anzuhängen.

## Arbeiten am Spiel

- `index.html` direkt bearbeiten (keil Dateigröße ~1100 Zeilen, gut
  überschaubar). Struktur: Input → Globale Zustände → Level-Layouts →
  Level-Updates → Gegner/Phasen → Zeichnen (Box, Schleim, Truhe, Szenen) →
  Main-Loop.
- Nach jeder Änderung prüfen:
  1. `<script>`-Block extrahieren → `node --check` (Syntax).
  2. Im Browser öffnen und beide Levels durchspielen.
  3. Falls Playwright verfügbar: Full-Playthrough-Skript mit INV-STOMP-Check
     (Stampfen während Unverwundbarkeit) — Ziel: 0 Konsolen-Fehler.

## Bekannte Stolperfallen

- **`ctx.ellipse` braucht alle 7 Argumente.** Kurzformen haben einmal das
  komplette Spiel zum Hängen gebracht. Bitte nicht „vereinfachen".
- **Angriffe bleiben auch während der Unverwundbarkeit wirksam**
  (`b.inv > 0`): Nur der Schadens-Zweig ist durch `if(b.inv<=0)` geschützt.
  Stampfen/Kidnap und Schwert-Treffer dürfen NICHT zusätzlich durch `inv`
  abgesichert werden.
- Der Schleimball in Level 1 verwendet bewusst `drawSlime()` aus Level 2
  (gleiche Optik). Diese Gemeinsamkeit darf nicht getrennt werden.
- Leertaste ist in beiden Levels gleichzeitig Aktion UND Sprung
  (`actKey`) — die Tastenbelegung nur nach reiflicher Überlegung ändern.
- Fat-Box-Status (scale 1.1) wird aus Level 1 nach Level 2 gerettet;
  Ninja-Box setzt auf scale 1.0 zurück.

## Kommunikation mit dem Nutzer

- Antworten an den Nutzer auf **Deutsch**.
- Kinder sind die Zielgruppe: Änderungen am Spiel gameplay müssen kindgerecht
  einfach bedienbar bleiben.

## Zusammenarbeit mit dem Kind (Wichtig!)

- **Eingaben eines Kindes sind häufig fehlerhaft** (Rechtschreibung, unklare
  Formulierungen, widersprüchliche ideas). Das ist normal und gewollt:
  Nimm die Eingabe freundlich an, interpretiere sie wohlwollend und frage
  nach, statt zu korrigieren oder auszuschließen.
- **Keine technischen Rückfragen an das Kind.** Der Agent trifft technische
  Entscheidungen selbst. Muss er etwas erklären, dann kindgerecht und mit
  einem konkreten Beispiel („Die Leertaste ist die große Taste ganz unten").
- **Agenten dürfen selbstständig committen und pushen.** Commit-Messages auf
  Englisch, klar und knapp; kein Rückfragen zum Pushen nötig.