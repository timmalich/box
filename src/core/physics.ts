import type { Box, Game, Ladder, Rect } from '../game/types.js';
import { GRAV, GROUND, W } from '../config.js';

export function solidsOf(game: Game): Rect[] {
  if (game.level === 1) return [game.l1.plat];
  if (game.level === 3) return game.l3 ? game.l3.solids : [];
  return game.l2.plats;
}

export function ladderOf(game: Game): Ladder | null {
  if (game.level === 1) return game.l1.ladder;
  if (game.level === 3) return game.l3 ? game.l3.ladder : null;
  return game.l2.ladder || null;
}

export function moveBox(b: Box, solids: Rect[]): void {
  const prevBottom = b.y + b.h;
  b.x += b.vx;
  if (b.x < 0) b.x = 0;
  if (b.x + b.w > W) b.x = W - b.w;
  b.vy += GRAV;
  if (b.vy > 14) b.vy = 14;
  b.y += b.vy;
  b.onGround = false;
  // Ground
  if (b.y + b.h >= GROUND) {
    b.y = GROUND - b.h;
    b.vy = 0;
    b.onGround = true;
  }
  // Platforms (one-way: land from above only)
  for (const p of solids) {
    if (
      b.vy >= 0 &&
      prevBottom <= p.y + 6 &&
      b.x + b.w > p.x + 2 &&
      b.x < p.x + p.w - 2 &&
      b.y + b.h >= p.y &&
      b.y + b.h <= p.y + p.h + 10
    ) {
      b.y = p.y - b.h;
      b.vy = 0;
      b.onGround = true;
    }
  }
}

export function onLadder(b: Box, ladder: Ladder | null): boolean {
  const L = ladder;
  if (!L) return false;
  return b.x + b.w > L.x + 6 && b.x < L.x + L.w - 6 && b.y + b.h > L.y - 10 && b.y < GROUND + 10;
}

export function climb(b: Box, ladder: Ladder, dy: number): void {
  b.vy = 0;
  b.y += dy;
  if (b.y + b.h > GROUND) {
    b.y = GROUND - b.h;
    b.onGround = true;
  }
  if (b.y + b.h <= ladder.y + 4 && b.y + b.h >= ladder.y - 14) {
    // reached the top
    b.y = ladder.y - b.h;
    b.onGround = true;
  }
}
