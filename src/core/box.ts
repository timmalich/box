import type { Box } from '../game/types.js';

export function newBox(x: number, y: number): Box {
  return {
    x,
    y,
    vx: 0,
    vy: 0,
    w: 26,
    h: 30,
    facing: 1,
    onGround: false,
    scale: 1,
    fat: false,
    ninja: false,
    hasSword: false,
    lives: 3,
    inv: 0,
    attackT: 0,
    walkT: 0,
    hurtT: 0,
    swingId: 0,
    stompedFoe: null,
  };
}
