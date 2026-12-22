import type { Game } from '../../game/types.js';
import { GROUND } from '../../config.js';
import { rrect, txt } from '../../render/primitives.js';
import { drawHeart } from '../../render/objects.js';
import { drawSlime } from '../../render/slime.js';

export function drawHouseExtras(ctx: CanvasRenderingContext2D, game: Game): void {
  const L3 = game.l3!;
  const box = game.box;
  /* House (rescue area): appears once the punching slime is beaten */
  if (L3.house) {
    const hx = 600;
    const hy = GROUND - 130;
    ctx.fillStyle = '#c9a06a';
    rrect(ctx, hx, hy + 34, 150, 96, 4);
    ctx.fill();
    ctx.fillStyle = '#a34a2a';
    ctx.beginPath();
    ctx.moveTo(hx - 16, hy + 38);
    ctx.lineTo(hx + 75, hy - 8);
    ctx.lineTo(hx + 166, hy + 38);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#6b3a22';
    rrect(ctx, hx + 60, hy + 66, 36, 64, 4);
    ctx.fill();
    ctx.fillStyle = '#9ad8ff';
    rrect(ctx, hx + 16, hy + 52, 30, 26, 4);
    ctx.fill();
    ctx.strokeStyle = '#6b3a22';
    ctx.lineWidth = 2;
    rrect(ctx, hx + 16, hy + 52, 30, 26, 4);
    ctx.stroke();
    /* Sleeping Zzz while resting */
    if (L3.phase === 'house' && L3.houseRest > 0 && L3.houseRest < 170) {
      ctx.fillStyle = '#fff';
      for (let i = 0; i < 3; i++) {
        const zt = (L3.t * 0.04 + i * 0.5) % 3;
        ctx.globalAlpha = Math.max(0, 1 - zt / 3);
        txt(ctx, 'Z', hx + 78 + zt * 14, hy + 20 - zt * 16, 18, '#fff');
      }
      ctx.globalAlpha = 1;
    }
  }
  /* Heart pedestals (house rescue area) */
  if (L3.phase === 'heart') {
    ctx.fillStyle = '#b9b3c9';
    rrect(ctx, 136, GROUND - 18, 28, 18, 4);
    ctx.fill();
    const hb = 1 + Math.sin(L3.t * 0.12) * 0.12;
    drawHeart(ctx, 150, GROUND - 40, 10 * hb, '#ff5b6e');
  }
  if (L3.phase === 'rescue' && L3.rescuePhase === 2) {
    const hb = 1 + Math.sin(L3.t * 0.12) * 0.12;
    drawHeart(ctx, 100, GROUND - 40, 10 * hb, '#ff5b6e');
  }
  /* Captive Klotzi in the house rescue area */
  if (L3.phase === 'rescue' && L3.captive) {
    const capt = L3.captive;
    if (!capt.freed) {
      drawSlime(ctx, capt.x - 13, capt.y - 18, 26, 22, { t: L3.t, kid: true });
      txt(ctx, 'Hilfe!', capt.x, capt.y - 34, 14, '#ffe066', 'center');
    }
  }
  void box;
}
