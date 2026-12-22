import type { Game } from '../../../game/types.js';
import { updateHouseArea } from './house.js';
import { updateCaveArea } from './cave.js';
import { updateWorldArea } from './world.js';

/* ----- Phase flow: after every enemy is down the next story beat fires ----- */
export function updateL3Phase(game: Game): void {
  const L3 = game.l3!;
  if (L3.area === 'house') {
    updateHouseArea(game);
  } else if (L3.area === 'cave') {
    updateCaveArea(game);
  } else if (L3.area === 'world') {
    updateWorldArea(game);
  }
}
