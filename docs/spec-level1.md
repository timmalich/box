# Spec: Level 1 – Die Schleimball-Challenge

Status: umgesetzt und getestet (Stand: 20.12.2026, siehe `docs/Spielstand.md`).

## Original-Eingabe (wörtlich)

> Erstelle ein Browser Spiel.
> Der Spielbare Charakter heißt "Box". Er ist ein kleiner Würfel mit Augen,
> Mund, Beine, Arme.
> Box soll Challenges schaffen. (Challenge 1 = Level 1):
> - Box muss eine Leiter hoch kletter, dann findet er eine Kugel (SChleimball)
>   mit Augen und Mund und er muss auf die Kugel drauf springen. Dadurch wird
>   sie zerquetscht und eine Truhe erscheint.
> - Box öffnet die Truhe, darin ist eine Maske, er zieht sie an und wird
>   dadurch zu "Fat-Box". Er wird 10% größer und bekommt einen dicken bauch.

Spätere Rückmeldung des Nutzers zu Level 1 (wörtlich):

> Level 1 der Schleim sieht noch nicht richtig aus. Nimm den gleichen Schleim
> wie aus level 2.

(Umgesetzt: Level-1-Ball verwendet `drawSlime()` aus Level 2 – gleiche Optik,
nur mit gereizten Augen/Mund. Diese Gemeinsamkeit darf nicht getrennt werden.)

## Ziel

Box erklettert eine Leiter, stampft den Schleimball platt, findet in einer
Truhe eine Maske und verwandelt sich zur **Fat-Box** (+10 % Größe, dicker
Bauch). Am Ende öffnet sich ein Portal zu Level 2.

## Ablauf (Stages in `L1.stage`)

`go → squash → chest → mask → transform → fat → portal`

1. **go** – Toast: `Level 1: Klettere die Leiter hoch!`
   Box klettert mit ↑/↓ die Leiter auf die obere Plattform.
2. **squash** – Auf den Schleimball springen (Landung von oben, Ball
   `ball.squash` wächst). Toast:
   `Zack! Der Schleimball ist platt – eine Truhe erscheint!`
   Die Truhe fährt auf der Plattform hoch.
3. **chest** – Box steht nah genug an der Truhe und drückt Aktion
   (Leertaste/↑). Toast: `Eine Maske!`
4. **mask** – Die Maske fliegt zu Box.
5. **transform** – Transformations-Effekt, `b.scale` wächst auf 1.1.
6. **fat** – Toast: `FAT-BOX! Und am Ende des Weges öffnet sich ein Portal…`
   Das Portal fährt auf; Box läuft hinein → Wechsel zu Level 2.

## Details

- Fat-Box: `scale 1.1`, `b.fat = true` (dicker Bauch im Drawing).
- Der Level-1-Schleimball teilt `drawSlime()` mit den Level-2-Schleimen.
- Stomp nur von oben wirksam (`b.vy > 0`, Landung auf dem Ball).
- Kein Sturz in die Leere möglich (Boden ist gefüllt).
- Der Fat-Box-Zustand wird nach Level 2 mitgenommen (Ninja-Box setzt
  später auf `scale 1.0` zurück).

## Steuerung

| Taste | Aktion |
|---|---|
| ← / → | Laufen |
| ↑ / ↓ | Klettern an der Leiter |
| Leertaste oder ↑ | Springen, Aktion (Truhe öffnen) |

## Akzeptanzkriterien

- [x] Leiter, Schleimball-Stomp, Truhe, Maske, Fat-Box-Transformation,
      Portal – alle umgesetzt und im Browser durchgespielt.
- [x] Level-1-Schleim sieht wie der Level-2-Schleim aus (gemeinsames
      `drawSlime()`).
- [x] Alle Toasts auf Deutsch inkl. Umlauten.