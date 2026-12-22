import type { Game } from '../game/types.js';
import { burst, toast } from './effects.js';

export function hurtBox(game: Game, fromX: number): void {
  const b = game.box;
  if (b.inv > 0) return;
  b.lives--;
  b.inv = 90;
  game.audio.sfx.hurt();
  game.shake = 8;
  b.vx = (b.x + b.w / 2 < fromX ? -1 : 1) * 5;
  b.vy = -6;
  burst(game, b.x + b.w / 2, b.y + b.h / 2, '#ff5b5b', 12);
  if (b.lives <= 0) {
    /* Level 3: Revival Totem brings Box back once */
    if (game.level === 3 && game.l3 && game.l3.hasTotem && !game.l3.totemUsed) {
      game.l3.totemUsed = true;
      b.lives = 2;
      b.inv = 120;
      game.audio.sfx.chest();
      burst(game, b.x + b.w / 2, b.y + b.h / 2, '#7cf7d4', 16);
      toast(game, 'Das Wiederbeleben-Totem rettet Box! ❤❤', 3.2);
      return;
    }
    game.mode = 'dead';
    game.stateT = 0;
    game.audio.sfx.lose();
  } else {
    toast(game, `Autsch! Noch ${b.lives} Leben!`, 3.2);
  }
}
