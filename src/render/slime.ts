import { TAU } from '../config.js';

export interface SlimeOptions {
  t?: number;
  kid?: boolean;
  look?: number;
  angry?: boolean;
}

export function drawSlime(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  opts: SlimeOptions = {},
): void {
  const t = opts.t || 0;
  const wob = Math.sin(t * 0.12) * 1.5;
  ctx.fillStyle = opts.kid ? '#9be07e' : '#6fcf4f';
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.quadraticCurveTo(x - 4, y + h * 0.25, x + w * 0.22, y + 5 + wob);
  ctx.quadraticCurveTo(x + w * 0.5, y - 7 + wob, x + w - w * 0.22, y + 5 - wob);
  ctx.quadraticCurveTo(x + w + 4, y + h * 0.25, x + w, y + h);
  ctx.closePath();
  ctx.fill();

  /* Shine */
  ctx.fillStyle = 'rgba(255,255,255,.35)';
  ctx.beginPath();
  ctx.ellipse(x + w * 0.3, y + h * 0.35, 4, 2.5, -0.5, 0, TAU);
  ctx.fill();

  /* Eyes */
  const ey = y + h * 0.42;
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(x + w * 0.32, ey, 4, 0, TAU);
  ctx.arc(x + w * 0.68, ey, 4, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#1c3a12';
  if (opts.kid) {
    /* dazed: X eyes */
    ctx.strokeStyle = '#1c3a12';
    ctx.lineWidth = 1.6;
    for (const cx of [x + w * 0.32, x + w * 0.68]) {
      ctx.beginPath();
      ctx.moveTo(cx - 2.4, ey - 2.4);
      ctx.lineTo(cx + 2.4, ey + 2.4);
      ctx.moveTo(cx + 2.4, ey - 2.4);
      ctx.lineTo(cx - 2.4, ey + 2.4);
      ctx.stroke();
    }
  } else {
    const lk = opts.look || 0;
    ctx.beginPath();
    ctx.arc(x + w * 0.32 + lk, ey, 2, 0, TAU);
    ctx.arc(x + w * 0.68 + lk, ey, 2, 0, TAU);
    ctx.fill();
    if (opts.angry) {
      ctx.strokeStyle = '#1c3a12';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x + w * 0.18, ey - 7);
      ctx.lineTo(x + w * 0.42, ey - 4);
      ctx.moveTo(x + w * 0.82, ey - 7);
      ctx.lineTo(x + w * 0.58, ey - 4);
      ctx.stroke();
    }
  }

  /* Mouth */
  ctx.strokeStyle = '#1c3a12';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  if (opts.angry) ctx.arc(x + w * 0.5, y + h * 0.78, 3.5, Math.PI + 0.3, -0.3);
  else ctx.arc(x + w * 0.5, y + h * 0.62, 3.5, 0.3, Math.PI - 0.3);
  ctx.stroke();
}
