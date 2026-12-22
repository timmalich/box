import type { Game, Level1State } from '../../game/types.js';
import { GROUND } from '../../config.js';
import { newBox } from '../../core/box.js';
import { toast } from '../../core/effects.js';

export function createLevel1State(): Level1State {
  const plat = { x: 200, y: 268, w: 620, h: 16 };
  return {
    plat,
    ladder: { x: 296, y: 268, w: 46 },
    ball: { x: 560, y: plat.y - 24, r: 24, vy: 0, squash: 0, gone: false },
    chest: { x: 640, y: plat.y, opened: 0, risen: false },
    mask: { x: 0, y: 0, fly: 0 },
    portal: { x: 760, y: plat.y - 64, w: 48, h: 64, on: 0 },
    stage: 'go',
    t: 0,
    t2: 0,
  };
}

export function resetLevel1(game: Game): void {
  game.level = 1;
  game.l1 = createLevel1State();
  game.box = newBox(80, GROUND - 30);
  game.box.lives = 3;
  game.parts = [];
  toast(game, 'Level 1: Klettere die Leiter hoch!');
}
