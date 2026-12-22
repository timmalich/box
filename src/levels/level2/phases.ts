import type { Game } from '../../game/types.js';
import { GROUND } from '../../config.js';
import { burst, toast } from '../../core/effects.js';
import { spawnFight } from './enemies.js';

/* ---------------- Level 2: phase logic ---------------- */
export function updateL2Phase(game: Game): void {
  const L2 = game.l2;
  const box = game.box;
  const sfx = game.audio.sfx;

  /* Tree falls */
  if (L2.tree && L2.tree.falling) {
    L2.tree.fall = Math.min(1, L2.tree.fall + 0.02);
    if (L2.tree.fall >= 1 && !L2.tree.landed) {
      L2.tree.landed = true;
      burst(game, L2.tree.x + 14, GROUND - 30, '#8a5a2b', 24);
      burst(game, L2.tree.x + 14, GROUND - 120, '#7ed957', 16);
      game.shake = 7;
      L2.chest = { x: 430, y: GROUND - 36, opened: 0, t: 0 };
      L2.phase = 'chest';
      toast(game, 'Unter dem Baum liegt eine Ninja-Truhe!', 3.2);
    }
  }
  /* Ninja chest opens -> transformation */
  if (L2.phase === 'chest' && L2.chest && L2.chest.opened) {
    L2.chest.t++;
    if (L2.chest.t === 36) {
      box.ninja = true;
      box.scale = 1.0;
      sfx.transform();
      burst(game, box.x + box.w / 2, box.y + 10, '#9ad7ff', 26);
      L2.phase = 'ninja';
      L2.t2 = 0;
      toast(game, 'NINJA-BOX! Jetzt geht es in den Schleim-Kampf!', 3.2);
    }
  }
  /* short delay, then fight wave */
  if (L2.phase === 'ninja') {
    L2.t2 = (L2.t2 ?? 0) + 1;
    if (L2.t2 > 55) {
      spawnFight(game);
      L2.phase = 'fight';
      toast(game, 'Vier wütende Schleime! Schwinge dein Schwert oder stampf sie!', 3.2);
    }
  }
}
