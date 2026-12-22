import type { Game } from '../../../game/types.js';
import { GROUND } from '../../../config.js';
import { burst, toast } from '../../../core/effects.js';
import { overlap } from '../../../core/math.js';

/* World-area ambience: gentle animal life + rising hunger. */
export function updateWorldAnimals(game: Game): void {
  const L3 = game.l3!;
  L3.animalT = (L3.animalT || 0) + 1;
  if (!L3.appleGot && L3.hunger < 170) L3.hunger += 0.22; // reaches hunger toast after ~13 s
}

export function updateWorldArea(game: Game): void {
  const L3 = game.l3!;
  const b = game.box;
  const sfx = game.audio.sfx;

  const t = L3.appleTree;
  if (t && t.shakeT > 0) t.shakeT--;
  if (t && t.hp > 0 && L3.appleGot === 0) {
    if (L3.hunger >= 170 && !L3.hungerWarned) {
      L3.hungerWarned = true;
      toast(game, 'Box hat Hunger! Geh zum Apfelbaum und drück Leertaste, wenn du nah dran bist.', 5);
    }
    if (L3.spaceHit) {
      t.hp--;
      t.hitT = 12;
      t.shakeT = 12;
      sfx.pop();
      game.shake = 3;
      if (t.hp <= 0) {
        L3.appleGot = 1;
        L3.hunger = 0;
        L3.hearts = Math.min(L3.hearts + 1, 5);
        b.lives = Math.min(b.lives + 1, 5);
        toast(game, 'Apfelbaum! Du isst den Apfel und bekommst ein neues Herz. 🍎❤', 4);
        burst(game, t.x + 10, t.y, '#ffe066', 20);
      } else {
        toast(game, 'Der Apfel sitzt noch fest … nochmal Leertaste!', 2);
      }
    }
  }
  /* Castle: 3 charging slimes */
  if (L3.worldPhase === 'castle' && L3.slimes.length && !L3.slimes.some((e) => !e.dead)) {
    L3.worldPhase = 'merchant';
    L3.merchantT = 0;
    L3.merchant = { x: 640, y: GROUND - 50, gone: false };
    toast(game, 'Alle Schleime sind besiegt! Ein Händler kommt angerannt …', 4);
  }
  if (L3.worldPhase === 'merchant' && L3.merchant) {
    L3.merchantT++;
    if (L3.merchantT >= 150 && !L3.merchant.gone) {
      L3.merchant.gone = true;
      L3.coins += 100;
      sfx.chest();
      toast(game, 'Der Händler gibt dir 100 Münzen und geht weiter. 🪙', 4);
    }
    if (L3.merchantT >= 300) L3.merchant = null;
  }
  if (L3.worldPhase === 'merchant' && L3.merchantT >= 300 && !L3.portal) {
    L3.worldPhase = 'portal';
    L3.portal = { x: 880, y: GROUND - 120, w: 60, h: 120, on: 0 };
    toast(game, 'Ein neues Portal leuchtet am Ende der grünen Welt! 🌀', 4);
  }
  /* Portal → win */
  if (L3.portal) {
    L3.portal.on = Math.min(1, (L3.portal.on || 0) + 0.04);
    if (L3.portal.on >= 1 && overlap(b.x, b.y, b.w, b.h, L3.portal.x, L3.portal.y, L3.portal.w, L3.portal.h)) {
      game.mode = 'win3';
      game.stateT = 0;
      sfx.win();
      burst(game, b.x + b.w / 2, b.y + b.h, '#ffe066', 26);
    }
  }
}
