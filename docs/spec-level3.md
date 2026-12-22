# Spec: Level 3 – Der Jing-Jang-Box und die grüne Welt

Status: umgesetzt und getestet (Stand: 22.12.2026, siehe `docs/Spielstand.md`).

## Original-Eingabe (wörtlich)

> # Level 3
> ## Story Line
> - Box erhält ein neues Leben (Herz) und hat somit 4 Leben.
> - Plötzlich kommt ein neuere wütendender Schleimball aber schießt nicht
>   sondern er schlägt.
> - Box findet ein Haus, er geht rein, er ist müde. Er schläft ein bischen.
> - Auf einmal hört er einen SChreif (Hilfe ).
> - Er geht zu der Stelle wo der Hilfe schrei herkam. Davor fand er aber noch
>   ein Herz. Als er dahin schaute erstarte er. Wütende schleimbälle waren da.
>   Sie halten einen anderen Box gefangen. Der Spieler muss ihn befreien.
> - Dann erscheint eine größe Höhle, der Spieler ist neugierig und geht rein
>   (Es sind gruselige Geräusche zu hören).
> - Plötzlich erscheinen zwei Truhen, in einer ist etwas für das Inventar. Es
>   sind Ninja Wurfsterne mit denen der Spieler auch von weitem angreifen kann.
> - In der anderen ist ein Totem zur Wiederbelebung.
> - Es erscheinen Treppen die nach unten führen. Der Spielger geht geht nach
>   vorne und plötzlich wurde der Ausgang versperrt, er kann also nur nach
>   unten gehen.
> - Auf einmal leucht es Hell. Es war ein "Jing Jang" Box der gefangen war.
>   Man braucht 10 Schläge um ihn aus seinem Gefängnis zu befreien.
> - Nachdem der Jing Jang Box befreit wurde sagte er: "Ich werde dir helfen 10
>   Schleimbälle zu zerstören, aber pass auf es sind besondere Schleimbälle.
>   Du musst 2 Mal angreifen, um sie zu zerstören.".
> - Danach erscheint eine Leiter nach oben.
> - Nachdem der Spieler sie hoch gekletter ist, sieht er eine Welt mit ganz
>   vielen Bäumen, Büschen, Tieren und anderen Boxen, aber auch SChleimbälle -
>   einfach alles.
> - Der Spieler hat Hunger, geht zu einem Apfelbaum und pflückt einen Apfel.
>   Der Apfel ist sehr lecker und gibt ihm ein neues Herz.
> - Ganz hinten sieht man ein SChloss mit sehr viel dunkelheit herum.
> - Es kommen 3 Schleimbälle auf ihn zugerannt.
> - Dann kommt ein Box Händler und gibt ihm 100 Münzen und sagt: "Damit kann
>   man Sachen kaufen." Der Händler geht wieder weg es erscheint ein neues
>   Portal.

## Geist der Story

Level 3 ist die große Reise: Box wird gerettet, taucht in eine gruselige
Höhle ab, befreit den Jing-Jang-Box, erkämpft sich mit seinen neuen
Ninja-Wurfsternen den Weg nach oben und landet in einer üppigen Welt – bis
ein dunkles Schloss und ein mysteriöser Händler das Level krönen.

## Aufbau: drei Bereiche

### Bereich 1 – Daheim (Haus & Rettung)

Phasen: `heart → punch → house → sleep → cry → rescue → caveIn`

1. Erstes Herz auf einem Sockel → Box hat fortan 4 Leben.
2. Ein neuer wütender Schleimball schlägt (Nahkampf, schießt **nicht**) –
   besiegen (Stampfen/Schwert/Sterne).
3. Haus: Box geht hinein, ist müde und schläft kurz (ZZZ-Partikel, Innenraum
   mit Bett).
4. „Hilfe!"-Schrei → unterwegs findet Box noch ein Herz (5 Leben).
5. Wütende Schleime halten einen anderen Box gefangen → alle besiegen →
   der gefangene Box wird befreit (jubelt und läuft davon).
6. Eine große Höhle erscheint → hineingehen.

### Bereich 2 – Die Höhle

Phasen: `chests → stairs → jjang → specials → ladder`

- Finstere Höhle, grüne Kristalle, gelegentliche gruselige Geräusche.
- Truhe A: **30 Ninja-Wurfsterne** (Fernkampf mit **X**).
- Truhe B: **Wiederbelebungstotem** – rettet Box einmal nach dem Tod.
- Treppen führen nach unten; nach vorne gehen → der Ausgang wird durch
  einen Lichtwall versperrt.
- Helles Licht: der **Jing-Jang-Box** ist gefangen – **10 Treffer** befreien
  ihn (Stampfen, Schwert oder Sterne).
- Er hilft: „Ich werde dir helfen, 10 Schleimbälle zu zerstören … sie brauchen
  2 Mal angreifen." → **10 besondere Schleime mit 2 HP**, Jing-Jang schießt
  alle 120 Frames hilfsweise mit.
- Danach erscheint eine Leiter nach oben.

### Bereich 3 – Die grüne Welt

Phasen: `world → castle → portal`

- Viele Bäume, Büsche, Tiere (Hase, Vogel), andere Boxen und Schleime.
- **Hunger** steigt → Toast → Apfel vom Apfelbaum pflücken (Leertaste in
  Reichweite) → lecker → **neues Herz**.
- Ganz hinten ein dunkles Schloss → **3 Schleime rennen** auf Box los.
- Danach kommt der **Box-Händler**: 100 Münzen („Damit kann man Sachen
  kaufen.") → er geht, ein **neues Portal** erscheint.
- Portal betreten → Level 3 geschafft (Sieg-Bildschirm, R = von vorn).

## Steuerung (zusätzlich zu Level 1/2)

| Taste | Aktion |
|---|---|
| X | Ninja-Wurfstern werfen (Fernkampf, nur wenn Sterne vorhanden) |

## Mechaniken

- Herzen werden bis **5 Leben** anzeigebar (HUD).
- Wurfsterne sind Fernkampfangriffe und funktionieren – wie alle Angriffe –
  auch bei `b.inv > 0`; nur der Schadens-Zweig ist geschützt.
- Besondere Schleime: 2 HP (zwei Treffer). Jing-Jang-Box: 10 HP, schwebt
  auf und ab (nah: stampfen/schweren, fern: Sterne).
- Wiederbelebungstotem: einmalige Rettung bei 0 Leben (zurück auf 2 Leben,
  kurze Unverwundbarkeit), danach verbraucht.
- Fat-/Ninja-Optik und Schwert aus Level 2 bleiben erhalten.

## Akzeptanzkriterien

- [x] Alle drei Bereiche sind von Anfang bis Ende spielbar (vollständiger
      Playthrough ohne Softlocks).
- [x] Alle Story-Momente der Original-Eingabe sind umgesetzt (Herzen,
      schlägender Schleim, Haus+Schlaf, „Hilfe!"+Rettung, Höhle mit
      Gruseligem, beide Truhen, versperrter Ausgang, Jing-Jang 10 Treffer,
      10 Sonder-Schleime à 2 Treffer, Leiter, üppige Welt, Hunger+Apfel+Herz,
      Schloss-Attacke, Händler mit 100 Münzen, Portal).
- [x] X wirft Wurfsterne als Fernkampf-Funktion; Angriffe bleiben bei
      Unverwundbarkeit wirksam; `ctx.ellipse` immer mit 7 Argumenten;
      `drawSlime()` bleibt für Level-1/2/3-Schleime geteilt.
- [x] Spieltexte deutsch (inkl. Umlaute), Code/Kommentare englisch.
- [x] `node --check` auf den extrahierten `<script>`-Block: fehlerfrei.
- [x] Playwright-Full-Playthrough inkl. INV-STOMP-Check: 0 Konsolen-Fehler.