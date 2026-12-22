import type { Game, LevelNumber, StartLevelOptions } from '../../src/game/types.js';
import { createSilentAudio } from '../../src/core/audio.js';
import { createInput } from '../../src/core/input.js';
import { createGame, startLevel } from '../../src/game.js';
import { tickGame } from '../../src/loop.js';

export function makeGame(level?: LevelNumber, opts?: StartLevelOptions): Game {
  const game = createGame(createInput(), createSilentAudio());
  if (level !== undefined) startLevel(game, level, opts);
  return game;
}

/** Simulate keydown without releasing the key. */
export function keyDown(game: Game, key: string): void {
  if (!game.input.keys[key]) game.input.pressed[key] = true;
  game.input.keys[key] = true;
}

export function keyUp(game: Game, key: string): void {
  game.input.keys[key] = false;
}

/** Press and release a key, leaving it for the next tick to consume. */
export function tapKey(game: Game, key: string): void {
  keyDown(game, key);
  keyUp(game, key);
}

export function clearPressed(game: Game): void {
  for (const k of Object.keys(game.input.pressed)) game.input.pressed[k] = false;
}

export function step(game: Game, frames = 1): void {
  for (let i = 0; i < frames; i++) tickGame(game);
}

export function stepUntil(game: Game, predicate: () => boolean, maxFrames = 500): number {
  let frames = 0;
  while (!predicate() && frames < maxFrames) {
    tickGame(game);
    frames++;
  }
  if (!predicate()) throw new Error(`condition not reached within ${maxFrames} frames`);
  return frames;
}
