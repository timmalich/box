import type { Game } from '../../../game/types.js';
import { GROUND, W } from '../../../config.js';
import { burst, toast } from '../../../core/effects.js';
import { hurtBox } from '../../../core/combat.js';
import { overlap } from '../../../core/math.js';
import { l3HitFoe, l3SwordHit, mkL3Foe } from '../foes.js';
import { setupCave } from '../state.js';

export function updateHouseArea(game: Game): void {
  const L3 = game.l3!;
  const b = game.box;
  const cx = b.x + b.w / 2;
  const foot = b.y + b.h;
  const sfx = game.audio.sfx;

  if (L3.phase === 'heart') {
    const d = Math.hypot(cx - 150, foot - GROUND);
    if (d < 46) {
      L3.hearts = 4;
      b.lives = Math.min(b.lives + 1, 4);
      toast(game, 'Neues Leben! Du hast jetzt 4 Leben. ❤', 4);
      sfx.chest();
      burst(game, 150, GROUND - 40, '#ff5b6e', 20);
      L3.phase = 'punch';
      /* Angry melee slime: real size, walks toward Box and hits (no shots) */
      L3.punch = {
        kind: 'punch',
        x: 820,
        y: GROUND - 26,
        w: 30,
        h: 26,
        vx: 0,
        vy: 0,
        facing: -1,
        speed: 0,
        hp: 2,
        dead: false,
        kid: false,
        hurtT: 0,
        shootT: 0,
        baseY: GROUND - 26,
        t: 0,
        hitSwing: -1,
      };
    }
  } else if (L3.phase === 'punch') {
    const p = L3.punch;
    if (!p || p.hp <= 0) {
      if (p) {
        if (!p.dead) {
          p.dead = true;
          burst(game, p.x + p.w / 2, p.y + p.h / 2, '#8ef07a', 18);
          sfx.stomp();
        }
        L3.phase = 'house';
        L3.house = { x: 600, y: GROUND - 130, w: 150, h: 130 };
        toast(game, 'Puh, der wütende Schleim ist geschlagen. Jetzt gibt es ein Haus.', 4);
      } else {
        L3.phase = 'house';
        L3.house = { x: 600, y: GROUND - 130, w: 150, h: 130 };
      }
    } else {
      p.t = (p.t || 0) + 1;
      if (p.hurtT > 0) p.hurtT--;
      p.y = GROUND - p.h;
      const dx = cx - (p.x + p.w / 2);
      p.facing = dx > 0 ? 1 : -1;
      if (Math.abs(dx) > 40) p.x += Math.sign(dx) * 1.3;
      if (p.x < 20) p.x = 20;
      if (p.x + p.w > W - 20) p.x = W - 20 - p.w;
      /* Stomp / contact (one stomp per jump and foe) */
      if (overlap(b.x, b.y, b.w, b.h, p.x, p.y, p.w, p.h)) {
        if (b.vy > 1 && b.y + b.h - p.y < 18 && b.stompedFoe !== p) {
          b.stompedFoe = p;
          b.vy = -8;
          sfx.stomp();
          game.shake = 4;
          l3HitFoe(game, p);
        } else if (b.inv <= 0 && b.stompedFoe !== p) {
          hurtBox(game, p.x + p.w / 2);
        }
      }
      if (!p.dead) l3SwordHit(game, p);
    }
  } else if (L3.phase === 'house') {
    const d = Math.hypot(cx - (L3.house!.x + 75), foot - GROUND);
    if (d < 70) {
      if (L3.houseRest === 0) toast(game, 'Du bist müde … schlaf ein bisschen im Haus.', 3);
      L3.inHouse++;
      L3.houseRest++;
    } else if (L3.houseRest > 0) {
      L3.houseRest--;
    }
    if (L3.houseRest >= 170) {
      sfx.chest();
      toast(game, 'Zzz … du hast geschlafen. Und ein Schrei kommt von draußen: „HILFE!“', 4);
      L3.phase = 'rescue';
      L3.rescuePhase = 0;
      L3.captive = { x: 770, y: GROUND - 46 };
      L3.slimes = [
        mkL3Foe('chaser', 760, GROUND - 60, 0),
        mkL3Foe('floater', 900, GROUND - 40, 0),
        mkL3Foe('floater', 860, GROUND - 60, 0),
      ];
    }
  } else if (L3.phase === 'rescue') {
    const capt = L3.captive;
    if (capt && !capt.freed) {
      if (L3.rescuePhase === 0 && !L3.slimes.some((e) => !e.dead)) {
        capt.freed = true;
        L3.boxSaved++;
        sfx.chest();
        burst(game, capt.x, capt.y, '#ffe066', 22);
        toast(game, 'Geschafft! Du hast den anderen Box befreit. ❤ Herz für dein Leben!', 4);
        L3.rescuePhase = 2;
      }
    } else if (L3.rescuePhase === 2) {
      const d = Math.hypot(cx - 100, foot - (GROUND - 34));
      if (d < 50) {
        L3.hearts = 5;
        b.lives = Math.min(b.lives + 1, 5);
        sfx.chest();
        burst(game, 100, GROUND - 40, '#ff5b6e', 20);
        toast(game, 'Noch ein Herz! Jetzt hast du 5 Leben. Der Weg in die Höhle ist frei.', 4);
        L3.rescuePhase = 3;
      }
    } else if (L3.rescuePhase === 3) {
      const d = Math.hypot(cx - 880, foot - (GROUND - 30));
      if (d < 60) {
        sfx.chest();
        toast(game, 'Neugierig: Du geht in die große, gruselige Höhle …', 4);
        setupCave(game);
        toast(game, 'Gruselige Geräusche … kuck mal in die Truhen!', 4);
      }
    }
  }
}
