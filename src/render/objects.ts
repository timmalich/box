import type { L1Ball, L1Chest, L1Mask, Ladder, Portal } from '../game/types.js';
import { GROUND } from '../config.js';
import { circle, rrect } from './primitives.js';
import { drawSlime } from './slime.js';

export function drawLadder(ctx: CanvasRenderingContext2D, L: Ladder): void {
  ctx.strokeStyle = '#a86d2e';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(L.x + 6, L.y);
  ctx.lineTo(L.x + 6, GROUND);
  ctx.moveTo(L.x + L.w - 6, L.y);
  ctx.lineTo(L.x + L.w - 6, GROUND);
  ctx.stroke();
  ctx.strokeStyle = '#c98a3f';
  ctx.lineWidth = 4;
  for (let y = L.y + 14; y < GROUND - 6; y += 22) {
    ctx.beginPath();
    ctx.moveTo(L.x + 6, y);
    ctx.lineTo(L.x + L.w - 6, y);
    ctx.stroke();
  }
}

export function drawChest(
  ctx: CanvasRenderingContext2D,
  ch: L1Chest | { x: number; y: number },
  open: number | boolean,
  time = 0,
): void {
  const x = ch.x - 19;
  const y = ch.y;
  const w = 38;
  const h = 32;
  ctx.save();
  /* Shadow */
  ctx.fillStyle = 'rgba(0,0,0,.18)';
  ctx.beginPath();
  ctx.ellipse(x + w / 2, y + h + 3, w * 0.55, 4, 0, 0, 7);
  ctx.fill();
  /* Chest box with wood gradient */
  const wg = ctx.createLinearGradient(0, y + 10, 0, y + h);
  wg.addColorStop(0, '#a06a34');
  wg.addColorStop(0.5, '#8a5a2b');
  wg.addColorStop(1, '#6e4520');
  ctx.fillStyle = wg;
  rrect(ctx, x, y + 10, w, h - 10, 3);
  ctx.fill();
  /* Plank seams */
  ctx.strokeStyle = 'rgba(60,35,20,.5)';
  ctx.lineWidth = 1;
  for (let i = 1; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(x + (i * w) / 4, y + 12);
    ctx.lineTo(x + (i * w) / 4, y + h);
    ctx.stroke();
  }
  /* Wood grain */
  ctx.strokeStyle = 'rgba(255,220,170,.15)';
  ctx.beginPath();
  ctx.moveTo(x + 5, y + 18);
  ctx.quadraticCurveTo(x + w / 2, y + 15, x + w - 5, y + 18);
  ctx.moveTo(x + 7, y + 25);
  ctx.quadraticCurveTo(x + w / 2, y + 22, x + w - 7, y + 25);
  ctx.stroke();
  /* Bottom strip */
  ctx.fillStyle = '#5c3a1c';
  rrect(ctx, x - 1, y + h - 6, w + 2, 6, 2);
  ctx.fill();
  /* Lid */
  const lidG = ctx.createLinearGradient(0, open ? y - 10 : y, 0, open ? y + 6 : y + 14);
  lidG.addColorStop(0, '#b57a3d');
  lidG.addColorStop(1, '#8a5a2b');
  ctx.fillStyle = lidG;
  if (open) {
    rrect(ctx, x - 3, y - 10, w + 6, 15, 4);
    ctx.fill();
    ctx.fillStyle = '#5c3a1c';
    rrect(ctx, x + 2, y - 8, w - 4, 8, 3);
    ctx.fill();
  } else {
    rrect(ctx, x - 2, y, w + 4, 14, 5);
    ctx.fill();
    /* Lid edge */
    ctx.strokeStyle = 'rgba(60,35,20,.45)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x + 2, y + 7);
    ctx.lineTo(x + w + 2, y + 7);
    ctx.stroke();
  }
  /* Outlines */
  ctx.strokeStyle = '#5c3a1c';
  ctx.lineWidth = 1.2;
  rrect(ctx, x - 2, y, w + 4, 14, 5);
  ctx.stroke();
  rrect(ctx, x, y + 10, w, h - 10, 3);
  ctx.stroke();
  /* Metal bands */
  ctx.fillStyle = '#d9a441';
  ctx.fillRect(x + 4, y + 8, 5, h - 8);
  ctx.fillRect(x + w - 9, y + 8, 5, h - 8);
  ctx.fillStyle = '#b8860b';
  ctx.fillRect(x + 4, y + 8, 5, 2);
  ctx.fillRect(x + w - 9, y + 8, 5, 2);
  /* Rivets */
  ctx.fillStyle = '#ffe9a8';
  circle(ctx, x + 6.5, y + 14, 1);
  circle(ctx, x + 6.5, y + h - 6, 1);
  circle(ctx, x + w - 6.5, y + 14, 1);
  circle(ctx, x + w - 6.5, y + h - 6, 1);
  /* Lock with keyhole */
  ctx.fillStyle = '#ffd23f';
  rrect(ctx, x + w / 2 - 4, y + 6, 8, 12, 2);
  ctx.fill();
  ctx.strokeStyle = '#b8860b';
  ctx.lineWidth = 1;
  rrect(ctx, x + w / 2 - 4, y + 6, 8, 12, 2);
  ctx.stroke();
  ctx.fillStyle = '#6e4520';
  circle(ctx, x + w / 2, y + 10, 1.2);
  ctx.fillRect(x + w / 2 - 1, y + 11, 2, 5);
  /* Glow + light rays */
  if (open) {
    const pulse = 0.4 + 0.2 * Math.sin(time * 0.2);
    ctx.fillStyle = `rgba(255,230,120,${pulse})`;
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y + 6, 22, 12, 0, 0, 7);
    ctx.fill();
    ctx.strokeStyle = `rgba(255,240,160,${pulse * 0.8})`;
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + (i - 2) * 0.42;
      const r2 = 26 + Math.sin(time * 0.15 + i) * 3;
      ctx.beginPath();
      ctx.moveTo(x + w / 2 + Math.cos(a) * 7, y + 4 + Math.sin(a) * 7);
      ctx.lineTo(x + w / 2 + Math.cos(a) * r2, y + 4 + Math.sin(a) * r2);
      ctx.stroke();
    }
  }
  ctx.restore();
}

export function drawPortal(ctx: CanvasRenderingContext2D, p: Portal | null, t: number): void {
  if (!p || p.on <= 0) return;
  const cx = p.x + p.w / 2;
  const cy = p.y + p.h / 2;
  ctx.save();
  ctx.globalAlpha = Math.min(1, p.on);
  const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, p.w * 0.9);
  g.addColorStop(0, '#fff');
  g.addColorStop(0.4, '#b06cff');
  g.addColorStop(1, 'rgba(80,20,140,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(cx, cy, p.w * 0.62, p.h * 0.62, 0, 0, 7);
  ctx.fill();
  ctx.strokeStyle = '#e0b0ff';
  ctx.lineWidth = 3;
  for (let i = 0; i < 3; i++) {
    const a = t * 0.05 + i * 2.1;
    ctx.beginPath();
    ctx.ellipse(cx, cy, p.w * 0.45 - i * 4, p.h * 0.45 - i * 4, 0, a, a + 2.2);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawSwordItem(ctx: CanvasRenderingContext2D, x: number, y: number): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.25);
  ctx.fillStyle = '#8a5a2b';
  ctx.fillRect(-2, 0, 4, 9);
  ctx.fillStyle = '#cfe8ff';
  ctx.beginPath();
  ctx.moveTo(-2.5, 0);
  ctx.lineTo(2.5, 0);
  ctx.lineTo(1.5, -22);
  ctx.lineTo(-1.5, -22);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffd23f';
  ctx.fillRect(-5, -2, 10, 3);
  ctx.restore();
}

export interface TreeLike {
  x: number;
  hp: number;
  hitT: number;
  falling?: number;
  fall?: number;
  slimes?: Array<{ ox: number; oy: number }>;
}

export function drawTree(ctx: CanvasRenderingContext2D, tr: TreeLike, tNow: number): void {
  ctx.save();
  const bx = tr.x + 14;
  if (tr.falling) {
    ctx.translate(bx, GROUND);
    const fall = tr.fall || 0;
    ctx.rotate(((fall * fall) * Math.PI) / 2);
    ctx.translate(-bx, -GROUND);
  }
  /* Trunk */
  ctx.fillStyle = '#8a5a2b';
  rrect(ctx, bx - 11, GROUND - 160, 22, 160, 6);
  ctx.fill();
  ctx.fillStyle = '#6e4520';
  ctx.fillRect(bx - 4, GROUND - 150, 4, 130);
  /* Crown */
  ctx.fillStyle = '#3f9e3f';
  ctx.beginPath();
  ctx.arc(bx, GROUND - 178, 42, 0, 7);
  ctx.arc(bx - 38, GROUND - 150, 30, 0, 7);
  ctx.arc(bx + 38, GROUND - 150, 30, 0, 7);
  ctx.fill();
  ctx.fillStyle = '#57b957';
  ctx.beginPath();
  ctx.arc(bx - 10, GROUND - 186, 22, 0, 7);
  ctx.fill();
  /* Slime balls in the tree */
  if (!tr.falling && tr.slimes) {
    for (const s of tr.slimes) {
      drawSlime(ctx, bx + s.ox - 11, GROUND + s.oy - 9, 22, 18, { t: tr.hitT ? tNow || 0 : 0 });
    }
  }
  /* Hit flash */
  if (tr.hitT > 0) {
    tr.hitT--;
    ctx.fillStyle = `rgba(255,255,255,${(tr.hitT / 10) * 0.5})`;
    rrect(ctx, bx - 14, GROUND - 165, 28, 165, 8);
    ctx.fill();
  }
  ctx.restore();
}

export function drawHeart(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  s: number,
  color?: string,
): void {
  ctx.fillStyle = color || '#ff5b6e';
  ctx.beginPath();
  ctx.moveTo(x, y + s * 0.6);
  ctx.bezierCurveTo(x - s, y - s * 0.3, x - s * 0.22, y - s * 1.1, x, y - s * 0.35);
  ctx.bezierCurveTo(x + s * 0.22, y - s * 1.1, x + s, y - s * 0.3, x, y + s * 0.6);
  ctx.fill();
}

export function drawBall(
  ctx: CanvasRenderingContext2D,
  ball: L1Ball,
  t: number,
  platY: number,
): void {
  const sq = ball.squash;
  const sy = 1 - Math.min(1, sq) * 0.75;
  const sx = 1 + Math.min(1, sq) * 0.45;
  const bw = 46 * sx;
  const bh = 34 * sy;
  drawSlime(ctx, ball.x - bw / 2, platY - bh, bw, bh, { t, angry: true });
}

export function drawMask(ctx: CanvasRenderingContext2D, mask: L1Mask): void {
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.ellipse(mask.x, mask.y, 13, 16, 0, 0, 7);
  ctx.fill();
  ctx.fillStyle = '#222';
  ctx.beginPath();
  ctx.arc(mask.x - 5, mask.y - 3, 3, 0, 7);
  ctx.arc(mask.x + 5, mask.y - 3, 3, 0, 7);
  ctx.fill();
  ctx.strokeStyle = '#222';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(mask.x, mask.y + 6, 4, 0.3, Math.PI - 0.3);
  ctx.stroke();
}
