/* Shared data structures for the game state, input, audio, levels and renderer. */

export type Screen = 'intro' | 'playing' | 'portal1' | 'portal2' | 'dead' | 'win3';
export type LevelNumber = 1 | 2 | 3;
export type L3Area = 'house' | 'cave' | 'world';

export interface Point {
  x: number;
  y: number;
}

export interface Rect extends Point {
  w: number;
  h: number;
}

export interface Ladder extends Point {
  w: number;
  h?: number;
}

export interface FoeLike extends Rect {
  dead?: boolean;
  kid?: boolean;
}

export interface Input {
  keys: Record<string, boolean>;
  pressed: Record<string, boolean>;
  press(key: string): boolean;
}

export interface Sfx {
  jump(): void;
  stomp(): void;
  hurt(): void;
  pop(): void;
  chest(): void;
  transform(): void;
  sword(): void;
  tree(): void;
  portal(): void;
  win(): void;
  lose(): void;
}

export interface AudioSystem {
  init(): void;
  tone(f: number, dur: number, type?: OscillatorType, vol?: number, slide?: number): void;
  sfx: Sfx;
}

export interface Box extends Rect {
  vx: number;
  vy: number;
  facing: number;
  onGround: boolean;
  scale: number;
  fat: boolean;
  ninja: boolean;
  hasSword: boolean;
  lives: number;
  inv: number;
  attackT: number;
  walkT: number;
  hurtT: number;
  swingId: number;
  stompedFoe: FoeLike | null;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  t: number;
  life: number;
  c: string;
  r: number;
}

export interface ToastData {
  s: string;
  t: number;
  dur: number;
}

export interface Portal extends Rect {
  on: number;
}

/* ---------------- Level 1 ---------------- */

export interface L1Ball {
  x: number;
  y: number;
  r: number;
  vy: number;
  squash: number;
  gone: boolean;
}

export interface L1Chest {
  x: number;
  y: number;
  opened: number;
  risen: boolean;
}

export interface L1Mask {
  x: number;
  y: number;
  fly: number;
}

export type L1Stage = 'go' | 'squash' | 'chest' | 'mask' | 'transform' | 'fat';

export interface Level1State {
  plat: Rect;
  ladder: Ladder;
  ball: L1Ball;
  chest: L1Chest;
  mask: L1Mask;
  portal: Portal;
  stage: L1Stage;
  t: number;
  t2: number;
}

/* ---------------- Level 2 ---------------- */

export interface L2Enemy extends FoeLike {
  vx: number;
  vy: number;
  hp: number;
  shootT: number;
  kid: boolean;
  dead: boolean;
  plat?: number | null;
  fight?: number;
  onG?: boolean;
  hopT?: number;
}

export interface L2Shot {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
}

export interface L2Tree {
  x: number;
  hp: number;
  hitT: number;
  falling: number;
  fall: number;
  landed?: boolean;
  slimes: Array<{ ox: number; oy: number }>;
}

export interface L2Chest {
  x: number;
  y: number;
  opened: number;
  t: number;
}

export type L2Phase =
  | 'jump'
  | 'ladder'
  | 'sword'
  | 'tree'
  | 'chest'
  | 'ninja'
  | 'fight'
  | 'portal'
  | 'done';

export interface Level2State {
  phase: L2Phase;
  t: number;
  plats: Rect[];
  enemies: L2Enemy[];
  shots: L2Shot[];
  tree: L2Tree | null;
  chest: L2Chest | null;
  sword: Point | null;
  portal: Portal | null;
  kids: number;
  needKids: number;
  treeHp: number;
  fightWave: number;
  portalOn: number;
  ladder: Ladder | null;
  swordPlat: Rect | null;
  t2?: number;
}

/* ---------------- Level 3 ---------------- */

export type L3FoeKind = 'chaser' | 'floater' | 'special' | 'runner' | 'jj' | 'punch';

export interface L3Foe extends FoeLike {
  kind: L3FoeKind;
  vx: number;
  vy: number;
  facing: number;
  speed: number;
  hp: number;
  dead: boolean;
  kid: boolean;
  hurtT: number;
  shootT: number;
  baseY: number;
  hitSwing?: number;
  t?: number;
  counted?: boolean;
}

export interface L3AppleTree {
  x: number;
  y: number;
  hitT: number;
  shakeT: number;
  hp: number;
  slimes: Array<{ ox: number; oy: number }>;
}

export interface L3Captive extends Point {
  freed?: boolean;
}

export interface L3CaveChest {
  x: number;
  y: number;
  kind: 'shuriken' | 'totem';
  opened: boolean;
  t: number;
}

export interface L3Merchant extends Point {
  gone: boolean;
}

export interface L3Shot {
  x: number;
  y: number;
  vx: number;
  vy?: number;
  life?: number;
  rot?: number;
  foe?: boolean;
  help?: boolean;
  hitT?: number;
}

export type L3HousePhase = 'heart' | 'punch' | 'house' | 'rescue';
export type L3WorldPhase = 0 | 'castle' | 'merchant' | 'portal';

export interface Level3State {
  t: number;
  area: L3Area;
  phase: L3HousePhase;
  hearts: number;
  coins: number;
  stars: number;
  hasTotem: boolean;
  totemUsed: boolean;
  hunger: number;
  appleGot: number;
  houseRest: number;
  rescuePhase: number;
  boxSaved: number;
  chest1: number;
  chest2: number;
  lightWall: number;
  jjHits: number;
  jjFree: boolean;
  enemies: L3Foe[];
  shots: L3Shot[];
  jjShots: L3Shot[];
  slimes: L3Foe[];
  appleTree: L3AppleTree;
  inHouse: number;
  pedestal: number;
  punch: L3Foe | null;
  house: Rect | null;
  captive: L3Captive | null;
  caveChests: L3CaveChest[];
  jj: L3Foe | null;
  specials: L3Foe[];
  specialsSpawned: number;
  specialsKilled: number;
  ladder: Ladder | null;
  merchant: L3Merchant | null;
  merchantT: number;
  worldPhase: L3WorldPhase;
  portal: Portal | null;
  solids: Rect[];
  animalT: number;
  hungerWarned: boolean;
  spaceHit: boolean;
}

/* ---------------- Whole game ---------------- */

export interface Game {
  mode: Screen;
  level: LevelNumber;
  stateT: number;
  shake: number;
  gT: number;
  box: Box;
  parts: Particle[];
  toastData: ToastData | null;
  toastLog: string[];
  l1: Level1State;
  l2: Level2State;
  l3: Level3State | null;
  input: Input;
  audio: AudioSystem;
}

export interface StartLevelOptions {
  area?: L3Area;
}
