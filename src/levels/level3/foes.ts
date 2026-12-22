import type { Game, L3Foe, L3FoeKind } from '../../game/types.js';
import { H, W } from '../../config.js';
import { burst } from '../../core/effects.js';
import { hurtBox } from '../../core/combat.js';
import { overlap } from '../../core/math.js';

/* Factory for Level-3 slime foes. kind: 'chaser' (floats up/down),
   'floater' (gentle sine bob), 'special' (shoots, 2 HP), 'runner' (charges). */
export function mkL3Foe(kind: L3FoeKind, x: number, y: number, dir = 1): L3Foe {
  const sizes: Record<string, [number, number]> = {
    chaser: [28, 26],
    floater: [24, 22],
    special: [30, 26],
    runner: [26, 22],
  };
  const s = sizes[kind] || [26, 24];
  return {
    kind,
    x,
    y,
    w: s[0],
    h: s[1],
    vx: 0,
    vy: 0,
    facing: dir || 1,
    speed: kind === 'runner' ? 1.7 : 1.1,
    hp: kind === 'special' ? 2 : 1,
    dead: false,
    kid: false,
    hurtT: 0,
    shootT: 0,
    baseY: y,
  };
}

export function l3HitFoe(game: Game, e: L3Foe): void {
  e.hp--;
  if (e.hp <= 0) {
    e.dead = true;
    burst(game, e.x + e.w / 2, e.y + e.h / 2, '#9ef01a', 14);
  } else {
    e.hurtT = 14;
    burst(game, e.x + e.w / 2, e.y + e.h / 2, '#ffffff', 5);
  }
}

/* All currently attackable Level-3 foes (for sword/shuriken hits). */
export function l3Targets(game: Game): L3Foe[] {
  const L3 = game.l3!;
  const arr: L3Foe[] = [];
  for (const e of L3.slimes) if (!e.dead && !e.kid) arr.push(e);
  for (const e of L3.specials) if (!e.dead) arr.push(e);
  if (L3.jj && !L3.jjFree && !L3.jj.dead) arr.push(L3.jj);
  if (L3.area === 'house' && L3.phase === 'punch' && L3.punch && !L3.punch.dead) arr.push(L3.punch);
  return arr;
}

/* One sword hit per swing (guarded by swingId); works during invincibility. */
export function l3SwordHit(game: Game, e: L3Foe): boolean {
  const b = game.box;
  if (!(b.attackT > 6 && b.hasSword)) return false;
  if (e.hitSwing === b.swingId) return false;
  const hx = b.facing > 0 ? b.x + b.w : b.x - 40;
  if (overlap(hx, b.y - 6, 40, b.h + 12, e.x, e.y, e.w, e.h)) {
    e.hitSwing = b.swingId;
    l3HitFoe(game, e);
    game.audio.sfx.pop();
    return true;
  }
  return false;
}

export function updateL3Shots(game: Game): void {
  const b = game.box;
  const L3 = game.l3!;
  for (let i = L3.shots.length - 1; i >= 0; i--) {
    const s = L3.shots[i];
    s.x += s.vx;
    s.y += s.vy || 0;
    s.life = (s.life ?? 0) - 1;
    s.rot = (s.rot || 0) + 0.35;
    if ((s.life ?? 0) <= 0 || s.x < -20 || s.x > W + 20 || s.y < -20 || s.y > H + 20) {
      L3.shots.splice(i, 1);
      continue;
    }
    if (s.foe) {
      /* enemy shot hits the box (hurtBox guards inv itself) */
      if (b.inv <= 0 && s.x > b.x && s.x < b.x + b.w && s.y > b.y && s.y < b.y + b.h) {
        L3.shots.splice(i, 1);
        hurtBox(game, s.x);
      }
      continue;
    }
    /* player shuriken hits slimes / specials / Jang-Box / punching slime */
    let hit = false;
    for (const e of l3Targets(game)) {
      if (s.x > e.x - 4 && s.x < e.x + e.w + 4 && s.y > e.y - 4 && s.y < e.y + e.h + 4) {
        l3HitFoe(game, e);
        game.audio.sfx.pop();
        hit = true;
        break;
      }
    }
    if (hit) {
      L3.shots.splice(i, 1);
    }
  }
}

/* Jing-Jang's friendly help shots: harmless to Box, hurt special slimes. */
export function updateL3Shots2(game: Game): void {
  const L3 = game.l3!;
  for (let i = L3.jjShots.length - 1; i >= 0; i--) {
    const s = L3.jjShots[i];
    s.x += s.vx;
    s.y += s.vy || 0;
    if ((s.hitT ?? 0) > 0) s.hitT = (s.hitT ?? 0) - 1;
    let gone = s.x < -20 || s.x > W + 20 || s.y < -20 || s.y > H + 20;
    if (!gone) {
      for (const e of L3.specials) {
        if (e.dead) continue;
        if (s.x > e.x - 4 && s.x < e.x + e.w + 4 && s.y > e.y - 4 && s.y < e.y + e.h + 4) {
          l3HitFoe(game, e);
          game.audio.sfx.pop();
          burst(game, s.x, s.y, '#ffd3ea', 6);
          gone = true;
          break;
        }
      }
    }
    if (gone) L3.jjShots.splice(i, 1);
  }
}

export function updateEnemies(game: Game): void {
  const b = game.box;
  const L3 = game.l3!;
  const sfx = game.audio.sfx;
  const all = L3.slimes.concat(L3.specials);
  if (L3.jj && !L3.jjFree && !L3.jj.dead) all.push(L3.jj);
  for (const e of all) {
    if (e.dead || e.kid) continue;
    if (e.hurtT > 0) e.hurtT--;
    if (e.kind === 'chaser' || e.kind === 'runner') {
      /* Angry slime balls: they charge at the box but never shoot */
      e.vx = e.facing = (b.x > e.x ? 1 : -1) * e.speed;
    }
    e.x += e.vx;
    if (e.x < 10 || e.x + e.w > W - 10) e.vx *= -1;
    if (e.kind === 'floater') {
      e.baseY = e.baseY || e.y;
      e.t = (e.t || 0) + 1;
      e.y = e.baseY + Math.sin(e.t * 0.05) * 8;
    }
    if (e.kind === 'jj') {
      /* Jing-Jang-Box: floats up and down in his prison of light */
      e.baseY = e.baseY || e.y;
      e.t = (e.t || 0) + 1;
      e.y = e.baseY + Math.sin(e.t * 0.03) * 12;
    }
    if (e.kind === 'chaser') {
      e.t = (e.t || 0) + 1;
      e.y = e.baseY + Math.sin(e.t * 0.03) * 8;
      e.x += Math.random() < 0.01 ? Math.random() * 4 - 2 : 0;
    }
    if (e.kind === 'special') {
      e.shootT = (e.shootT || 0) + 1;
      if (e.shootT >= 120) {
        e.shootT = 0;
        const dx = b.x + b.w / 2 - (e.x + e.w / 2);
        const dy = b.y + b.h / 2 - (e.y + e.h / 2);
        const d = Math.hypot(dx, dy) || 1;
        L3.shots.push({
          x: e.x + e.w / 2,
          y: e.y + e.h / 2,
          vx: (dx / d) * 3.2,
          vy: (dy / d) * 3.2,
          life: 160,
          foe: true,
        });
        game.audio.tone(340, 0.08, 'square', 0.06, 200);
      }
    }
    /* Stomp / contact with the box (one stomp per jump and foe) */
    if (overlap(b.x, b.y, b.w, b.h, e.x, e.y, e.w, e.h)) {
      if (b.vy > 1 && b.y + b.h - e.y < 18 && b.stompedFoe !== e) {
        /* Stomp works during invincibility too */
        b.stompedFoe = e;
        b.vy = -8;
        sfx.stomp();
        game.shake = 4;
        l3HitFoe(game, e);
      } else if (e.kind !== 'jj' && b.inv <= 0 && b.stompedFoe !== e) {
        hurtBox(game, e.x + e.w / 2);
      }
    }
    /* Sword hit */
    if (!e.dead) l3SwordHit(game, e);
  }
  /* special slimes killed counter for the Jang-Box help phase */
  for (const e of L3.specials) {
    if (e.dead && !e.counted) {
      e.counted = true;
      L3.specialsKilled++;
    }
  }
}
