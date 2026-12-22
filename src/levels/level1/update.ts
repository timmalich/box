import type { Game } from '../../game/types.js';
import { overlap } from '../../core/math.js';
import { burst, toast } from '../../core/effects.js';
import { climb, ladderOf, moveBox, onLadder, solidsOf } from '../../core/physics.js';

export function updateLevel1(game: Game): void {
  const b = game.box;
  const L1 = game.l1;
  L1.t++;
  const input = game.input;
  const sfx = game.audio.sfx;
  const actKey = input.pressed[' '] || input.pressed['ArrowUp']; // Space/Up: action OR jump

  // Movement
  let mx = 0;
  if (input.keys['ArrowLeft']) mx = -1;
  if (input.keys['ArrowRight']) mx = 1;
  b.facing = mx || b.facing;
  const ladder = ladderOf(game);
  const climbing = onLadder(b, ladder) && (input.keys['ArrowUp'] || input.keys['ArrowDown']);
  if (climbing && ladder) {
    b.vx = 0;
    climb(b, ladder, input.keys['ArrowUp'] ? -2.4 : 2.4);
    if (input.press('ArrowUp') && b.y + b.h <= L1.plat.y + 2) {
      b.y = L1.plat.y - b.h;
    }
  } else {
    b.vx = mx * 2.7;
    if ((input.press('ArrowUp') || input.press(' ')) && b.onGround) {
      b.vy = -10.5;
      sfx.jump();
    }
    moveBox(b, solidsOf(game));
  }
  if (Math.abs(b.vx) > 0.1 && b.onGround) b.walkT += 0.25;
  else b.walkT = 0;

  // Slime ball
  const ball = L1.ball;
  if (ball && !ball.gone) {
    if (ball.squash > 0) {
      ball.squash += 0.12;
      if (ball.squash > 1 && !L1.chest.risen) {
        L1.chest.risen = true;
        sfx.pop();
        burst(game, ball.x, ball.y, '#7ed957', 18);
      }
      if (ball.squash > 1.6) ball.gone = true;
    } else if (L1.stage === 'go') {
      // Landing on the ball?
      if (
        b.vy > 0 &&
        b.x + b.w > ball.x - ball.r &&
        b.x < ball.x + ball.r &&
        b.y + b.h >= ball.y - ball.r - 6 &&
        b.y + b.h <= ball.y + 10
      ) {
        ball.squash = 0.01;
        b.vy = -8;
        sfx.stomp();
        game.shake = 6;
        L1.stage = 'squash';
        toast(game, 'Zack! Der Schleimball ist platt – eine Truhe erscheint!');
      }
    }
  }

  // Chest
  const ch = L1.chest;
  if (ch.risen) {
    ch.y += (L1.plat.y - 34 - ch.y) * 0.15;
    if (L1.stage === 'squash' && ch.y <= L1.plat.y - 33) {
      L1.stage = 'chest';
    }
    if (
      L1.stage === 'chest' &&
      actKey &&
      Math.abs(b.x - ch.x) < 40 &&
      Math.abs(b.y + b.h - ch.y) < 50
    ) {
      ch.opened = 1;
      sfx.chest();
      L1.stage = 'mask';
      L1.mask.x = ch.x;
      L1.mask.y = ch.y - 20;
      toast(game, 'Eine Maske!');
    }
  }

  // Mask flies to Box
  if (L1.stage === 'mask') {
    const m = L1.mask;
    m.fly += 0.05;
    m.x += (b.x + b.w / 2 - m.x) * 0.12;
    m.y += (b.y + 6 - m.y) * 0.12;
    if (m.fly > 1.4) {
      L1.stage = 'transform';
      L1.t2 = 0;
      sfx.transform();
      burst(game, b.x + b.w / 2, b.y + 10, '#fff', 24);
    }
  }

  // Transform into Fat-Box
  if (L1.stage === 'transform') {
    L1.t2++;
    b.scale = 1 + 0.1 * Math.min(1, L1.t2 / 30);
    if (L1.t2 > 34) {
      b.scale = 1.1;
      b.fat = true;
      L1.stage = 'fat';
      toast(game, 'FAT-BOX! Und am Ende des Weges öffnet sich ein Portal…');
    }
  }

  // Portal appears
  if (L1.stage === 'fat') {
    const p = L1.portal;
    p.on += 0.04;
    if (p.on > 1) p.on = 1;
    if (p.on >= 1 && overlap(b.x, b.y, b.w, b.h, p.x, p.y, p.w, p.h)) {
      game.mode = 'portal1';
      game.stateT = 0;
      sfx.portal();
    }
  }
}
