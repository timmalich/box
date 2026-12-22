import type { Game } from '../../game/types.js';
import { GROUND } from '../../config.js';
import { burst, toast } from '../../core/effects.js';
import { climb, ladderOf, moveBox, onLadder, solidsOf } from '../../core/physics.js';
import { spawnTree, updateCarried, updateL2Enemies, updateL2Shots } from './enemies.js';
import { updateL2Phase } from './phases.js';

export function updateLevel2(game: Game): void {
  const b = game.box;
  const L2 = game.l2;
  const input = game.input;
  const sfx = game.audio.sfx;

  L2.t++;
  if (b.inv > 0) b.inv--;
  if (b.attackT > 0) b.attackT--;

  /* ----- Movement ----- */
  let mx = 0;
  if (input.keys['ArrowLeft']) mx = -1;
  if (input.keys['ArrowRight']) mx = 1;
  b.facing = mx || b.facing;
  const ladder = ladderOf(game);
  const climbing = onLadder(b, ladder) && (input.keys['ArrowUp'] || input.keys['ArrowDown']);
  if (climbing && ladder) {
    b.vx = 0;
    climb(b, ladder, input.keys['ArrowUp'] ? -2.4 : 2.4);
  } else {
    b.vx = mx * 2.9;
    if (input.press('ArrowUp') && b.onGround) {
      b.vy = -11;
      sfx.jump();
    }
    moveBox(b, solidsOf(game));
  }
  if (Math.abs(b.vx) > 0.1 && b.onGround) b.walkT += 0.25;
  else b.walkT = 0;

  /* ----- Interact / sword ----- */
  if (input.press(' ')) {
    let acted = false;
    if (L2.phase === 'sword' && !b.hasSword && L2.sword) {
      if (Math.abs(b.x + b.w / 2 - L2.sword.x) < 36 && Math.abs(b.y + b.h - L2.sword.y) < 56) {
        b.hasSword = true;
        sfx.sword();
        burst(game, L2.sword.x, L2.sword.y, '#cfe8ff', 16);
        L2.phase = 'tree';
        spawnTree(game);
        toast(game, 'Schwert! Fäll den Baum mit Leertaste!', 3.2);
        acted = true;
      }
    }
    if (
      !acted &&
      L2.phase === 'tree' &&
      L2.tree &&
      L2.tree.hp > 0 &&
      Math.abs(b.x + b.w / 2 - (L2.tree.x + 14)) < 52 &&
      b.y + b.h > GROUND - 120
    ) {
      L2.tree.hp--;
      L2.tree.hitT = 10;
      sfx.tree();
      game.shake = 5;
      burst(game, L2.tree.x + 14, GROUND - 60, '#8a5a2b', 10);
      if (L2.tree.hp <= 0) {
        L2.tree.falling = 1;
        sfx.tree();
        toast(game, 'Der Baum fällt!', 3.2);
      }
      acted = true;
    }
    if (
      !acted &&
      L2.phase === 'chest' &&
      L2.chest &&
      !L2.chest.opened &&
      Math.abs(b.x - L2.chest.x) < 44 &&
      Math.abs(b.y + b.h - L2.chest.y) < 50
    ) {
      L2.chest.opened = 1;
      L2.chest.t = 0;
      sfx.chest();
      toast(game, 'Ein Ninja-Kostüm!', 3.2);
      acted = true;
    }
    if (!acted && b.hasSword) {
      b.attackT = 12;
      sfx.sword();
    }
  }

  updateL2Enemies(game);
  updateL2Shots(game);
  updateL2Phase(game);
  updateCarried(game);
}
