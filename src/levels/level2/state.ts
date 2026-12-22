import type { Game, Level2State } from '../../game/types.js';
import { GROUND } from '../../config.js';
import { newBox } from '../../core/box.js';
import { toast } from '../../core/effects.js';

export function createLevel2State(): Level2State {
  return {
    phase: 'jump',
    t: 0,
    plats: [
      { x: 140, y: 400, w: 120, h: 14 },
      { x: 330, y: 330, w: 120, h: 14 },
      { x: 540, y: 270, w: 130, h: 14 },
      { x: 740, y: 210, w: 150, h: 14 },
    ],
    enemies: [
      { x: 360, y: 330 - 22, plat: 1, vx: 0.8, vy: 0, w: 26, h: 22, hp: 1, shootT: 60, kid: false, dead: false },
      { x: 570, y: 270 - 22, plat: 2, vx: -0.8, vy: 0, w: 26, h: 22, hp: 1, shootT: 90, kid: false, dead: false },
      { x: 790, y: 210 - 22, plat: 3, vx: 0.8, vy: 0, w: 26, h: 22, hp: 1, shootT: 45, kid: false, dead: false },
    ],
    shots: [],
    tree: null,
    chest: null,
    sword: null,
    portal: null,
    kids: 0,
    needKids: 3,
    treeHp: 3,
    fightWave: 0,
    portalOn: 0,
    ladder: null,
    swordPlat: null,
  };
}

export function resetLevel2(game: Game): void {
  game.level = 2;
  game.l2 = createLevel2State();
  game.box = newBox(60, GROUND - 30);
  game.box.scale = 1.1;
  game.box.fat = true; // Fat-Box carried over from Level 1
  game.parts = [];
  toast(game, 'Level 2: Spring zu den wütenden Schleimen! Stampf sie zum Kidnapen!');
}
