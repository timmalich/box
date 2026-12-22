import type { AudioSystem, Game, Input, LevelNumber, StartLevelOptions } from './game/types.js';
import { GROUND } from './config.js';
import { newBox } from './core/box.js';
import { createLevel1State, resetLevel1 } from './levels/level1/state.js';
import { createLevel2State, resetLevel2 } from './levels/level2/state.js';
import { l3SetArea, resetLevel3, setupCave } from './levels/level3/state.js';

export function createGame(input: Input, audio: AudioSystem): Game {
  const game: Game = {
    mode: 'intro',
    level: 1,
    stateT: 0,
    shake: 0,
    gT: 0,
    box: newBox(80, GROUND - 30),
    parts: [],
    toastData: null,
    toastLog: [],
    l1: createLevel1State(),
    l2: createLevel2State(),
    l3: null,
    input,
    audio,
  };
  resetLevel1(game); // fills Level 1 & Box for the intro screen
  return game;
}

export function startGame(game: Game): void {
  game.level = 1;
  resetLevel1(game);
  game.mode = 'playing';
}

function isLevelNumber(n: number): n is LevelNumber {
  return n === 1 || n === 2 || n === 3;
}

/** Reset the given level and enter it directly (used by debug jumps and tests). */
export function startLevel(game: Game, level: number, opts: StartLevelOptions = {}): void {
  if (!isLevelNumber(level)) return;
  if (level === 1) {
    resetLevel1(game);
  } else if (level === 2) {
    resetLevel2(game);
  } else {
    resetLevel3(game);
    const area = opts.area;
    if (area === 'cave') {
      setupCave(game);
    } else if (area === 'world') {
      l3SetArea(game, 'world');
    } else if (area === 'house') {
      l3SetArea(game, 'house');
    }
  }
  game.mode = 'playing';
  game.stateT = 0;
  game.shake = 0;
}

export function jumpToLevel(
  game: Game,
  level: number,
  opts: StartLevelOptions = {},
): void {
  startLevel(game, level, opts);
}
