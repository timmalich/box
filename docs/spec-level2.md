# Spec: Level 2 – Vom Schwert zum Ninja-Kampf

Status: umgesetzt und getestet (Stand: 20.12.2026, siehe `docs/Spielstand.md`).

## Original-Eingabe (wörtlich)

> Am Ende von Level eins erscheint ein Portal in das Box hineinlaufen muss.
> Level zwei:
> Box muss springen, um weiter nach oben zu kommen.
> Es erscheinen wütende Schleimbälle (Gegner).
> Sie können auch Box mit kleinen Schleimbällen abschießen.
> Box erhält drei Leben. Wenn Box auf die Gegner draufspringt, kann er sie
> kidnappen.
> Wenn Box alle Gegner gekidnappt hat, erscheint eine Leiter.
> Box muss danach die Leiter hochklettern und findet ein Schwert.
> Er nimmt es.
> Plötzlich erscheint ein Baum mit drei Schleimbällen. Box muss den Baum fällen.
> Danach erscheint eine Truhe. In der Truhe ist ein Nija Kostüm. Er zieht es an,
> wird zu Ninja Box und das Kostüm und die Maske sind danach im Inventar
> erhältlich.
> Danach erscheinen Schleimbälle. Box muss die Schleime mit dem Schwert töten.
> Danach erscheint erneut ein Protal und Level 2 ist beendet.

Spätere Rückmeldung des Nutzers zu Kampffen (wörtlich):

> Wird box getroffen, sollte er trotzdem weiterhin gegner ausschalten können.
> Aktuell muss man warten bis box nicht mehr blinkt ehe sprünge auf gegner
> realisiert werdne.

(Umgesetzt: Angriffe – Stampfen/Kidnap und Schwert – funktionieren auch
während des Unverwundbarkeits-Blinkens `b.inv > 0`; nur der Schadens-Taken-
Zweig ist durch `if(b.inv<=0)` geschützt.)

## Ziel

Level 2 startet als Fat-Box aus Level 1: Springen, Gegner kidnapen, Schwert
finden, Baum fällen, Ninja-Kostüm aus der Truhe, Kampfwelle, Portal → Ende.
Das Fat-Box-Maske-/Kostüm-Setup wandert ins Inventar (Anzeige im HUD).

## Ablauf (Phasen in `L2.phase`)

`jump → ladder → sword → tree → chest → ninja → fight → portal → done`

1. **jump** – Toast: `Level 2: Spring zu den wütenden Schleimen! Stampf sie
   zum Kidnapen!`
   Wütende Schleime (Gegner) schießen kleine Schleimbälle auf Box. 3 Leben;
   Treffer → Rückstoß, Blinken (`b.inv = 90`). Auf einen Gegner springen
   kidnappt ihn (`Geschleppt! Noch X von Y Schleimen!`).
2. **ladder** – Wenn alle Gegner gefangen sind:
   `Alle Schleime sind gefangen! Eine Leiter erscheint – klettere hoch!`
   Box klettert die Leiter hoch.
3. **sword** – `Da liegt ein Schwert! Nimm es mit Leertaste.`
   Schwert aufnehmen → Phase tree.
4. **tree** – Baum mit drei Schleimbällen erscheint.
   `Schwert! Fäll den Baum mit Leertaste!` / beim Fällen: `Der Baum fällt!`
   Unter dem Baum liegt eine Ninja-Truhe: `Unter dem Baum liegt eine
   Ninja-Truhe!`
5. **chest** – Truhe öffnen.
6. **ninja** – `Ein Ninja-Kostüm!` → **Ninja-Box**:
   `NINJA-BOX! Jetzt geht es in den Schleim-Kampf!`
   Kostüm + Maske sind im Inventar; `scale` zurück auf 1.0.
7. **fight** – Kampfwelle: `Vier wütende Schleime! Schwinge dein Schwert oder
   stampf sie!` Schwert-Angriffe UND Stampfen funktionieren, auch während
   des Blinkens.
8. **portal** – Nach dem letzten Schleim:
   `Alle Schleime besiegt! Das Portal öffnet sich!`
9. **done** – Ende von Level 2.

## Details

- 3 Leben (`lives:3`), Herzanzeige im HUD; Unverwundbarkeit 90 Frames mit
  Blinken (`Math.floor(b.inv/4)%2`).
- Kleine feindliche Schleimbälle werden per Kollision abgefeuert
  (`shootT`) und kosten ein Leben.
- Kidnap nur per Springen von oben; kidnappte Gegner zählen mit (`L2.kids`).
- Schwert-Attacke: `b.attackT` (Animation), wirkt auch bei `b.inv > 0`.
- Plattformen one-way; Leitern zum Klettern.
- Fat-Box aus Level 1 bleibt erhalten, bis Ninja-Box auf scale 1.0 zurücksetzt.

## Steuerung

| Taste | Aktion |
|---|---|
| ← / → | Laufen |
| ↑ / ↓ | Klettern an Leitern |
| Leertaste oder ↑ | Springen, Aktion (Schwert aufnehmen, Truhe, Baum fällen), Schwert-Angriff, Stampfen |

## Akzeptanzkriterien

- [x] Alle Phasen des Original-Texts umgesetzt (Sprünge, Gegner + Beschuss,
      3 Leben, Kidnap, Leiter, Schwert, Baum, Ninja-Truhe/Kostüm, Kampfwelle,
      Portal).
- [x] Angriffe funktionieren während des Unverwundbarkeits-Blinkens.
- [x] Alle Toasts auf Deutsch inkl. Umlauten.