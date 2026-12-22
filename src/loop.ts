import type { Game } from './game/types.js';
import { H, W } from './config.js';
import { stepParts } from './core/effects.js';
import { startGame } from './game.js';
import { updateLevel1 } from './levels/level1/update.js';
import { updateLevel2 } from './levels/level2/update.js';
import { updateL3 } from './levels/level3/update.js';
import { resetLevel1 } from './levels/level1/state.js';
import { resetLevel2 } from './levels/level2/state.js';
import { resetLevel3 } from './levels/level3/state.js';
import { drawScene1 } from './levels/level1/scene.js';
import { drawScene2 } from './levels/level2/scene.js';
import { drawScene3 } from './levels/level3/scene.js';
import {
  drawDeadOverlay,
  drawIntro,
  drawPortal1Overlay,
  drawPortal2Overlay,
  drawWinOverlay,
} from './render/overlays.js';

/* Box – Das Würfels-Abenteuer: main loop & state machine */
export function tickGame(game: Game): void {
  game.stateT++;
  /* Input per state */
  if (game.mode === 'intro') {
    if (game.input.press(' ') || game.input.press('Enter')) startGame(game);
  } else if (game.mode === 'playing') {
    if (game.level === 1) updateLevel1(game);
    else if (game.level === 2) updateLevel2(game);
    else updateL3(game);
  } else if (game.mode === 'portal1') {
    if (game.stateT > 130) {
      resetLevel2(game);
      game.mode = 'playing';
    }
  } else if (game.mode === 'portal2') {
    if (game.stateT > 130) {
      resetLevel3(game);
      game.mode = 'playing';
      game.stateT = 0;
    }
  } else if (game.mode === 'dead') {
    if (game.stateT > 40 && (game.input.press(' ') || game.input.press('Enter'))) {
      if (game.level === 3) {
        resetLevel3(game);
        game.stateT = 0;
      } else {
        resetLevel2(game);
      }
      game.mode = 'playing';
    }
  } else if (game.mode === 'win3') {
    if (game.stateT > 60 && (game.input.press('r') || game.input.press('R'))) {
      game.level = 1;
      resetLevel1(game);
      game.mode = 'playing';
    }
  }
  stepParts(game);
}

export function renderGame(ctx: CanvasRenderingContext2D, game: Game): void {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, W, H);
  if (game.shake > 0) {
    ctx.translate((Math.random() - 0.5) * game.shake, (Math.random() - 0.5) * game.shake);
    game.shake *= 0.86;
    if (game.shake < 0.4) game.shake = 0;
  }
  if (game.mode === 'intro') {
    drawIntro(ctx, game);
  } else if (game.mode === 'playing') {
    if (game.level === 1) drawScene1(ctx, game);
    else if (game.level === 2) drawScene2(ctx, game);
    else drawScene3(ctx, game);
  } else if (game.mode === 'portal1') {
    drawScene1(ctx, game);
    drawPortal1Overlay(ctx, game);
  } else if (game.mode === 'portal2') {
    drawScene2(ctx, game);
    drawPortal2Overlay(ctx, game);
  } else if (game.mode === 'dead') {
    if (game.level === 3) drawScene3(ctx, game);
    else drawScene2(ctx, game);
    drawDeadOverlay(ctx, game);
  } else if (game.mode === 'win3') {
    drawScene3(ctx, game);
    drawWinOverlay(ctx, game);
  }
}
