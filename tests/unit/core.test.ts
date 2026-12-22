import { describe, expect, it } from 'vitest';
import { GROUND, W } from '../../src/config.js';
import { newBox } from '../../src/core/box.js';
import { createSilentAudio } from '../../src/core/audio.js';
import { hurtBox } from '../../src/core/combat.js';
import { burst, stepParts, toast } from '../../src/core/effects.js';
import { createInput } from '../../src/core/input.js';
import { clamp, overlap, overlapRects } from '../../src/core/math.js';
import { climb, moveBox, onLadder } from '../../src/core/physics.js';
import { parseDebugParams } from '../../src/debug.js';
import { jumpToLevel, startLevel } from '../../src/game.js';
import { makeGame } from './helpers.js';

describe('math helpers', () => {
  it('detects overlapping rectangles and rejects touching edges', () => {
    expect(overlap(0, 0, 10, 10, 5, 5, 10, 10)).toBe(true);
    expect(overlap(0, 0, 10, 10, 10, 0, 10, 10)).toBe(false);
    expect(overlap(0, 0, 10, 10, 0, 10, 10, 10)).toBe(false);
    expect(overlapRects({ x: 0, y: 0, w: 10, h: 10 }, { x: 9, y: 9, w: 2, h: 2 })).toBe(true);
  });

  it('clamps values into range', () => {
    expect(clamp(5, 0, 10)).toBe(5);
    expect(clamp(-1, 0, 10)).toBe(0);
    expect(clamp(11, 0, 10)).toBe(10);
  });
});

describe('newBox', () => {
  it('creates the default Box state', () => {
    const b = newBox(12, 34);
    expect(b).toMatchObject({
      x: 12,
      y: 34,
      vx: 0,
      vy: 0,
      w: 26,
      h: 30,
      facing: 1,
      scale: 1,
      fat: false,
      ninja: false,
      hasSword: false,
      lives: 3,
      inv: 0,
      attackT: 0,
      stompedFoe: null,
    });
  });
});

describe('physics', () => {
  it('moves Box, clamps horizontal bounds and lands on the ground', () => {
    const b = newBox(W + 50, GROUND - 100);
    b.vx = 4;
    moveBox(b, []);
    expect(b.x).toBe(W - b.w);

    b.x = -50;
    b.vx = -4;
    moveBox(b, []);
    expect(b.x).toBe(0);

    b.x = 100;
    b.y = GROUND - b.h - 0.1;
    b.vy = 0;
    moveBox(b, []);
    expect(b.y).toBe(GROUND - b.h);
    expect(b.vy).toBe(0);
    expect(b.onGround).toBe(true);
  });

  it('lands on one-way platforms only from above', () => {
    const plat = { x: 100, y: 300, w: 200, h: 14 };
    const b = newBox(150, 250);
    b.vy = 3;
    b.y = plat.y - b.h - 2; // prevBottom above platform
    moveBox(b, [plat]);
    expect(b.y).toBe(plat.y - b.h);
    expect(b.vy).toBe(0);
    expect(b.onGround).toBe(true);

    const below = newBox(150, plat.y + 40);
    below.vy = 1;
    moveBox(below, [plat]);
    expect(below.y + below.h).toBeGreaterThan(plat.y + plat.h);

    const rising = newBox(150, plat.y - below.h + 2);
    rising.vy = -5;
    moveBox(rising, [plat]);
    expect(rising.y + rising.h).toBeLessThan(plat.y);
  });

  it('detects ladders and climbs to the top or snaps to ground', () => {
    const ladder = { x: 100, y: 200, w: 40, h: 250 };
    const b = newBox(107, GROUND - b_h());
    expect(onLadder(b, ladder)).toBe(true);
    expect(onLadder(newBox(0, GROUND - 30), ladder)).toBe(false);
    expect(onLadder(newBox(107, 0), null)).toBe(false);

    b.y = ladder.y - b.h + 3;
    climb(b, ladder, -2.4);
    expect(b.y).toBe(ladder.y - b.h);
    expect(b.onGround).toBe(true);

    b.y = GROUND - b.h - 1;
    climb(b, ladder, 2.4);
    expect(b.y).toBe(GROUND - b.h);
    expect(b.onGround).toBe(true);
  });
});

function b_h(): number {
  return 30;
}

describe('effects and input/audio stubs', () => {
  it('logs toasts and caps the toast history', () => {
    const game = makeGame();
    game.toastLog.length = 0;
    toast(game, 'Hallo');
    expect(game.toastData?.s).toBe('Hallo');
    expect(game.toastLog).toEqual(['Hallo']);
    for (let i = 0; i < 205; i++) toast(game, `T${i}`);
    expect(game.toastLog.length).toBe(200);
    expect(game.toastLog[0]).toBe('T5');
  });

  it('spawns and steps particles until they expire', () => {
    const game = makeGame();
    game.parts.length = 0;
    burst(game, 100, 100, '#fff', 4);
    expect(game.parts.length).toBe(4);
    for (let i = 0; i < 120; i++) stepParts(game);
    expect(game.parts.length).toBe(0);
  });

  it('silent audio exposes all sfx and input.press consumes presses once', () => {
    const audio = createSilentAudio();
    expect(() => {
      audio.init();
      audio.tone(440, 0.1);
      for (const fn of Object.values(audio.sfx)) fn();
    }).not.toThrow();
    const input = createInput();
    input.pressed[' '] = true;
    expect(input.press(' ')).toBe(true);
    expect(input.press(' ')).toBe(false);
  });
});

describe('hurtBox', () => {
  it('ignores damage during invincibility', () => {
    const game = makeGame(2);
    game.box.inv = 10;
    const lives = game.box.lives;
    hurtBox(game, game.box.x + 100);
    expect(game.box.lives).toBe(lives);
    expect(game.box.inv).toBe(10);
  });

  it('damages, knocks back and toasts when lives remain', () => {
    const game = makeGame(2);
    const b = game.box;
    b.x = 200;
    hurtBox(game, b.x + 200);
    expect(b.lives).toBe(2);
    expect(b.inv).toBe(90);
    expect(b.vx).toBeLessThan(0);
    expect(b.vy).toBe(-6);
    expect(game.shake).toBe(8);
    expect(game.toastLog.at(-1)).toContain('Noch 2 Leben');
    expect(game.mode).toBe('playing');
  });

  it('kills Box when the last life is lost', () => {
    const game = makeGame(2);
    game.box.lives = 1;
    hurtBox(game, 0);
    expect(game.box.lives).toBe(0);
    expect(game.mode).toBe('dead');
    expect(game.stateT).toBe(0);
  });

  it('revives Box once with the Level 3 totem', () => {
    const game = makeGame(3, { area: 'cave' });
    game.l3!.hasTotem = true;
    game.l3!.totemUsed = false;
    game.box.lives = 1;
    game.box.inv = 0;
    hurtBox(game, 0);
    expect(game.box.lives).toBe(2);
    expect(game.box.inv).toBe(120);
    expect(game.l3!.totemUsed).toBe(true);
    expect(game.mode).toBe('playing');
    expect(game.toastLog.at(-1)).toContain('Wiederbeleben-Totem');

    game.box.lives = 1;
    game.box.inv = 0;
    hurtBox(game, 0);
    expect(game.mode).toBe('dead');
  });
});

describe('debug params and direct level jumps', () => {
  it('parses level and area query params', () => {
    expect(parseDebugParams('')).toEqual({});
    expect(parseDebugParams('?level=1')).toEqual({ level: 1 });
    expect(parseDebugParams('?level=2')).toEqual({ level: 2 });
    expect(parseDebugParams('?level=3&area=cave')).toEqual({ level: 3, area: 'cave' });
    expect(parseDebugParams('?level=3&area=world')).toEqual({ level: 3, area: 'world' });
    expect(parseDebugParams('?area=house')).toEqual({ level: 3, area: 'house' });
    expect(parseDebugParams('?level=9&area=moon')).toEqual({});
  });

  it('jumps directly to each level and Level 3 area', () => {
    const game = makeGame();
    jumpToLevel(game, 1);
    expect(game.mode).toBe('playing');
    expect(game.level).toBe(1);
    expect(game.l1.stage).toBe('go');

    jumpToLevel(game, 2);
    expect(game.level).toBe(2);
    expect(game.l2.phase).toBe('jump');
    expect(game.box.fat).toBe(true);
    expect(game.box.scale).toBe(1.1);

    startLevel(game, 3, { area: 'house' });
    expect(game.level).toBe(3);
    expect(game.l3?.area).toBe('house');
    expect(game.l3?.phase).toBe('heart');
    expect(game.box.ninja).toBe(true);
    expect(game.box.w).toBe(28);
    expect(game.box.h).toBe(46);

    jumpToLevel(game, 3, { area: 'cave' });
    expect(game.l3?.area).toBe('cave');
    expect(game.l3?.caveChests.map((c) => c.kind)).toEqual(['shuriken', 'totem']);
    expect(game.l3?.jj?.hp).toBe(10);
    expect(game.l3?.ladder).toBeNull();

    jumpToLevel(game, 3, { area: 'world' });
    expect(game.l3?.area).toBe('world');
    expect(game.l3?.worldPhase).toBe('castle');
    expect(game.l3?.slimes.map((e) => e.kind)).toEqual(['runner', 'runner', 'runner']);
    expect(game.box.x).toBe(60);
    expect(game.box.y).toBe(GROUND - game.box.h);
  });
});
