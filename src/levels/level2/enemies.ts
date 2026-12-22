import type { Game, L2Enemy } from '../../game/types.js';
import { GROUND, W } from '../../config.js';
import { burst, toast } from '../../core/effects.js';
import { hurtBox } from '../../core/combat.js';
import { overlap } from '../../core/math.js';

export function countKid(game: Game): number {
  return game.l2.enemies.filter((e) => e.kid).length;
}

export function spawnTree(game: Game): void {
  game.l2.tree = {
    x: 430,
    hp: 3,
    hitT: 0,
    falling: 0,
    fall: 0,
    slimes: [
      { ox: -34, oy: -96 },
      { ox: 0, oy: -120 },
      { ox: 34, oy: -96 },
    ],
  };
}

export function spawnFight(game: Game): void {
  for (let i = 0; i < 4; i++) {
    game.l2.enemies.push({
      x: 640 + i * 70,
      y: GROUND - 24,
      w: 26,
      h: 24,
      vx: 0,
      vy: 0,
      hp: 1,
      shootT: 60 + i * 30,
      kid: false,
      fight: 1,
      dead: false,
      hopT: 20 + i * 10,
    });
  }
}

function hurtless(game: Game, e: L2Enemy): void {
  burst(game, e.x + e.w / 2, e.y + e.h / 2, '#ffffff', 5);
}

export function updateL2Enemies(game: Game): void {
  const b = game.box;
  const L2 = game.l2;
  const sfx = game.audio.sfx;
  let kid = 0;

  for (const e of L2.enemies) {
    if (e.dead) continue;
    if (e.kid) {
      kid++;
      continue;
    }
    /* Movement */
    if (e.fight) {
      if (e.onG) {
        e.hopT = (e.hopT ?? 0) - 1;
        if ((e.hopT ?? 0) <= 0) {
          e.vy = -7;
          e.vx = Math.sign(b.x - e.x) * (1.2 + Math.random());
          e.hopT = 40 + Math.random() * 40;
        }
      }
      e.vy += 0.55;
      e.x += e.vx;
      e.y += e.vy;
      e.onG = false;
      if (e.y + e.h >= GROUND) {
        e.y = GROUND - e.h;
        e.vy = 0;
        e.onG = true;
      }
      if (e.x < 10) e.x = 10;
      if (e.x > W - 40) e.x = W - 40;
    } else {
      e.x += e.vx;
      const p = e.plat != null ? L2.plats[e.plat] : null;
      if (p) {
        if (e.x < p.x) e.vx = Math.abs(e.vx);
        if (e.x + e.w > p.x + p.w) e.vx = -Math.abs(e.vx);
      } else {
        if (e.x < 20) e.vx = Math.abs(e.vx);
        if (e.x > W - 60) e.vx = -Math.abs(e.vx);
      }
    }
    /* Shooting */
    e.shootT--;
    if (e.shootT <= 0 && (L2.phase === 'jump' || L2.phase === 'fight')) {
      e.shootT = 100 + Math.random() * 80;
      const dx = b.x + b.w / 2 - (e.x + e.w / 2);
      const dy = b.y + b.h / 2 - (e.y + e.h / 2);
      const d = Math.hypot(dx, dy) || 1;
      if (d < 460 && Math.abs(dy) < 90) {
        L2.shots.push({
          x: e.x + e.w / 2,
          y: e.y + 6,
          vx: (dx / d) * 3.6,
          vy: (dy / d) * 3.6 - 1,
          r: 6,
        });
        game.audio.tone(340, 0.08, 'square', 0.06, 200);
      }
    }
    /* Collision with Box */
    if (overlap(b.x, b.y, b.w, b.h, e.x, e.y, e.w, e.h)) {
      if (b.vy > 1 && b.y + b.h - e.y < 16) {
        /* Stomp! – also works during invincibility blink */
        b.vy = -8;
        sfx.stomp();
        game.shake = 4;
        if (L2.phase === 'jump') {
          e.kid = true;
          burst(game, e.x + e.w / 2, e.y, '#7ed957', 10);
          toast(game, `Geschleppt! Noch ${countKid(game)} von ${L2.enemies.length} Schleimen!`, 3.2);
        } else {
          e.dead = true;
          burst(game, e.x + e.w / 2, e.y + e.h / 2, '#7ed957', 14);
          game.audio.tone(200, 0.12, 'sawtooth', 0.1, 60);
        }
      } else if (b.inv <= 0) {
        hurtBox(game, e.x + e.w / 2);
      }
    }
    /* Sword hit */
    if (b.attackT > 6 && b.hasSword && !e.kid) {
      const hx = b.facing > 0 ? b.x + b.w : b.x - 40;
      if (overlap(hx, b.y - 6, 40, b.h + 12, e.x, e.y, e.w, e.h)) {
        e.hp--;
        if (e.hp <= 0) {
          e.dead = true;
          burst(game, e.x + e.w / 2, e.y + e.h / 2, '#9dff6a', 16);
          game.audio.tone(240, 0.14, 'sawtooth', 0.12, 70);
        } else {
          e.vx = b.facing * 3;
          hurtless(game, e);
        }
      }
    }
  }

  /* All kidnapped? */
  if (L2.phase === 'jump' && kid >= L2.enemies.length && !L2.enemies.some((e) => e.dead)) {
    L2.phase = 'ladder';
    L2.ladder = { x: 80, y: 180, w: 44 };
    L2.swordPlat = { x: 30, y: 180, w: 170, h: 14 };
    L2.plats.push(L2.swordPlat);
    L2.sword = { x: 150, y: 158 };
    sfx.portal();
    toast(game, 'Alle Schleime sind gefangen! Eine Leiter erscheint – klettere hoch!', 3.2);
  }
  if (L2.phase === 'ladder' && b.onGround && b.y + b.h <= 184 && b.x > 20 && b.x < 210) {
    L2.phase = 'sword';
    toast(game, 'Da liegt ein Schwert! Nimm es mit Leertaste!', 3.2);
  }
  /* Fight over? */
  if (L2.phase === 'fight' && !L2.enemies.some((e) => !e.dead && !e.kid)) {
    L2.phase = 'portal';
    L2.portal = { x: 880, y: GROUND - 70, w: 48, h: 70, on: 0 };
    sfx.portal();
    toast(game, 'Alle Schleime besiegt! Das Portal öffnet sich!', 3.2);
  }
  if (L2.phase === 'portal' && L2.portal) {
    L2.portal.on = Math.min(1, L2.portal.on + 0.04);
    if (
      L2.portal.on >= 1 &&
      overlap(b.x, b.y, b.w, b.h, L2.portal.x, L2.portal.y, L2.portal.w, L2.portal.h)
    ) {
      game.mode = 'portal2';
      game.stateT = 0;
      sfx.portal();
      burst(game, b.x + 13, b.y + 15, '#ffe066', 30);
    }
  }
}

export function updateL2Shots(game: Game): void {
  const b = game.box;
  const L2 = game.l2;
  for (let i = L2.shots.length - 1; i >= 0; i--) {
    const s = L2.shots[i];
    s.x += s.vx;
    s.y += s.vy;
    s.vy += 0.06;
    let dead = s.x < -20 || s.x > W + 20 || s.y > GROUND + 10;
    if (!dead && b.inv <= 0 && overlap(b.x, b.y, b.w, b.h, s.x - s.r, s.y - s.r, s.r * 2, s.r * 2)) {
      hurtBox(game, s.x);
      dead = true;
    }
    if (dead) {
      burst(game, s.x, s.y, '#7ed957', 6);
      L2.shots.splice(i, 1);
    }
  }
}

export function updateCarried(game: Game): void {
  const L2 = game.l2;
  const box = game.box;
  let i = 0;
  for (const e of L2.enemies) {
    if (!e.kid) continue;
    e.x = box.x + box.w / 2 - 13 + (i - 1) * 22;
    e.y = box.y - 20 - Math.abs(Math.sin(L2.t * 0.15 + i)) * 4;
    i++;
  }
}
