import type { Game } from '../../game/types.js';
import { GROUND, W } from '../../config.js';
import { newBox } from '../../core/box.js';
import { drawBox } from '../../render/box.js';
import { circle, rrect, txt } from '../../render/primitives.js';
import { drawPortal, drawTree } from '../../render/objects.js';
import { drawSlime } from '../../render/slime.js';

export function drawWorldDecoration(ctx: CanvasRenderingContext2D, game: Game): void {
  const L3 = game.l3!;
  ctx.fillStyle = '#5da84a';
  for (const [bx, by] of [
    [90, GROUND],
    [330, GROUND],
    [460, GROUND],
    [600, GROUND],
    [900, GROUND],
  ]) {
    ctx.beginPath();
    ctx.arc(bx, by - 12, 16, 0, 7);
    ctx.arc(bx + 18, by - 16, 20, 0, 7);
    ctx.arc(bx + 38, by - 12, 16, 0, 7);
    ctx.fill();
  }
  for (const tx of [300, 740]) {
    ctx.fillStyle = '#8a5a2b';
    ctx.fillRect(tx, GROUND - 70, 10, 70);
    ctx.fillStyle = '#3f9e3f';
    ctx.beginPath();
    ctx.arc(tx + 5, GROUND - 92, 30, 0, 7);
    ctx.arc(tx - 20, GROUND - 74, 20, 0, 7);
    ctx.arc(tx + 30, GROUND - 74, 20, 0, 7);
    ctx.fill();
  }
  /* Hopping bunny */
  const hop = Math.abs(Math.sin((L3.animalT || 0) * 0.05)) * 6;
  drawSlime(ctx, 120, GROUND - 18 - hop, 18, 16, { t: L3.t });
  ctx.fillStyle = '#f2e6d8';
  ctx.beginPath();
  ctx.arc(126, GROUND - 24 - hop, 4, 0, 7);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(124, GROUND - 32 - hop, 2, 7, 0.2, 0, 7);
  ctx.ellipse(129, GROUND - 32 - hop, 2, 7, -0.2, 0, 7);
  ctx.fill();
  /* Bird */
  const bxp = (((L3.animalT || 0) * 1.4) % (W + 80)) - 40;
  const byp = 140 + Math.sin((L3.animalT || 0) * 0.06) * 18;
  ctx.strokeStyle = '#3a2a1a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(bxp - 8, byp);
  ctx.quadraticCurveTo(bxp - 4, byp - 6, bxp, byp);
  ctx.quadraticCurveTo(bxp + 4, byp - 6, bxp + 8, byp);
  ctx.stroke();
  /* Other boxes chilling in the world */
  const bb = newBox(388, GROUND - 38);
  bb.w = 26;
  bb.h = 38;
  bb.scale = 1;
  bb.ninja = false;
  bb.fat = false;
  bb.hasSword = false;
  bb.inv = 0;
  bb.attackT = 0;
  bb.walkT = 0;
  bb.facing = 1;
  bb.vx = 0;
  drawBox(ctx, bb);
}

export function drawWorldExtras(ctx: CanvasRenderingContext2D, game: Game): void {
  const L3 = game.l3!;
  /* Apple tree */
  const t3 = L3.appleTree;
  ctx.save();
  if (t3.shakeT > 0) ctx.translate(Math.sin(t3.shakeT * 2) * 3, 0);
  drawTree(ctx, t3, L3.t);
  /* Apples in the crown (one per remaining hit) */
  if (t3.hp > 0) {
    ctx.fillStyle = '#e0455a';
    circle(ctx, t3.x + 44, GROUND - 172, 7);
    if (t3.hp > 1) circle(ctx, t3.x + 16, GROUND - 184, 7);
    ctx.fillStyle = 'rgba(255,255,255,.45)';
    circle(ctx, t3.x + 42, GROUND - 174, 2);
    if (t3.hp > 1) circle(ctx, t3.x + 14, GROUND - 186, 2);
  }
  ctx.restore();
  if (t3.hp <= 0) {
    /* Sap trail on the trunk */
    ctx.fillStyle = 'rgba(255,220,120,.7)';
    rrect(ctx, t3.x + 10, t3.y - 150, 6, 30, 3);
    ctx.fill();
  }

  /* Castle */
  if (L3.worldPhase === 'castle') {
    const cx0 = 700;
    const cy0 = GROUND - 210;
    ctx.fillStyle = 'rgba(20,10,40,.35)';
    ctx.beginPath();
    ctx.ellipse(cx0 + 90, GROUND - 20, 140, 60, 0, 0, 7);
    ctx.fill();
    ctx.fillStyle = '#8a8aa0';
    rrect(ctx, cx0, cy0 + 40, 180, 140, 4);
    ctx.fill();
    ctx.fillStyle = '#77778c';
    rrect(ctx, cx0 - 18, cy0, 40, 174, 4);
    ctx.fill();
    rrect(ctx, cx0 + 128, cy0, 40, 174, 4);
    ctx.fill();
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = '#8a8aa0';
      ctx.fillRect(cx0 - 18 + i * 12, cy0 - 10, 8, 10);
      ctx.fillRect(cx0 + 128 + i * 12, cy0 - 10, 8, 10);
      ctx.fillRect(cx0 + 6 + i * 32, cy0 + 24, 8, 10);
    }
    ctx.fillStyle = '#3c2f2a';
    ctx.beginPath();
    ctx.moveTo(cx0 + 56, GROUND);
    ctx.lineTo(cx0 + 56, GROUND - 60);
    ctx.arc(cx0 + 75, GROUND - 60, 19, Math.PI, 0);
    ctx.lineTo(cx0 + 94, GROUND);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#5c3a1c';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx0 + 75, cy0 + 24);
    ctx.lineTo(cx0 + 75, cy0 - 30);
    ctx.stroke();
    ctx.fillStyle = '#e0455a';
    ctx.beginPath();
    ctx.moveTo(cx0 + 75, cy0 - 30);
    ctx.lineTo(cx0 + 110, cy0 - 20);
    ctx.lineTo(cx0 + 75, cy0 - 10);
    ctx.closePath();
    ctx.fill();
    txt(ctx, 'Die Jing-Jang-Festung', cx0 + 75, cy0 - 46, 16, '#ffe8c8', 'center');
  }

  /* Merchant stand */
  if (L3.merchantT > 0 && L3.merchantT < 300) {
    const mx = 480;
    const my = GROUND - 60;
    ctx.fillStyle = '#7a4a26';
    rrect(ctx, mx, my + 18, 90, 42, 4);
    ctx.fill();
    ctx.fillStyle = '#a34a2a';
    rrect(ctx, mx - 10, my, 110, 20, 6);
    ctx.fill();
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = i % 2 ? '#f2e6c8' : '#e0455a';
      ctx.fillRect(mx - 10 + i * 27, my, 27, 20);
    }
    drawSlime(ctx, mx + 28, my - 16, 26, 26, { t: L3.t });
    if (L3.merchantT >= 150 && L3.merchantT < 300) {
      txt(ctx, '„Nimm die 100 Münzen!"', mx + 45, my - 30, 14, '#ffe066', 'center');
    }
  }

  /* Portal to the next world (world, merchant done) */
  if (L3.portal) {
    drawPortal(ctx, L3.portal, L3.t);
  }
}
