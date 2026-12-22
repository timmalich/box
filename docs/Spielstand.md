# Spielstand: Box – Das Würfels-Abenteuer

Stand: 22.12.2026 — Alle drei Levels vollständig spielbar und getestet.

## Überblick

- Browsergame mit **Vite + TypeScript** (strict), Quellcode in `src/`
  (Module für Core, Render, Level 1–3, Loop, Debug). `index.html` ist nur
  die Vite-Shell; gebaut wird nach `dist/`, leicht als GitHub Page o. Ä.
  hostbar (relative Pfade).
- **Hinweis:** Das frühere Single-File-Prinzip ist aufgehoben – der AI-Agent
  ist für die technische Architektur verantwortlich (siehe `Agents.md`).
- Tests: **Vitest** (Unit, `tests/unit/`) und **Playwright** (E2E,
  `tests/e2e/`).
- Direkte Level-Sprünge zum Testen: URL `?level=1|2|3` und optional
  `&area=house|cave|world` (nur Level 3), außerdem `window.__box`
  (`jumpToLevel`, `startLevel`, `advance`, `game`).
- Alle Sounds werden per Web-Audio synthetisiert (keine Audiodateien).
- interne Auflösung 960×540, Boden bei y=492.

## Level 1

Ablauf (Stages): `go → squash → chest → mask → transform → fat → portal`

1. Leiter hinauf klettern.
2. Auf den Schleimball springen und ihn plattstampfen. Der Ball verwendet
   denselben Schleim (`drawSlime`) wie Level 2 — identische Optik, nur mit
   gereizten Augen/Mund.
3. Die Truhe steigt auf, die Maske fliegt zu Box.
4. Transformation zur **Fat-Box** (scale 1.1).
5. Portal erscheint → Wechsel zu Level 2.

## Level 2

Phasen: `jump → ladder → sword → tree → chest → fight → portal → done`

- Die **Fat-Box** wird aus Level 1 mitgenommen.
- Schwert aufnehmen, damit den Baum fällen (Leertaste).
- Ninja-Truhe öffnet sich → **Ninja-Box** (scale 1.0, ninja).
- Kampfwelle: Schleime per Stampfen einfangen (kidnap), Schwert-Treffer möglich.
- Portal → Level 3.

## Level 3 – Die Jing-Jang-Box und die grüne Welt

Drei Bereiche, Phasen-Kette:
`heart → punch → house → sleep → cry → rescue → caveIn → chests → jjang →
specials → ladder → world → castle → portal`

**Bereich 1 – Daheim (Haus & Rettung):**
1. Herz auf dem Sockel → Box hat fortan 4 Leben (HUD zeigt bis zu 5 Herzen).
2. Wütender Schleimball schlägt (Nahkampf, schießt nicht) → besiegen.
3. Haus: Box geht hinein, schläft kurz.
4. „Hilfe!"-Schrei + Herz → 5 Leben.
5. Schleime halten einen anderen Box gefangen → alle besiegen → Befreiung.
6. Große Höhle erscheint → hineingehen.

**Bereich 2 – Die Höhle:**
- Zwei Truhen: **30 Ninja-Wurfsterne** (Fernkampf mit **X**) und
  **Wiederbelebungstotem** (einmalige Rettung bei 0 Leben → zurück auf 2 Leben).
- Der Ausgang wird durch einen Lichtwall versperrt.
- **Jing-Jang-Box** gefangen: **10 Treffer** befreien ihn.
- Seine Hilfe: **10 besondere Schleime mit 2 HP** erscheinen (alle 110
  Frames einer); Jing-Jang schießt alle 70 Frames hilfsweise mit. Danach
  erscheint die Leiter nach oben.

**Bereich 3 – Die grüne Welt:**
- Viele Bäume, Büsche, Tiere und andere Boxen.
- **Hunger** steigt → Toast → Apfel vom Baum pflücken (Leertaste) → neues Herz.
- Dunkles Schloss → 3 eilende Schleime.
- **Box-Händler**: 100 Münzen („Damit kann man Sachen kaufen.") → er geht,
  ein **neues Portal** erscheint → Sieg-Bildschirm (R = von vorn).

## Mechaniken

- **Angriffe funktionieren auch während des Unverwundbarkeits-Blinkens**
  (`b.inv > 0`): Stampfen/Kidnap, Schwert und Wurfsterne sind nicht durch
  `inv` geschützt — nur der Schadens-Taken-Zweig ist durch `if(b.inv<=0)`
  abgesichert.
- 3 Leben (Herzanzeige); Level 3 erlaubt bis zu **5 Herzen**.
- Plattformen sind one-way (nur von oben landbar), Leitern zum Klettern.
- Leertaste ist in allen Levels gleichzeitig Aktion **und** Sprung.

## Steuerung

| Taste | Aktion |
|---|---|
| ← / → | Laufen |
| ↑ / ↓ | Klettern an Leitern |
| Leertaste oder ↑ | Springen, Aktion (Truhe, Schwert, Baum, Kampfwelle), Schwert-Angriff |
| X | Ninja-Wurfstern werfen (nur Level 3, nur wenn Sterne vorhanden) |

## Technische Hinweise / bekannte Stolperfallen

- Der Code liegt in `src/`:
  - `config.ts`: Konstanten (Auflösung, Boden, Physik, Farben)
  - `game/types.ts`: gemeinsame Typen (`Game`, Box, Level-States)
  - `core/`: `math`, `box`, `input`, `audio`, `effects`, `physics`, `combat`
  - `render/`: `primitives`, `box`, `slime`, `objects`, `hud`, `overlays`
  - `levels/level1/`, `levels/level2/`, `levels/level3/`: jeweils Zustand,
    Update, Phasen und Szene
  - `game.ts` (`startLevel`, `jumpToLevel`), `loop.ts` (`tickGame`,
    `renderGame`), `debug.ts` (URL-Parameter, `window.__box`), `main.ts`
    (Browser-Einstieg)
- Logikfunktionen bekommen `game` übergeben, Render-Funktionen `(ctx, game)`.
  Input und Audio sind injizierbar (für Headless-Tests).
- Innerhalb der Dateien markieren `/* ---------------- ... ---------------- */`
  die Abschnitte.
- **`ctx.ellipse` immer mit allen 7 Argumenten aufrufen** — Kurzformen haben
  früher zum Hängen des Spiels geführt.
- Alle Kommentare und Bezeichner sind **Englisch**, aller Spieltext
  (Toasts, Titel, HUD) ist **Deutsch**.
- Schleimball in Level 1 und Schleime in Level 2 teilen `drawSlime()` — so lassen.

## Testen

```bash
npm install          # einmalig
npm run dev          # Dev-Server (Browser)
npm run typecheck    # tsc --noEmit
npm run test:unit    # Vitest-Unit-Tests
npm run test:e2e     # Playwright-E2E-Tests (startet Vite auf Port 4173)
npm run check        # typecheck + Unit-Tests + Build
npm run build        # Produktions-Build nach dist/
```

- Unit-Tests decken Kernlogik, Level-Zustandsmaschinen, Level-Sprünge,
  Totem/INV-Angriffe und den Debug-Parameter-Parser ab.
- E2E-Tests spielen Level 1 → 2 → 3 im echten Browser durch (inkl.
  INV-STOMP-/Schwert-/Wurfstern-Checks, Totem, Sieg/Neustart) und prüfen
  auf 0 Konsolen-Fehler.
- Zum manuellen Testen: `?level=3&area=cave` bzw. `?level=2` öffnen oder
  in der Konsole `__box.jumpToLevel(3, { area: 'world' })` nutzen.