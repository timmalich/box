import type { Game, L3Foe, Level3State } from '../../game/types.js';
import { GROUND } from '../../config.js';
import { newBox } from '../../core/box.js';
import { mkL3Foe } from './foes.js';

function createLevel3State(): Level3State {
  return {
    t: 0,
    area: 'house',
    phase: 'heart',
    hearts: 1,
    coins: 0,
    stars: 0,
    hasTotem: false,
    totemUsed: false,
    hunger: 0,
    appleGot: 0,
    houseRest: 0,
    rescuePhase: 0,
    boxSaved: 0,
    chest1: 0,
    chest2: 0,
    lightWall: 0,
    jjHits: 0,
    jjFree: false,
    enemies: [],
    shots: [],
    jjShots: [],
    slimes: [],
    appleTree: { x: 180, y: GROUND, hitT: 0, shakeT: 0, hp: 2, slimes: [] },
    inHouse: 0,
    pedestal: 0,
    punch: null,
    house: null,
    captive: null,
    caveChests: [],
    jj: null,
    specials: [],
    specialsSpawned: 0,
    specialsKilled: 0,
    ladder: null,
    merchant: null,
    merchantT: 0,
    worldPhase: 0,
    portal: null,
    solids: [],
    animalT: 0,
    hungerWarned: false,
    spaceHit: false,
  };
}

export function resetLevel3(game: Game): void {
  game.level = 3;
  game.box = newBox(60, GROUND - 46);
  Object.assign(game.box, {
    w: 28,
    h: 46,
    scale: 1.0,
    ninja: true,
    hasSword: true,
    facing: 1,
    lives: 3,
  });
  game.l3 = createLevel3State();
  /* Solids & ladder depend on the current area (set by l3SetArea) */
  l3SetArea(game, 'house');
}

/* Switch area within level 3: assigns solids & ladder per area. */
export function l3SetArea(game: Game, area: 'house' | 'cave' | 'world'): void {
  const L3 = game.l3!;
  L3.area = area;
  if (area === 'house') {
    L3.solids = [
      { x: 300, y: 392, w: 260, h: 14 }, // small porch platform
      { x: 640, y: 320, w: 220, h: 14 }, // hillside ledge
    ];
    L3.ladder = null;
  } else if (area === 'cave') {
    L3.solids = [
      { x: 150, y: 400, w: 150, h: 14 },
      { x: 420, y: 340, w: 150, h: 14 },
      { x: 680, y: 280, w: 160, h: 14 },
    ];
    L3.ladder = null;
  } else {
    /* world */
    L3.solids = [
      { x: 250, y: 390, w: 140, h: 14 },
      { x: 520, y: 330, w: 150, h: 14 },
    ];
    L3.ladder = null;
    /* Entering the green world: castle wave of three charging runners */
    L3.worldPhase = 'castle';
    L3.slimes = [
      mkL3Foe('runner', 700, GROUND - 22, 1),
      mkL3Foe('runner', 770, GROUND - 22, 1),
      mkL3Foe('runner', 840, GROUND - 22, 1),
    ];
    L3.specials = [];
    L3.shots = [];
    L3.jjShots = [];
    L3.merchant = null;
    L3.merchantT = 0;
    L3.portal = null;
    L3.hunger = 0;
    L3.appleGot = 0;
    L3.hungerWarned = false;
    game.box.x = 60;
    game.box.y = GROUND - game.box.h;
    game.box.vx = 0;
    game.box.vy = 0;
    game.box.onGround = true;
  }
}

/* Entering the cave creates both chests and the captured Jing-Jang-Box. */
export function setupCave(game: Game): void {
  const L3 = game.l3!;
  L3.totemUsed = false;
  l3SetArea(game, 'cave');
  L3.caveChests = [
    { x: 160, y: GROUND - 46, kind: 'shuriken', opened: false, t: 0 },
    { x: 580, y: GROUND - 46, kind: 'totem', opened: false, t: 0 },
  ];
  L3.slimes = [];
  const jj: L3Foe = {
    kind: 'jj',
    x: 700,
    y: GROUND - 50,
    w: 36,
    h: 36,
    vx: 0,
    vy: 0,
    facing: 1,
    speed: 0,
    hp: 10,
    dead: false,
    kid: false,
    hurtT: 0,
    shootT: 0,
    t: 0,
    baseY: GROUND - 50,
    hitSwing: -1,
  };
  L3.jj = jj;
}
