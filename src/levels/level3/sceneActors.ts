import type { Game } from '../../game/types.js';
import { circle, txt } from '../../render/primitives.js';
import { drawSlime } from '../../render/slime.js';

export function drawActors(ctx: CanvasRenderingContext2D, game: Game): void {
  const L3 = game.l3!;
  /* Slimes */
  for (const e of L3.slimes) {
    if (e.dead) continue;
    const angry = e.kind === 'chaser' || e.kind === 'runner';
    drawSlime(ctx, e.x, e.y, e.w, e.h, { t: L3.t, angry });
    if (e.hurtT > 0) {
      ctx.fillStyle = `rgba(255,255,255,${(e.hurtT / 14) * 0.5})`;
      circle(ctx, e.x + e.w / 2, e.y + e.h / 2, Math.max(e.w, e.h) * 0.5);
    }
  }
  /* Special slimes (2 HP) */
  for (const s of L3.specials) {
    if (s.dead) continue;
    drawSlime(ctx, s.x, s.y, s.w, s.h, { t: L3.t, angry: true });
    txt(ctx, `×${s.hp}`, s.x + s.w / 2, s.y - 8, 12, '#ffd9a0', 'center');
    if (s.hurtT > 0) {
      ctx.fillStyle = `rgba(255,255,255,${(s.hurtT / 14) * 0.5})`;
      circle(ctx, s.x + s.w / 2, s.y + s.h / 2, Math.max(s.w, s.h) * 0.55);
    }
  }

  /* Punching slime (house beat) */
  if (L3.area === 'house' && L3.punch && !L3.punch.dead) {
    const p = L3.punch;
    drawSlime(ctx, p.x, p.y, p.w, p.h, { t: L3.t, angry: true });
    txt(ctx, `×${p.hp}`, p.x + p.w / 2, p.y - 8, 13, '#ffe066', 'center');
    if (p.hurtT > 0) {
      ctx.fillStyle = `rgba(255,255,255,${(p.hurtT / 14) * 0.5})`;
      circle(ctx, p.x + p.w / 2, p.y + p.h / 2, 20);
    }
  }

  /* Shots */
  for (const s of L3.shots) {
    if (s.foe) {
      ctx.fillStyle = '#b58cf2';
      circle(ctx, s.x, s.y, 6);
      ctx.fillStyle = '#e2ccff';
      circle(ctx, s.x - 2, s.y - 2, 2);
    } else {
      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.rotate(s.rot || 0);
      ctx.fillStyle = '#cfd8e6';
      ctx.beginPath();
      for (let i = 0; i < 4; i++) {
        const an = (i * Math.PI) / 2;
        ctx.lineTo(Math.cos(an) * 7, Math.sin(an) * 7);
        ctx.lineTo(Math.cos(an + Math.PI / 4) * 3, Math.sin(an + Math.PI / 4) * 3);
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  }
  for (const s of L3.jjShots) {
    ctx.fillStyle = '#ff7ab8';
    circle(ctx, s.x, s.y, 5);
    ctx.fillStyle = '#ffd3ea';
    circle(ctx, s.x - 1, s.y - 1, 2);
  }
}
