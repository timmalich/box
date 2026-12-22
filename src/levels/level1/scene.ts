import type { Game } from '../../game/types.js';
import { GROUND, H, W } from '../../config.js';
import { drawParts, drawToast } from '../../core/effects.js';
import { drawBox } from '../../render/box.js';
import { circle, rrect } from '../../render/primitives.js';
import { drawBall, drawChest, drawLadder, drawMask, drawPortal } from '../../render/objects.js';
import { drawHUD } from '../../render/hud.js';

export function drawScene1(ctx: CanvasRenderingContext2D, game: Game): void {
  const L1 = game.l1;
  const t = L1.t;
  /* Sky */
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#7ec8ff');
  g.addColorStop(1, '#dff2ff');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  /* Sun */
  ctx.fillStyle = '#ffe066';
  circle(ctx, 850, 80, 36);
  ctx.fillStyle = 'rgba(255,224,102,.3)';
  circle(ctx, 850, 80, 50);
  /* Clouds */
  ctx.fillStyle = 'rgba(255,255,255,.85)';
  for (let i = 0; i < 3; i++) {
    const cx = ((t * 0.3 + i * 340) % (W + 160)) - 80;
    const cy = 60 + i * 46;
    ctx.beginPath();
    ctx.arc(cx, cy, 20, 0, 7);
    ctx.arc(cx + 22, cy - 8, 16, 0, 7);
    ctx.arc(cx + 42, cy, 18, 0, 7);
    ctx.fill();
  }
  /* Hills */
  ctx.fillStyle = '#8fd07a';
  ctx.beginPath();
  ctx.ellipse(180, GROUND + 40, 300, 120, 0, 0, 7);
  ctx.fill();
  ctx.fillStyle = '#7bc268';
  ctx.beginPath();
  ctx.ellipse(760, GROUND + 60, 360, 140, 0, 0, 7);
  ctx.fill();
  /* Ground */
  ctx.fillStyle = '#5aa348';
  ctx.fillRect(0, GROUND, W, H - GROUND);
  ctx.fillStyle = '#4c8f3d';
  ctx.fillRect(0, GROUND, W, 6);
  /* Platform */
  ctx.fillStyle = '#a86d2e';
  rrect(ctx, L1.plat.x, L1.plat.y, L1.plat.w, L1.plat.h, 4);
  ctx.fill();
  ctx.fillStyle = '#c98a3f';
  ctx.fillRect(L1.plat.x, L1.plat.y, L1.plat.w, 4);
  /* Ladder */
  drawLadder(ctx, L1.ladder);
  /* Slime ball – same slime as in Level 2 */
  const ball = L1.ball;
  if (ball && !ball.gone) {
    drawBall(ctx, ball, L1.t, L1.plat.y);
  }
  /* Chest */
  if (L1.chest.risen) drawChest(ctx, L1.chest, L1.chest.opened, game.l2.t);
  /* Mask */
  if (L1.stage === 'mask') {
    drawMask(ctx, L1.mask);
  }
  /* Portal */
  drawPortal(ctx, L1.portal, t);
  /* Box */
  drawBox(ctx, game.box);
  drawParts(ctx, game);
  drawToast(ctx, game);
  drawHUD(ctx, game);
}
