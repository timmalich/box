import { describe, expect, it } from 'vitest';
import { GROUND } from '../../src/config.js';
import { clearPressed, keyDown, keyUp, makeGame, step, stepUntil, tapKey } from './helpers.js';

describe('Level 1', () => {
  it('starts with the expected layout and can jump', () => {
    const game = makeGame(1);
    expect(game.mode).toBe('playing');
    expect(game.level).toBe(1);
    expect(game.box.x).toBe(80);
    expect(game.box.y).toBe(GROUND - 30);
    expect(game.l1.stage).toBe('go');
    expect(game.l1.ball.gone).toBe(false);
    expect(game.l1.chest.risen).toBe(false);
    expect(game.l1.portal.on).toBe(0);

    step(game); // settle on ground
    expect(game.box.onGround).toBe(true);
    tapKey(game, ' ');
    step(game);
    expect(game.box.vy).toBeLessThan(0);
  });

  it('climbs the ladder to the platform', () => {
    const game = makeGame(1);
    step(game);
    game.box.x = 313;
    keyDown(game, 'ArrowUp');
    stepUntil(game, () => game.box.y + game.box.h <= game.l1.plat.y + 2, 200);
    keyUp(game, 'ArrowUp');
    expect(game.box.y + game.box.h).toBeLessThanOrEqual(game.l1.plat.y + 2);
  });

  it('completes the ball -> chest -> mask -> Fat-Box -> portal flow', () => {
    const game = makeGame(1);

    // Land on the slime ball.
    const ball = game.l1.ball;
    game.box.x = ball.x - game.box.w / 2;
    game.box.y = ball.y - ball.r - game.box.h - 2;
    game.box.vy = 2;
    step(game);
    expect(game.l1.stage).toBe('squash');
    expect(game.l1.ball.squash).toBeGreaterThan(0);

    // Ball flattens, chest rises, stage becomes chest.
    stepUntil(game, () => game.l1.chest.risen, 300);
    stepUntil(game, () => game.l1.ball.gone, 50);
    expect(game.l1.ball.gone).toBe(true);
    stepUntil(game, () => game.l1.stage === 'chest', 200);

    // Open the chest with Space.
    game.box.x = game.l1.chest.x;
    game.box.y = game.l1.chest.y - game.box.h;
    game.box.vy = 0;
    game.box.onGround = true;
    clearPressed(game);
    tapKey(game, ' ');
    step(game);
    expect(game.l1.chest.opened).toBe(1);
    expect(game.l1.stage).toBe('mask');

    stepUntil(game, () => game.l1.stage === 'transform', 200);
    stepUntil(game, () => game.l1.stage === 'fat', 100);
    expect(game.box.fat).toBe(true);
    expect(game.box.scale).toBeCloseTo(1.1);

    stepUntil(game, () => game.l1.portal.on >= 1, 100);
    game.box.x = game.l1.portal.x;
    game.box.y = game.l1.portal.y;
    step(game);
    expect(game.mode).toBe('portal1');
    expect(game.stateT).toBe(0);

    // Portal transition to Level 2 after 130 frames.
    step(game, 130);
    expect(game.mode).toBe('portal1');
    step(game);
    expect(game.mode).toBe('playing');
    expect(game.level).toBe(2);
    expect(game.l2.phase).toBe('jump');
    expect(game.box.fat).toBe(true);
    expect(game.box.scale).toBe(1.1);
  });
});
