import type { Game } from '../../../game/types.js';
import { GROUND } from '../../../config.js';
import { burst, toast } from '../../../core/effects.js';
import { l3SetArea } from '../state.js';
import { mkL3Foe } from '../foes.js';

export function updateCaveArea(game: Game): void {
  const L3 = game.l3!;
  const b = game.box;
  const cx = b.x + b.w / 2;
  const foot = b.y + b.h;
  const sfx = game.audio.sfx;

  for (const ch of L3.caveChests) {
    if (ch.opened) continue;
    if (Math.abs(cx - (ch.x + 20)) < 44 && Math.abs(foot - (ch.y + 28)) < 56) {
      ch.opened = true;
      ch.t = 1;
      sfx.chest();
      burst(game, ch.x + 20, ch.y + 10, '#ffe066', 18);
      if (ch.kind === 'shuriken') {
        L3.stars += 30;
        toast(game, '30 Ninja-Wurfsterne! Mit X wirft sie weit. ⭐', 4);
      } else if (ch.kind === 'totem') {
        L3.hasTotem = true;
        toast(game, 'Ein Wiederbeleben-Totem! Wenn du fällst, rettet es dich. 🗿', 4);
      }
    }
  }
  /* Stairs appear once both chests are opened */
  if (L3.caveChests.length === 2 && L3.caveChests.every((c) => c.opened) && !L3.ladder) {
    L3.ladder = { x: 610, y: GROUND, w: 28, h: 250 };
    toast(game, 'Treppen tauchen auf und führen nach unten …', 4);
  }
  /* Going forward blocks the exit with a light wall */
  if (L3.ladder && !L3.lightWall && cx > 830) {
    L3.lightWall = 1;
    sfx.portal();
    game.shake = 6;
    toast(game, 'Der Ausgang ist durch einen Lichtwall versperrt! Es geht nur nach unten …', 4);
  }
  /* Jang-Box: 10 hits */
  const jj = L3.jj;
  if (jj && !L3.jjFree && jj.hp <= 0) {
    L3.jjFree = true;
    sfx.win();
    burst(game, jj.x + jj.w / 2, jj.y + jj.h / 2, '#cfe8ff', 26);
    /* Klotzi is free: he stays as a friendly helper on the ground */
    jj.dead = true;
    jj.x = 720;
    jj.y = GROUND - 24;
    jj.w = 24;
    jj.h = 24;
    jj.baseY = jj.y;
    toast(game, 'Jing-Jang: „Ich helfe dir, 10 besondere Schleime zu besiegen – 2 Treffer pro Schleim!“', 5);
  }
  if (jj && L3.jjFree) {
    jj.shootT = (jj.shootT || 0) + 1;
    if (jj.shootT >= 70) {
      jj.shootT = 0;
      const dx = b.x + b.w / 2 - jj.x;
      const dy = b.y + b.h / 2 - (jj.y - 40);
      const len = Math.hypot(dx, dy) || 1;
      L3.jjShots.push({
        x: jj.x,
        y: jj.y - 40,
        vx: (dx / len) * 5.5,
        vy: (dy / len) * 5.5,
        help: true,
        hitT: 0,
      });
      game.audio.tone(340, 0.08, 'square', 0.06, 200);
    }
  }
  /* Special slimes: appear when Jang-Box is free */
  if (L3.jjFree && L3.specialsSpawned < 10) {
    const every = 110;
    if (L3.t % every === 0) {
      const side = Math.random() < 0.5 ? -1 : 1;
      L3.specials.push(mkL3Foe('special', side < 0 ? 20 : 800, GROUND - 30, side));
      L3.specialsSpawned++;
    }
  }
  if (L3.specialsKilled >= 10 && L3.ladder) {
    const d = Math.hypot(cx - (L3.ladder.x + 14), foot - L3.ladder.y);
    if (d < 60 && game.input.keys['ArrowDown']) {
      l3SetArea(game, 'world');
      toast(game, 'Ab nach unten … in die grüne Welt!', 4);
    }
  }
}
