import { describe, expect, it } from 'vitest';
import { GROUND } from '../../src/config.js';
import { clearPressed, keyDown, keyUp, makeGame, step, stepUntil, tapKey } from './helpers.js';

function placeOnGround(game: ReturnType<typeof makeGame>, x: number): void {
  game.box.x = x;
  game.box.y = GROUND - game.box.h;
  game.box.vx = 0;
  game.box.vy = 0;
  game.box.onGround = true;
}

describe('Level 2', () => {
  it('starts as Fat-Box with three platform slimes', () => {
    const game = makeGame(2);
    expect(game.level).toBe(2);
    expect(game.l2.phase).toBe('jump');
    expect(game.l2.enemies).toHaveLength(3);
    expect(game.box.fat).toBe(true);
    expect(game.box.scale).toBe(1.1);
  });

  it('kidnaps slimes by stomping, even while invincible', () => {
    const game = makeGame(2);
    const e = game.l2.enemies[0];
    game.box.x = e.x - 2;
    game.box.y = e.y - game.box.h + 8;
    game.box.vy = 2;
    game.box.inv = 50;
    const lives = game.box.lives;
    step(game);
    expect(e.kid).toBe(true);
    expect(game.box.lives).toBe(lives);
    expect(game.box.inv).toBeGreaterThan(0);
    expect(game.toastLog.at(-1)).toContain('Geschleppt');
    expect(game.box.stompedFoe).toBeNull(); // Level 2 doesn't need per-jump guard
  });

  it('ignores contact damage while invincible and hurts when vulnerable', () => {
    const game = makeGame(2);
    const e = game.l2.enemies[1];
    game.box.x = e.x - 2;
    game.box.y = e.y - game.box.h + 5;
    game.box.vy = 0;
    game.box.inv = 50;
    step(game);
    expect(game.box.lives).toBe(3);
    expect(e.kid).toBe(false);

    game.box.x = e.x - 2;
    game.box.y = e.y - game.box.h + 5;
    game.box.vy = 0;
    game.box.inv = 0;
    step(game);
    expect(game.box.lives).toBe(2);
    expect(game.box.inv).toBeGreaterThan(0);
  });

  it('moves jump -> ladder -> sword -> tree -> chest -> ninja -> fight -> portal', () => {
    const game = makeGame(2);
    const L2 = game.l2;

    // Kidnap the remaining slimes; transition to ladder phase.
    L2.enemies[0].kid = true;
    L2.enemies[1].kid = true;
    step(game); // only 1 of 3 kidnapped
    expect(L2.phase).toBe('jump');
    L2.enemies[2].kid = true;
    step(game);
    expect(L2.phase).toBe('ladder');
    expect(L2.ladder).toEqual({ x: 80, y: 180, w: 44 });
    expect(L2.swordPlat).toEqual({ x: 30, y: 180, w: 170, h: 14 });
    expect(L2.sword).toEqual({ x: 150, y: 158 });
    expect(L2.plats).toHaveLength(5);

    // Stand on the sword platform -> sword phase.
    game.box.x = 60;
    game.box.y = 150;
    game.box.vy = 0;
    game.box.onGround = true;
    step(game);
    expect(game.box.y).toBe(150);
    expect(L2.phase).toBe('sword');

    // Pick up the sword.
    game.box.x = L2.sword!.x - game.box.w / 2;
    game.box.y = 150;
    game.box.vy = 0;
    tapKey(game, ' ');
    step(game);
    expect(game.box.hasSword).toBe(true);
    expect(L2.phase).toBe('tree');
    expect(L2.tree?.hp).toBe(3);
    expect(L2.tree?.x).toBe(430);
    expect(game.toastLog.at(-1)).toContain('Schwert');

    // Hit the tree three times.
    placeOnGround(game, 430);
    for (let i = 0; i < 3; i++) {
      clearPressed(game);
      tapKey(game, ' ');
      step(game);
    }
    expect(L2.tree?.hp).toBe(0);
    expect(L2.tree?.falling).toBe(1);
    stepUntil(game, () => L2.phase === 'chest', 100);
    expect(L2.chest).toMatchObject({ x: 430, y: GROUND - 36, opened: 0 });
    expect(game.shake).toBeGreaterThan(0);

    // Open the chest.
    placeOnGround(game, 430);
    clearPressed(game);
    tapKey(game, ' ');
    step(game);
    expect(L2.chest?.opened).toBe(1);
    expect(L2.phase).toBe('chest');
    stepUntil(game, () => L2.phase === 'ninja', 50);
    expect(game.box.ninja).toBe(true);
    expect(game.box.scale).toBe(1);
    expect(L2.chest?.t).toBe(36);

    // Fight wave spawns after the ninja delay (the transition tick already counts as t2 = 1).
    step(game, 54);
    expect(L2.phase).toBe('ninja');
    step(game);
    expect(L2.phase).toBe('fight');
    expect(L2.enemies).toHaveLength(7);
    expect(L2.enemies.filter((e) => e.fight && !e.dead)).toHaveLength(4);

    // Stomp kills a fight slime while invincible.
    const fightSlime = L2.enemies[3];
    fightSlime.x = 640;
    fightSlime.y = GROUND - fightSlime.h;
    fightSlime.vy = 0;
    game.box.inv = 300;
    game.box.x = fightSlime.x - 2;
    game.box.y = fightSlime.y - game.box.h + 6;
    game.box.vy = 2;
    step(game);
    expect(fightSlime.dead).toBe(true);
    expect(game.box.lives).toBe(3);
    expect(game.box.inv).toBeGreaterThan(0);

    // Sword kills another fight slime while invincible.
    const swordTarget = L2.enemies[4];
    swordTarget.x = 300;
    swordTarget.y = GROUND - swordTarget.h;
    swordTarget.vx = 0;
    swordTarget.vy = 0;
    swordTarget.onG = false;
    swordTarget.hopT = 999;
    game.box.x = 300 - game.box.w - 10;
    game.box.y = GROUND - game.box.h;
    game.box.vy = 0;
    game.box.vx = 0;
    game.box.facing = 1;
    game.box.attackT = 12;
    game.box.inv = 300;
    step(game);
    expect(swordTarget.dead).toBe(true);
    expect(game.box.inv).toBeGreaterThan(0);

    // Clear the rest -> portal phase.
    for (const e of L2.enemies) if (e.fight) e.dead = true;
    step(game);
    expect(L2.phase).toBe('portal');
    expect(L2.portal).toMatchObject({ x: 880, y: GROUND - 70, w: 48, h: 70 });
    expect(L2.portal!.on).toBeGreaterThan(0);
    stepUntil(game, () => L2.portal!.on >= 1, 60);

    game.box.x = L2.portal!.x;
    game.box.y = L2.portal!.y;
    step(game);
    expect(game.mode).toBe('portal2');
    expect(game.stateT).toBe(0);

    // Portal 2 transitions to Level 3 after 130 frames.
    step(game, 130);
    expect(game.mode).toBe('portal2');
    step(game);
    expect(game.mode).toBe('playing');
    expect(game.level).toBe(3);
    expect(game.l3?.area).toBe('house');
    expect(game.l3?.phase).toBe('heart');
    expect(game.box.ninja).toBe(true);
    expect(game.box.hasSword).toBe(true);
    expect(game.stateT).toBe(0);
  });

  it('lets the player climb the ladder after all slimes are kidnapped', () => {
    const game = makeGame(2);
    const L2 = game.l2;
    for (const e of L2.enemies) e.kid = true;
    step(game);
    expect(L2.phase).toBe('ladder');
    placeOnGround(game, L2.ladder!.x + 6);
    keyDown(game, 'ArrowUp');
    stepUntil(game, () => L2.phase === 'sword', 400);
    keyUp(game, 'ArrowUp');
    expect(game.box.y + game.box.h).toBeLessThanOrEqual(184);
  });
});
