import type { Game } from '../../game/types.js';
import { GROUND, H } from '../../config.js';
import { circle, rrect, txt } from '../../render/primitives.js';
import { drawChest } from '../../render/objects.js';
import { drawSlime } from '../../render/slime.js';

export function drawCaveExtras(ctx: CanvasRenderingContext2D, game: Game): void {
  const L3 = game.l3!;
  const box = game.box;
  /* Chest pedestals */
  ctx.fillStyle = '#4a3c66';
  rrect(ctx, 120, GROUND - 14, 90, 14, 5);
  ctx.fill();
  rrect(ctx, 545, GROUND - 14, 90, 14, 5);
  ctx.fill();
  for (const ch of L3.caveChests) {
    drawChest(ctx, ch, ch.opened, L3.t);
    if (!ch.opened) {
      txt(ctx, '!', ch.x + 30, ch.y - 8, 18, '#ffe066', 'center');
    }
  }
  /* Stairwell / ladder down (appears when both chests are open) */
  if (L3.ladder) {
    const lx = L3.ladder.x;
    ctx.fillStyle = '#120f1c';
    ctx.fillRect(lx - 6, GROUND, L3.ladder.w + 12, H - GROUND);
    ctx.strokeStyle = '#a86d2e';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(lx + 5, GROUND);
    ctx.lineTo(lx + 5, H);
    ctx.moveTo(lx + L3.ladder.w - 5, GROUND);
    ctx.lineTo(lx + L3.ladder.w - 5, H);
    ctx.stroke();
    ctx.strokeStyle = '#c98a3f';
    ctx.lineWidth = 3;
    for (let yy = GROUND + 8; yy < H; yy += 12) {
      ctx.beginPath();
      ctx.moveTo(lx + 5, yy);
      ctx.lineTo(lx + L3.ladder.w - 5, yy);
      ctx.stroke();
    }
    const pulse = 0.55 + 0.25 * Math.sin(L3.t * 0.12);
    ctx.fillStyle = `rgba(255,230,140,${pulse})`;
    ctx.fillRect(lx - 8, GROUND, L3.ladder.w + 16, 4);
    txt(ctx, '↓', lx + L3.ladder.w / 2, GROUND - 10, 22, '#ffe066', 'center');
  }
  /* Light wall blocking the exit */
  if (L3.lightWall) {
    const pulse = 0.55 + 0.25 * Math.sin(L3.t * 0.15);
    const lg = ctx.createLinearGradient(860, 0, 900, 0);
    lg.addColorStop(0, 'rgba(255,240,150,0)');
    lg.addColorStop(0.5, `rgba(255,240,150,${pulse})`);
    lg.addColorStop(1, 'rgba(255,240,150,0)');
    ctx.fillStyle = lg;
    ctx.fillRect(860, GROUND - 300, 40, 300);
    ctx.fillStyle = `rgba(255,255,255,${pulse * 0.8})`;
    ctx.fillRect(878, GROUND - 300, 4, 300);
    txt(ctx, 'Lichtwall!', 880, GROUND - 312, 15, '#fff3b0', 'center');
  }
  /* Jing-Jang-Box (captured, floating in light) or freed helper Klotzi */
  const jj = L3.jj;
  if (jj && !L3.jjFree && !jj.dead) {
    const jx = jj.x + jj.w / 2;
    const jy = jj.y + jj.h / 2;
    const glow = ctx.createRadialGradient(jx, jy, 4, jx, jy, 130);
    glow.addColorStop(0, 'rgba(255,255,220,.7)');
    glow.addColorStop(0.5, 'rgba(255,255,200,.22)');
    glow.addColorStop(1, 'rgba(255,255,200,0)');
    ctx.fillStyle = glow;
    circle(ctx, jx, jy, 130);
    drawSlime(ctx, jj.x, jj.y, jj.w, jj.h, { t: L3.t, look: box.x > jj.x ? 3 : -3 });
    txt(ctx, `Jing-Jang ×${Math.max(0, jj.hp)}`, jx, jj.y - 12, 14, '#fff3b0', 'center');
  }
  if (jj && L3.jjFree) {
    drawSlime(ctx, jj.x, jj.y, jj.w, jj.h, { t: L3.t });
    txt(ctx, 'Klotzi hilft!', jj.x + jj.w / 2, jj.y - 10, 13, '#ffe066', 'center');
  }
  txt(ctx, 'Die Truheglut pulsiert…', 480, 330, 15, 'rgba(255,224,102,.8)', 'center');
}
