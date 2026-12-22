import { describe, expect, it } from 'vitest';
import { GROUND } from '../../src/config.js';
import { hurtBox } from '../../src/core/combat.js';
import { mkL3Foe } from '../../src/levels/level3/foes.js';
import { clearPressed, keyDown, keyUp, makeGame, step, stepUntil, tapKey } from './helpers.js';

function placeBox(
  game: ReturnType<typeof makeGame>,
  x: number,
  y: number,
  opts: { vx?: number; vy?: number; facing?: number; inv?: number } = {},
): void {
  const b = game.box;
  b.x = x;
  b.y = y;
  b.vx = opts.vx ?? 0;
  b.vy = opts.vy ?? 0;
  if (opts.facing !== undefined) b.facing = opts.facing;
  if (opts.inv !== undefined) b.inv = opts.inv;
  b.onGround = false;
}

function boxOnGround(game: ReturnType<typeof makeGame>, cx: number, facing = 1): void {
  const b = game.box;
  placeBox(game, cx - b.w / 2, GROUND - b.h, { facing });
}

describe('Level 3 house area', () => {
  it('starts as Ninja-Box in the house area with expected state', () => {
    const game = makeGame(3);
    const L3 = game.l3!;
    expect(game.mode).toBe('playing');
    expect(game.level).toBe(3);
    expect(L3.area).toBe('house');
    expect(L3.phase).toBe('heart');
    expect(L3.totemUsed).toBe(false);
    expect(L3.hasTotem).toBe(false);
    expect(L3.hearts).toBe(1);
    expect(game.box).toMatchObject({
      w: 28,
      h: 46,
      scale: 1,
      ninja: true,
      hasSword: true,
      facing: 1,
      lives: 3,
    });
    expect(L3.solids).toHaveLength(2);
    expect(L3.ladder).toBeNull();
  });

  it('picks up the heart, defeats the punching slime with guarded sword swings while invincible', () => {
    const game = makeGame(3);
    const L3 = game.l3!;
    boxOnGround(game, 150);
    step(game);
    expect(L3.phase).toBe('punch');
    expect(game.box.lives).toBe(4);
    expect(L3.punch).toMatchObject({ kind: 'punch', hp: 2, w: 30, h: 26 });
    expect(game.toastLog.at(-1)).toContain('Neues Leben');

    // Swinging the sword while invincible hurts the slime but does not cost lives.
    const p = L3.punch!;
    p.x = 820;
    placeBox(game, 770, GROUND - game.box.h, { facing: 1, inv: 600 });
    clearPressed(game);
    tapKey(game, ' ');
    step(game);
    expect(p.hp).toBe(1);
    expect(game.box.inv).toBeGreaterThan(0);
    expect(game.box.lives).toBe(4);
    expect(L3.phase).toBe('punch');
    const swingAfterHit = game.box.swingId;

    // The same swing cannot hit the same foe twice.
    game.box.attackT = 12;
    step(game);
    expect(p.hp).toBe(1);
    expect(game.box.swingId).toBe(swingAfterHit);

    // A new Space swing finishes the slime; the phase advances on the next tick.
    clearPressed(game);
    tapKey(game, ' ');
    step(game);
    expect(p.hp).toBeLessThanOrEqual(0);
    expect(p.dead).toBe(true);
    step(game);
    expect(L3.phase).toBe('house');
    expect(L3.house).toEqual({ x: 600, y: GROUND - 130, w: 150, h: 130 });
    expect(game.box.lives).toBe(4);
    expect(game.toastLog.at(-1)).toContain('wütende Schleim');
  });

  it('allows stomping while invincible and ignores contact damage while invincible', () => {
    const game = makeGame(3);
    const L3 = game.l3!;
    boxOnGround(game, 150);
    step(game);
    const p = L3.punch!;
    expect(p.hp).toBe(2);

    // Contact without stomp while invincible: no damage.
    p.x = 300;
    placeBox(game, 300, GROUND - game.box.h, { inv: 300 });
    step(game);
    expect(game.box.lives).toBe(4);
    expect(game.box.inv).toBeGreaterThan(0);
    expect(p.hp).toBe(2);

    // Contact without invincibility: hurts Box.
    placeBox(game, 300, GROUND - game.box.h, { inv: 0 });
    step(game);
    expect(game.box.lives).toBe(3);
    expect(game.box.inv).toBeGreaterThan(0);

    // Stomp while invincible: damages the slime, no contact damage.
    const livesBefore = game.box.lives;
    const hpBefore = p.hp;
    p.x = 300;
    p.y = GROUND - p.h;
    placeBox(game, 300, GROUND - game.box.h - 16, { inv: 400, vy: 2 });
    step(game);
    expect(p.hp).toBe(hpBefore - 1);
    expect(game.box.lives).toBe(livesBefore);
    expect(game.box.inv).toBeGreaterThan(0);
    expect(game.box.stompedFoe).toBe(p);

    // One stomp per jump and foe.
    p.x = 300;
    p.y = GROUND - p.h;
    placeBox(game, 300, GROUND - game.box.h - 16, { inv: 400, vy: 2 });
    game.box.stompedFoe = p;
    step(game);
    expect(p.hp).toBe(hpBefore - 1);
  });

  it('sleeps at the house, rescues Klotzi, takes the heart and enters the cave', () => {
    const game = makeGame(3);
    const L3 = game.l3!;

    // Skip directly to the house beat.
    L3.phase = 'punch';
    L3.punch = { ...mkL3Foe('punch', 800, GROUND - 26), hp: 0 };
    boxOnGround(game, 675);
    step(game);
    expect(L3.phase).toBe('house');
    expect(L3.house).not.toBeNull();

    step(game, 169);
    expect(L3.phase).toBe('house');
    expect(L3.houseRest).toBeGreaterThanOrEqual(169);
    step(game);
    expect(L3.phase).toBe('rescue');
    expect(L3.rescuePhase).toBe(0);
    expect(L3.captive).toEqual({ x: 770, y: GROUND - 46 });
    expect(L3.slimes.map((e) => e.kind)).toEqual(['chaser', 'floater', 'floater']);
    expect(game.toastLog.at(-1)).toContain('HILFE');

    // Defeat all rescue slimes -> Klotzi freed.
    for (const e of L3.slimes) e.dead = true;
    step(game);
    expect(L3.rescuePhase).toBe(2);
    expect(L3.boxSaved).toBe(1);
    expect(L3.captive?.freed).toBe(true);
    expect(game.toastLog.at(-1)).toContain('befreit');

    // Pick up the second heart.
    const livesBefore = game.box.lives;
    boxOnGround(game, 100);
    step(game);
    expect(L3.rescuePhase).toBe(3);
    expect(L3.hearts).toBe(5);
    expect(game.box.lives).toBe(Math.min(5, livesBefore + 1));
    expect(game.toastLog.at(-1)).toContain('Noch ein Herz');

    // Enter the cave.
    boxOnGround(game, 880);
    step(game);
    expect(L3.area).toBe('cave');
    expect(L3.caveChests).toHaveLength(2);
    expect(L3.caveChests.map((c) => c.kind)).toEqual(['shuriken', 'totem']);
    expect(L3.jj?.hp).toBe(10);
    expect(L3.slimes).toHaveLength(0);
    expect(L3.ladder).toBeNull();
    expect(L3.totemUsed).toBe(false);
    expect(game.toastLog.at(-1)).toContain('Gruselige Geräusche');
  });
});

describe('Level 3 cave area', () => {
  it('opens chests for shurikens and the totem, then spawns the ladder', () => {
    const game = makeGame(3, { area: 'cave' });
    const L3 = game.l3!;

    boxOnGround(game, 180);
    step(game);
    const shurikenChest = L3.caveChests.find((c) => c.kind === 'shuriken')!;
    expect(shurikenChest.opened).toBe(true);
    expect(L3.stars).toBe(30);
    expect(L3.ladder).toBeNull();
    expect(game.toastLog.at(-1)).toContain('Wurfsterne');

    boxOnGround(game, 600);
    step(game);
    const totemChest = L3.caveChests.find((c) => c.kind === 'totem')!;
    expect(totemChest.opened).toBe(true);
    expect(L3.hasTotem).toBe(true);
    expect(L3.ladder).toEqual({ x: 610, y: GROUND, w: 28, h: 250 });
    expect(game.toastLog.some((s) => s.includes('Wiederbeleben-Totem'))).toBe(true);
    expect(game.toastLog.at(-1)).toContain('Treppen');
  });

  it('raises the light wall and clamps Box at the exit', () => {
    const game = makeGame(3, { area: 'cave' });
    const L3 = game.l3!;
    for (const c of L3.caveChests) {
      c.opened = true;
    }
    L3.ladder = { x: 610, y: GROUND, w: 28, h: 250 };

    boxOnGround(game, 850);
    step(game);
    expect(L3.lightWall).toBe(1);
    expect(game.toastLog.at(-1)).toContain('Lichtwall');
    expect(game.shake).toBeGreaterThan(0);

    placeBox(game, 850, GROUND - game.box.h);
    step(game);
    expect(game.box.x + game.box.w).toBeLessThanOrEqual(860);
    expect(game.box.x).toBe(860 - game.box.w);
  });

  it('frees Jing-Jang with 10 hits while invincible and starts help shots/specials', () => {
    const game = makeGame(3, { area: 'cave' });
    const L3 = game.l3!;
    const jj = L3.jj!;
    placeBox(game, 650, GROUND - game.box.h, { facing: 1, inv: 900 });
    clearPressed(game);
    for (let i = 0; i < 10; i++) {
      tapKey(game, ' ');
      step(game);
    }
    expect(jj.hp).toBeLessThanOrEqual(0);
    expect(L3.jjFree).toBe(true);
    expect(jj.dead).toBe(true);
    expect(jj.x).toBe(720);
    expect(jj.y).toBe(GROUND - 24);
    expect(jj.w).toBe(24);
    expect(jj.h).toBe(24);
    expect(game.box.inv).toBeGreaterThan(0);
    expect(game.box.lives).toBe(3);
    expect(game.toastLog.some((s) => s.includes('Jing-Jang'))).toBe(true);

    // Help shots appear every 70 frames.
    step(game, 70);
    expect(L3.jjShots.length).toBeGreaterThanOrEqual(1);

    // Special slimes spawn on multiples of 110 (up to 10).
    L3.t = 109;
    step(game);
    expect(L3.specials).toHaveLength(1);
    expect(L3.specials[0]).toMatchObject({ kind: 'special', hp: 2 });
    expect(L3.specialsSpawned).toBe(1);
  });

  it('hits special slimes with shurikens (2 HP) and counts kills', () => {
    const game = makeGame(3, { area: 'cave' });
    const L3 = game.l3!;
    const special = mkL3Foe('special', 300, GROUND - 30);
    L3.specials.push(special);

    placeBox(game, 100, GROUND - game.box.h, { facing: 1, inv: 300 });
    L3.stars = 1;
    clearPressed(game);
    tapKey(game, 'x');
    step(game);
    expect(L3.stars).toBe(0);
    expect(L3.shots).toHaveLength(1);
    const shot = L3.shots[0];
    expect(shot.vx).toBeGreaterThan(0);

    // Put the player shot on the special slime -> first hit.
    L3.shots[0] = { x: special.x + 2, y: special.y + 5, vx: 0, life: 30, rot: 0 };
    step(game);
    expect(special.hp).toBe(1);
    expect(special.dead).toBe(false);
    expect(L3.specialsKilled).toBe(0);

    // Second hit kills it and increments the counter.
    L3.shots.push({ x: special.x + 2, y: special.y + 5, vx: 0, life: 30, rot: 0 });
    step(game);
    expect(special.hp).toBe(0);
    expect(special.dead).toBe(true);
    expect(special.counted).toBe(true);
    expect(L3.specialsKilled).toBe(1);
    expect(game.box.lives).toBe(3);
    expect(game.box.inv).toBeGreaterThan(0);
  });

  it('ignores enemy shots while invincible and hurts otherwise', () => {
    const game = makeGame(3, { area: 'cave' });
    const L3 = game.l3!;
    const b = game.box;
    L3.shots.push({ x: b.x + 5, y: b.y + 5, vx: 0, life: 30, foe: true });
    b.inv = 100;
    step(game);
    expect(b.lives).toBe(3);
    expect(b.inv).toBeGreaterThan(0);
    expect(L3.shots).toHaveLength(1); // shot passes through during invincibility

    L3.shots.push({ x: b.x + 5, y: b.y + 5, vx: 0, life: 30, foe: true });
    b.inv = 0;
    step(game);
    expect(b.lives).toBe(2);
    expect(b.inv).toBeGreaterThan(0);
  });

  it('descends the ladder to the world after 10 special slimes', () => {
    const game = makeGame(3, { area: 'cave' });
    const L3 = game.l3!;
    L3.ladder = { x: 610, y: GROUND, w: 28, h: 250 };
    L3.specialsKilled = 10;

    // Too early with 9 kills does nothing.
    L3.specialsKilled = 9;
    boxOnGround(game, 624);
    keyDown(game, 'ArrowDown');
    step(game);
    expect(L3.area).toBe('cave');
    L3.specialsKilled = 10;
    step(game);
    keyUp(game, 'ArrowDown');

    expect(L3.area).toBe('world');
    expect(L3.worldPhase).toBe('castle');
    expect(L3.slimes).toHaveLength(3);
    expect(L3.slimes.every((e) => e.kind === 'runner')).toBe(true);
    expect(game.box.x).toBe(60);
    expect(game.box.y).toBe(GROUND - game.box.h);
    expect(L3.hunger).toBe(0);
    expect(L3.appleGot).toBe(0);
    expect(L3.portal).toBeNull();
    expect(L3.merchant).toBeNull();
    expect(L3.specials).toHaveLength(0);
    expect(L3.jjShots).toHaveLength(0);
    expect(game.toastLog.at(-1)).toContain('grüne Welt');
  });
});

describe('Level 3 world area', () => {
  it('starts with three charging runners in the castle phase', () => {
    const game = makeGame(3, { area: 'world' });
    const L3 = game.l3!;
    expect(L3.area).toBe('world');
    expect(L3.worldPhase).toBe('castle');
    expect(L3.slimes).toHaveLength(3);
    expect(L3.slimes.map((e) => e.x)).toEqual([700, 770, 840]);
    expect(L3.solids).toEqual([
      { x: 250, y: 390, w: 140, h: 14 },
      { x: 520, y: 330, w: 150, h: 14 },
    ]);

    const runner = L3.slimes[0];
    const x0 = runner.x;
    step(game);
    expect(runner.x).toBeLessThan(x0);
    expect(runner.vx).toBeLessThan(0);
    expect(L3.hunger).toBeCloseTo(0.22);
  });

  it('warns at full hunger and feeds Box an apple from the tree', () => {
    const game = makeGame(3, { area: 'world' });
    const L3 = game.l3!;
    L3.slimes = [];
    L3.hunger = 169.9;
    L3.appleTree.hp = 2;

    boxOnGround(game, 190);
    step(game);
    expect(L3.hungerWarned).toBe(true);
    expect(L3.hunger).toBeGreaterThanOrEqual(170);
    expect(game.toastLog.at(-1)).toContain('Hunger');

    const livesBefore = game.box.lives;
    clearPressed(game);
    tapKey(game, ' ');
    step(game);
    expect(L3.appleTree.hp).toBe(1);
    expect(L3.appleGot).toBe(0);
    expect(game.toastLog.some((s) => s.includes('Apfel sitzt noch fest'))).toBe(true);

    tapKey(game, ' ');
    step(game);
    expect(L3.appleTree.hp).toBe(0);
    expect(L3.appleGot).toBe(1);
    expect(L3.hunger).toBe(0);
    expect(game.box.lives).toBe(Math.min(5, livesBefore + 1));
    expect(L3.hearts).toBeGreaterThan(1);
    expect(game.toastLog.at(-1)).toContain('Apfelbaum');
  });

  it('unlocks the portal after defeating runners and waiting for the merchant', () => {
    const game = makeGame(3, { area: 'world' });
    const L3 = game.l3!;
    for (const e of L3.slimes) e.dead = true;
    step(game);
    expect(L3.worldPhase).toBe('merchant');
    expect(L3.merchant).toMatchObject({ x: 640, y: GROUND - 50, gone: false });
    expect(L3.merchantT).toBe(1);

    stepUntil(game, () => L3.coins >= 100, 160);
    expect(L3.coins).toBe(100);
    expect(L3.merchant?.gone).toBe(true);
    expect(L3.merchantT).toBe(150);
    expect(game.toastLog.at(-1)).toContain('100 Münzen');

    stepUntil(game, () => L3.portal !== null, 170);
    expect(L3.merchantT).toBe(300);
    expect(L3.merchant).toBeNull();
    expect(L3.worldPhase).toBe('portal');
    expect(L3.portal).toMatchObject({ x: 880, y: GROUND - 120, w: 60, h: 120 });
    expect(L3.portal!.on).toBeGreaterThan(0);

    stepUntil(game, () => L3.portal!.on >= 1, 40);
    placeBox(game, L3.portal!.x, GROUND - game.box.h);
    step(game);
    expect(game.mode).toBe('win3');
    expect(game.stateT).toBe(0);

    // R restarts Level 1 (after the 60-frame guard).
    step(game, 61);
    tapKey(game, 'r');
    step(game);
    expect(game.mode).toBe('playing');
    expect(game.level).toBe(1);
    expect(game.l1.stage).toBe('go');
  });
});

describe('Level 3 death and totem flow', () => {
  it('revives once with the totem, then dies and restarts Level 3', () => {
    const game = makeGame(3, { area: 'cave' });
    const L3 = game.l3!;
    L3.hasTotem = true;
    L3.totemUsed = false;
    game.box.lives = 1;
    game.box.inv = 0;
    hurtBox(game, 0);
    expect(game.box.lives).toBe(2);
    expect(L3.totemUsed).toBe(true);
    expect(game.mode).toBe('playing');
    expect(game.stateT).toBe(0);

    game.box.lives = 1;
    game.box.inv = 0;
    hurtBox(game, 0);
    expect(game.mode).toBe('dead');
    expect(game.stateT).toBe(0);

    // Dead screen accepts Space after 40 frames and restarts Level 3.
    step(game, 41);
    tapKey(game, ' ');
    step(game);
    expect(game.mode).toBe('playing');
    expect(game.level).toBe(3);
    expect(game.l3?.area).toBe('house');
    expect(game.l3?.phase).toBe('heart');
    expect(game.l3?.totemUsed).toBe(false);
  });
});
