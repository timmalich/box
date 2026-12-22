import type { Game } from '../../game/types.js';
import { climb, ladderOf, moveBox, onLadder, solidsOf } from '../../core/physics.js';
import { toast } from '../../core/effects.js';
import { updateEnemies, updateL3Shots, updateL3Shots2 } from './foes.js';
import { updateWorldAnimals } from './phases/world.js';
import { updateL3Phase } from './phases/index.js';

export function updateL3(game: Game): void {
  const L3 = game.l3!;
  const b = game.box;
  const input = game.input;
  const sfx = game.audio.sfx;
  L3.t++;
  const cx = b.x + b.w / 2;
  if (b.attackT > 0) b.attackT--;
  /* Shurikens (X) – only while stars are in the inventory */
  if (input.press('x') || input.press('X')) {
    if (L3.stars > 0) {
      L3.stars--;
      sfx.pop();
      L3.shots.push({
        x: b.x + (b.facing > 0 ? b.w : 0),
        y: b.y + 14,
        vx: b.facing * 7.5,
        life: 90,
        rot: 0,
      });
    } else if (L3.t % 90 === 0) {
      toast(game, 'Keine Wurfstern mehr!', 2);
    }
  }
  updateL3Shots(game);
  /* Movement (no box pickup in Level 3) */
  let mx = 0;
  if (input.keys['ArrowLeft']) mx = -1;
  if (input.keys['ArrowRight']) mx = 1;
  if (input.keys['ArrowUp']) {
    if (onLadder(b, ladderOf(game))) climb(b, ladderOf(game)!, -2.4);
    else if (b.onGround) {
      b.vy = -11;
      b.stompedFoe = null;
      sfx.jump();
    }
  }
  if (input.keys['ArrowDown'] && onLadder(b, ladderOf(game))) climb(b, ladderOf(game)!, 2.4);
  if (mx === 0) {
    b.walkT = 0;
  } else {
    b.walkT += 0.3;
    b.facing = mx;
  }
  b.vx = mx * 2.9;
  const solids3 = solidsOf(game);
  moveBox(b, solids3);
  /* Light wall blocks the cave exit (only the stairs go on) */
  if (L3.area === 'cave' && L3.lightWall && b.x + b.w > 860) b.x = 860 - b.w;
  if (b.inv > 0) b.inv--;
  /* Sword swing (Space). The apple pick-up in the world area claims
     Space first, so it is not stolen from there. */
  L3.spaceHit = false;
  if (input.press(' ')) {
    const t3 = L3.appleTree;
    const appleNear =
      L3.area === 'world' &&
      t3 &&
      t3.hp > 0 &&
      !L3.appleGot &&
      Math.abs(cx - (t3.x + 10)) < 58 &&
      b.y + b.h < t3.y + 30 &&
      b.y + b.h > t3.y - 80;
    if (appleNear) L3.spaceHit = true; // handled by updateL3Phase
    else if (b.hasSword) {
      b.swingId = (b.swingId || 0) + 1;
      b.attackT = 12;
      sfx.sword();
    }
  }
  updateEnemies(game);
  if (L3.area === 'world') updateWorldAnimals(game);
  updateL3Shots2(game);
  updateL3Phase(game);
}
