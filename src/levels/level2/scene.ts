import type { Game } from '../../game/types.js';
import { GROUND, H, W } from '../../config.js';
import { drawParts, drawToast } from '../../core/effects.js';
import { drawBox } from '../../render/box.js';
import { circle, rrect } from '../../render/primitives.js';
import { drawChest, drawLadder, drawPortal, drawSwordItem, drawTree } from '../../render/objects.js';
import { drawSlime } from '../../render/slime.js';
import { drawHUD } from '../../render/hud.js';

/* ---------------- Scene Level 2 ---------------- */
export function drawScene2(ctx: CanvasRenderingContext2D, game: Game): void {
  const L2 = game.l2;
  const t = L2.t;
  /* Evening sky */
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#2c2f63');
  g.addColorStop(0.6, '#7a4f8f');
  g.addColorStop(1, '#d98a6a');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  /* Moon + stars */
  ctx.fillStyle = '#fff7d9';
  circle(ctx, 820, 84, 26);
  ctx.fillStyle = '#2c2f63';
  circle(ctx, 830, 76, 22);
  ctx.fillStyle = 'rgba(255,255,255,.8)';
  for (let i = 0; i < 24; i++) {
    const sx = (i * 137 + 40) % W;
    const sy = (i * 61 + 18) % (GROUND - 180);
    const tw = 0.4 + 0.6 * Math.abs(Math.sin(t * 0.03 + i));
    ctx.globalAlpha = tw;
    ctx.fillRect(sx, sy, 2, 2);
  }
  ctx.globalAlpha = 1;
  /* Distant hills */
  ctx.fillStyle = '#3c3566';
  ctx.beginPath();
  ctx.ellipse(200, GROUND + 30, 340, 110, 0, 0, 7);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(760, GROUND + 50, 380, 140, 0, 0, 7);
  ctx.fill();
  /* Ground */
  ctx.fillStyle = '#4a7a3d';
  ctx.fillRect(0, GROUND, W, H - GROUND);
  ctx.fillStyle = '#3c6431';
  ctx.fillRect(0, GROUND, W, 6);
  /* Platforms */
  for (const p of L2.plats) {
    ctx.fillStyle = '#6e5a43';
    rrect(ctx, p.x, p.y, p.w, p.h, 4);
    ctx.fill();
    ctx.fillStyle = '#8a7355';
    ctx.fillRect(p.x, p.y, p.w, 4);
    ctx.fillStyle = '#57b957';
    ctx.fillRect(p.x, p.y - 2, p.w, 3);
  }
  /* Ladder */
  if (L2.ladder) drawLadder(ctx, L2.ladder);
  /* Sword on the platform */
  if (L2.sword && !game.box.hasSword) drawSwordItem(ctx, L2.sword.x, L2.sword.y);
  /* Tree */
  if (L2.tree) drawTree(ctx, L2.tree, L2.t);
  /* Chest */
  if (L2.chest) drawChest(ctx, L2.chest, L2.chest.opened, t);
  /* Enemies */
  for (const e of L2.enemies) {
    if (e.dead) continue;
    drawSlime(ctx, e.x, e.y, e.w, e.h, { t, angry: !e.kid, kid: e.kid });
  }
  /* Projectile shots */
  for (const s of L2.shots) {
    ctx.fillStyle = '#7ed957';
    circle(ctx, s.x, s.y, s.r);
    ctx.fillStyle = 'rgba(255,255,255,.5)';
    circle(ctx, s.x - 2, s.y - 2, 2);
  }
  /* Portal */
  drawPortal(ctx, L2.portal, t);
  /* Box */
  drawBox(ctx, game.box);
  drawParts(ctx, game);
  drawToast(ctx, game);
  drawHUD(ctx, game);
}
