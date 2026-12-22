import type { Game, L3Area, LevelNumber, StartLevelOptions } from './game/types.js';
import { jumpToLevel, startLevel } from './game.js';
import { tickGame } from './loop.js';

export interface DebugParams {
  level?: LevelNumber;
  area?: L3Area;
}

export interface BoxDebugApi {
  game: Game;
  jumpToLevel(level: number, opts?: StartLevelOptions): void;
  startLevel(level: number, opts?: StartLevelOptions): void;
  advance(frames?: number): void;
}

declare global {
  interface Window {
    __box?: BoxDebugApi;
  }
}

/** Parse ?level=1|2|3 and optional &area=house|cave|world (Level 3). */
export function parseDebugParams(search: string): DebugParams {
  const params = new URLSearchParams(search);
  const result: DebugParams = {};
  const rawLevel = params.get('level');
  if (rawLevel === '1' || rawLevel === '2' || rawLevel === '3') {
    result.level = Number(rawLevel) as LevelNumber;
  }
  const rawArea = params.get('area');
  if (rawArea === 'house' || rawArea === 'cave' || rawArea === 'world') {
    result.area = rawArea;
    if (result.level === undefined) result.level = 3;
  }
  return result;
}

export function installDebugApi(game: Game): BoxDebugApi {
  const api: BoxDebugApi = {
    game,
    jumpToLevel(level: number, opts?: StartLevelOptions) {
      jumpToLevel(game, level, opts);
    },
    startLevel(level: number, opts?: StartLevelOptions) {
      startLevel(game, level, opts);
    },
    advance(frames = 1) {
      for (let i = 0; i < frames; i++) tickGame(game);
    },
  };
  window.__box = api;
  return api;
}
