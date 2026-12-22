import type { Box } from '../game/types.js';
import { circle, rrect } from './primitives.js';

export function drawBox(ctx: CanvasRenderingContext2D, b: Box): void {
  if (b.inv > 0 && Math.floor(b.inv / 4) % 2 === 0) return; // Blink while hit
  ctx.save();
  ctx.translate(b.x + b.w / 2, b.y + b.h);
  ctx.scale(b.scale, b.scale);
  const w = b.w;
  const h = b.h;
  const f = b.facing;
  const ninja = !!b.ninja;
  const bodyTop = ninja ? '#4a6482' : '#ffd75e';
  const bodyC = ninja ? '#3a506b' : '#ffc93c';
  const bodyDk = ninja ? '#2a3b50' : '#eab232';
  const darkC = ninja ? '#22303f' : '#e0a63c';
  const lineC = ninja ? '#121b26' : '#9c7414';

  /* Legs */
  const step = Math.sin(b.walkT) * (Math.abs(b.vx) > 0.1 ? 4 : 0);
  const l1 = Math.max(0, step);
  const l2 = Math.max(0, -step);
  ctx.fillStyle = darkC;
  rrect(ctx, -w / 2 + 3, -7 - l1, 7, 7 - l1 + 2, 2);
  ctx.fill();
  rrect(ctx, w / 2 - 10, -7 - l2, 7, 7 - l2 + 2, 2);
  ctx.fill();

  /* Feet */
  ctx.fillStyle = lineC;
  rrect(ctx, -w / 2 + 2, -4 - l1, 9, 4, 2);
  ctx.fill();
  rrect(ctx, w / 2 - 11, -4 - l2, 9, 4, 2);
  ctx.fill();

  /* Body with gradient + outline */
  const g = ctx.createLinearGradient(0, -h, 0, -4);
  g.addColorStop(0, bodyTop);
  g.addColorStop(0.55, bodyC);
  g.addColorStop(1, bodyDk);
  ctx.fillStyle = g;
  rrect(ctx, -w / 2, -h, w, h - 5, 5);
  ctx.fill();
  ctx.strokeStyle = lineC;
  ctx.lineWidth = 2;
  rrect(ctx, -w / 2, -h, w, h - 5, 5);
  ctx.stroke();

  /* Shine stripe */
  ctx.fillStyle = 'rgba(255,255,255,.28)';
  rrect(ctx, -w / 2 + 3, -h + 3, 5, 9, 2.5);
  ctx.fill();

  /* Belly (Fat-Box or Ninja belly) */
  if (b.fat || b.ninja) {
    ctx.fillStyle = ninja ? '#4d6884' : '#ffe08a';
    ctx.beginPath();
    ctx.ellipse(0, -9, w * 0.42, h * 0.28, 0, 0, 7);
    ctx.fill();
    ctx.strokeStyle = 'rgba(90,60,10,.3)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.ellipse(0, -9, w * 0.42, h * 0.28, 0, 0, 7);
    ctx.stroke();
  }

  /* Arms with hands */
  const armSwing = Math.sin(b.walkT) * 3;
  ctx.fillStyle = darkC;
  rrect(ctx, -w / 2 - 5, -h + 12 + armSwing, 5, 11, 2.5);
  ctx.fill();
  rrect(ctx, w / 2, -h + 12 - armSwing, 5, 11, 2.5);
  ctx.fill();
  ctx.fillStyle = bodyDk;
  circle(ctx, -w / 2 - 2.5, -h + 24 + armSwing, 2.6);
  circle(ctx, w / 2 + 2.5, -h + 24 - armSwing, 2.6);

  /* Eyes */
  const ex = f * 3;
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(-6 + ex, -h + 10, 4.6, 0, 7);
  ctx.arc(6 + ex, -h + 10, 4.6, 0, 7);
  ctx.fill();
  ctx.fillStyle = '#222';
  ctx.beginPath();
  ctx.arc(-6 + ex + f * 1.5, -h + 10, 2.2, 0, 7);
  ctx.arc(6 + ex + f * 1.5, -h + 10, 2.2, 0, 7);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(-6.9 + ex + f * 1.5, -h + 9, 1, 0, 7);
  ctx.arc(5.1 + ex + f * 1.5, -h + 9, 1, 0, 7);
  ctx.fill();

  /* Cheek */
  ctx.fillStyle = 'rgba(255,110,110,.3)';
  circle(ctx, -9, -h + 15, 2.3);
  circle(ctx, 9, -h + 15, 2.3);

  /* Mouth */
  ctx.strokeStyle = ninja ? '#0f1720' : '#7a4a12';
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  if (ninja) {
    ctx.moveTo(-4 + ex, -h + 19);
    ctx.lineTo(5 + ex, -h + 19);
  } else if (b.fat) {
    ctx.arc(ex, -h + 16, 5.5, 0.15, Math.PI - 0.15);
  } else {
    ctx.arc(ex, -h + 17, 4.5, 0.2, Math.PI - 0.2);
  }
  ctx.stroke();

  /* Ninja headband with waving tails */
  if (ninja) {
    const fl = Math.sin(b.walkT * 1.2) * 2;
    ctx.fillStyle = '#e74c3c';
    ctx.fillRect(-w / 2, -h + 3, w, 5);
    ctx.fillStyle = 'rgba(255,255,255,.25)';
    ctx.fillRect(-w / 2, -h + 3, w, 1.6);
    ctx.fillStyle = '#e74c3c';
    ctx.beginPath();
    ctx.moveTo(-w / 2 + 1, -h + 4);
    ctx.quadraticCurveTo(-w / 2 - 8, -h + 1 + fl, -w / 2 - 11, -h + 7 + fl);
    ctx.quadraticCurveTo(-w / 2 - 6, -h + 9 + fl, -w / 2 + 1, -h + 8);
    ctx.closePath();
    ctx.fill();
  }

  /* Sword */
  if (b.hasSword) {
    ctx.save();
    ctx.translate(w / 2 + 2, -h + 16);
    if (b.attackT > 0) ctx.rotate(-1.6 + ((12 - b.attackT) / 12) * 2.6);
    ctx.fillStyle = '#8a5a2b';
    ctx.fillRect(-2, -2, 4, 10); // Handle
    ctx.fillStyle = '#6e4520';
    ctx.fillRect(-2, 1, 4, 2); // Grip wrap
    ctx.fillStyle = '#cfe8ff';
    ctx.beginPath();
    ctx.moveTo(-2.5, -2);
    ctx.lineTo(2.5, -2);
    ctx.lineTo(1.5, -26);
    ctx.lineTo(-1.5, -26);
    ctx.closePath();
    ctx.fill(); // Blade
    ctx.strokeStyle = '#9db8d2';
    ctx.lineWidth = 1;
    ctx.stroke(); // Blade outline
    ctx.strokeStyle = 'rgba(255,255,255,.8)';
    ctx.beginPath();
    ctx.moveTo(-0.8, -5);
    ctx.lineTo(0.3, -23);
    ctx.stroke(); // Shine
    ctx.fillStyle = '#ffd23f';
    ctx.fillRect(-5, -4, 10, 3); // Crossguard
    ctx.restore();
  }
  ctx.restore();
}
