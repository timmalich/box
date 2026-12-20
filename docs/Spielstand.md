# Spielstand: Box – Das Würfels-Abenteuer

Stand: 20.12.2026 — Spiel vollständig spielbar, beide Levels getestet.

## Überblick

- Browsergame in `index.html` (HTML + CSS + Canvas + JavaScript), einfach im
  Browser zu öffnen und leicht als GitHub Page o. Ä. hostbar.
- **Hinweis:** Das frühere Single-File-Prinzip ist aufgehoben – der AI-Agent
  ist für die technische Architektur verantwortlich (siehe `Agents.md`).
  Aktuell liegt das Spiel aber weiterhin komplett in `index.html`.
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
- Portal → Ende.

## Mechaniken

- **Angriffe funktionieren auch während des Unverwundbarkeits-Blinkens**
  (`b.inv > 0`): Stampfen/Kidnap und Schwert sind nicht durch `inv` geschützt —
  nur der Schadens-Taken-Zweig ist durch `if(b.inv<=0)` abgesichert.
- 3 Leben (Herzanzeige).
- Plattformen sind one-way (nur von oben landbar), Leitern zum Klettern.
- Leertaste ist in beiden Levels gleichzeitig Aktion **und** Sprung.

## Steuerung

| Taste | Aktion |
|---|---|
| ← / → | Laufen |
| ↑ / ↓ | Klettern an Leitern |
| Leertaste oder ↑ | Springen, Aktion (Truhe, Schwert, Baum, Kampfwelle), Schwert-Angriff |

## Technische Hinweise / bekannte Stolperfallen

- Die Datei ist in Abschnitte gegliedert, markiert mit
  `/* ---------------- ... ---------------- */`-Kommentaren (Input, Level-Layouts,
  Updates, Drawing, Szenen, Main-Loop).
- **`ctx.ellipse` immer mit allen 7 Argumenten aufrufen** — Kurzformen haben
  früher zum Hängen des Spiels geführt.
- Alle Kommentare und Bezeichner sind **Englisch**, aller Spieltext
  (Toasts, Titel, HUD) ist **Deutsch**.
- Schleimball in Level 1 und Schleime in Level 2 teilen `drawSlime()` — so lassen.

## Testen

1. Syntax: `<script>`-Block aus `index.html` extrahieren und mit
   `node --check` prüfen.
2. Browser: `index.html` öffnen, beide Levels komplett durchspielen.
3. Automatisiert (falls Playwright verfügbar): Full-Playthrough Level 1 → Level 2
   inkl. INV-STOMP-Check (Stampfen mit aktiver Unverwundbarkeit), Ziel: 0
   Konsolen-Fehler.