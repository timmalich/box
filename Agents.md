# Agents.md — Hinweise für KI-Agenten in diesem Repo

## Projekt

Sandbox-Experiment: Kinder arbeiten beaufsichtigt mit KI an einem Browsergame
(siehe README.md). Das Spiel heißt **„Box – Das Würfels-Abenteuer"** und ist
vollständig spielbar (Level 1, Level 2 und Level 3). Aktueller Stand:
`docs/Spielstand.md`.

## Technische Architektur

Das **AI-Agent ist für die technische Architektur verantwortlich.** Das
frühere Single-File-Prinzip (alles in `index.html`) ist **aufgehoben** –
Dateien und Struktur dürfen bei Bedarf aufgeteilt/erweitert werden.
Dabei gelten weiterhin zwei Vorgaben:

1. **Läuft im Browser** – als statische Client-App ohne Backend.
2. **Leicht hostbar** – später ohne Aufwand als z. B. GitHub Pages
   veröffentlichen (statische Dateien, relative Pfade, kein Backend nötig).

Aktueller Stack:

- **Vite** (Dev-Server, Build mit `base: './'` für relative Pfade)
- **TypeScript** (strict, `noEmit`; Typen werden nur zur Prüfung genutzt)
- **Vitest** für Unit-Tests (headless, ohne Browser)
- **Playwright** für E2E-Tests im echten Chromium
- `index.html` ist nur noch eine minimale Vite-Shell
  (`src/style.css`, `src/main.ts`).

## Quellcode-Struktur (`src/`)

| Pfad | Inhalt |
|---|---|
| `src/config.ts` | Spielkonstanten (Auflösung, Boden, Farben, Physikwerte) |
| `src/game/types.ts` | gemeinsame Typen (`Game`, Box, Level-States, Debug-API) |
| `src/core/` | `math`, `box`, `input`, `audio`, `effects`, `physics`, `combat` |
| `src/render/` | `primitives`, `box`, `slime`, `objects`, `hud`, `overlays` |
| `src/levels/level1/` | `state`, `update`, `scene` |
| `src/levels/level2/` | `state`, `enemies`, `phases`, `update`, `scene` |
| `src/levels/level3/` | `state`, `foes`, `update`, `scene`, `sceneHouse/Cave/World/Actors`, `phases/*` |
| `src/game.ts` | `createGame`, `startGame`, `startLevel`, `jumpToLevel` |
| `src/loop.ts` | `tickGame` (Zustandsmaschine) und `renderGame` (Zeichnen) |
| `src/debug.ts` | URL-Parameter und `window.__box`-Debug-API |
| `src/main.ts` | Browser-Einstieg (Input, Audio, Loop, Debug-Installation) |

Regeln für den Code:

- Logikfunktionen bekommen `game` als Parameter; Render-Funktionen bekommen
  `(ctx, game)`. Keine globalen Variablen außer `window.__box` (Debug).
- Input und Audio sind injizierbar (`createInput`, `createAudio`,
  `createSilentAudio`) — so laufen Unit-Tests ohne Browser.
- Zustand wird pro Level in `levelN/state.ts` erzeugt/zurückgesetzt.
- Neuen Code im passenden Modul an der richtigen Stelle einfügen. Neue
  Spielmechanik gehört in `update.ts`/`phases/`, Darstellung in
  `scene*.ts`/`render/`.
- Bestehenden Stil beibehalten: Abschnitte mit
  `/* ---------------- ... ---------------- */` kommentieren.

## Npm-Befehle

```bash
npm install            # Abhängigkeiten (einmalig)
npm run dev            # Dev-Server, default http://127.0.0.1:5173
npm run typecheck      # tsc --noEmit
npm run test:unit      # Vitest (tests/unit)
npm run test:e2e       # Playwright (tests/e2e, startet Vite auf Port 4173)
npm run check          # typecheck + unit tests + build
npm run build          # tsc + vite build nach dist/
npm test               # unit + e2e
```

Playwright ist auf `1.63.0` gepinnt (passende Chromium-Revision ist bereits
installiert). Nicht ohne passenden Browser-Download aktualisieren.

## Debug / direkte Level-Sprünge

- URL-Parameter: `?level=1`, `?level=2`, `?level=3`,
  `?level=3&area=house|cave|world` (bzw. `?area=cave` ohne `level`).
- Im Browser: `window.__box` mit
  `{ game, jumpToLevel(level, opts?), startLevel(level, opts?), advance(frames) }`.
  `opts.area` ist `'house' | 'cave' | 'world'` (nur Level 3).
- Debug-API nicht in Spielmechanik-Aufrufen verwenden; sie ist nur für Tests
  und manuelles Testen gedacht.

## Tests

- Unit-Tests in `tests/unit/*.test.ts`: Spielzustand direkt aufbauen,
  `tickGame(game)` in einer Schleife aufrufen (`makeGame`, `step`, `tapKey`,
  `stepUntil` in `tests/unit/helpers.ts`).
- E2E-Tests in `tests/e2e/*.spec.ts`: echte Tastatur/URL/Playwright,
  Zustand über `window.__box.game` prüfen, Konsolen-Fehler sammeln
  (`collectErrors` in `tests/e2e/helpers.ts`).
- Nach jeder Änderung:
  1. `npm run check` (Typecheck, Unit-Tests, Build) muss grün sein.
  2. Bei Gameplay-/Render-Änderungen zusätzlich `npm run test:e2e`
     (Full-Playthroughs Level 1→2→3, INV-STOMP-Check, 0 Konsolen-Fehler).
  3. Neue Mechaniken mit Unit-Tests (und bei Bedarf E2E) absichern.

## Harte Regeln

1. **Code auf Englisch** — Bezeichner, Kommentare, Commit-Messages.
   **Spieltext auf Deutsch** — Toasts, Titel, HUD, Dialoge (inkl. Umlauten).
2. **Docs und Specs auf Deutsch** (`docs/`).
3. **`ctx.ellipse` braucht alle 7 Argumente.** Kurzformen haben einmal das
   komplette Spiel zum Hängen gebracht. Bitte nicht „vereinfachen".
4. **Angriffe bleiben auch während der Unverwundbarkeit wirksam**
   (`b.inv > 0`): Nur der Schadens-Zweig ist durch `if (b.inv <= 0)` geschützt.
   Stampfen/Kidnap, Schwert-Treffer und Wurfsterne dürfen NICHT zusätzlich
   durch `inv` abgesichert werden.
5. Der Schleimball in Level 1 verwendet bewusst `drawSlime()` aus
   `src/render/slime.ts` (gleiche Optik wie Level 2). Diese Gemeinsamkeit
   darf nicht getrennt werden.
6. Leertaste ist in allen Levels gleichzeitig Aktion UND Sprung
   (`actKey`) — die Tastenbelegung nur nach reiflicher Überlegung ändern.
7. Fat-Box-Status (scale 1.1) wird aus Level 1 nach Level 2 gerettet;
   Ninja-Box setzt auf scale 1.0 zurück.

## Kommunikation mit dem Nutzer

- Antworten an den Nutzer auf **Deutsch**.
- Kinder sind die Zielgruppe: Änderungen am Spielgameplay müssen kindgerecht
  einfach bedienbar bleiben.

## Zusammenarbeit mit dem Kind (Wichtig!)

- **Eingaben eines Kindes sind häufig fehlerhaft** (Rechtschreibung, unklare
  Formulierungen, widersprüchliche Ideen). Das ist normal und gewollt:
  Nimm die Eingabe freundlich an, interpretiere sie wohlwollend und frage
  nach, statt zu korrigieren oder auszuschließen.
- **Keine technischen Rückfragen an das Kind.** Der Agent trifft technische
  Entscheidungen selbst. Muss er etwas erklären, dann kindgerecht und mit
  einem konkreten Beispiel („Die Leertaste ist die große Taste ganz unten").
- **Agenten dürfen selbstständig committen und pushen.** Commit-Messages auf
  Englisch, klar und knapp; kein Rückfragen zum Pushen nötig.
