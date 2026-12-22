import type { Game } from '../game/types.js';
import { W } from '../config.js';
import { rrect } from '../render/primitives.js';

export function burst(game: Game, x: number, y: number, c: string, n = 16): void {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2;
    const s = 1 + Math.random() * 3.5;
    game.parts.push({
      x,
      y,
      vx: Math.cos(a) * s,
      vy: Math.sin(a) * s - 1,
      t: 0,
      life: 0.5 + Math.random() * 0.5,
      c,
      r: 2 + Math.random() * 3,
    });
  }
}

export function toast(game: Game, s: string, dur = 3): void {
  game.toastData = { s, t: 0, dur };
  game.toastLog.push(s);
  if (game.toastLog.length > 200) game.toastLog.shift();
}

export function stepParts(game: Game): void {
  for (let i = game.parts.length - 1; i >= 0; i--) {
    const p = game.parts[i];
    p.x += p.vx;
    p.y += p.vy;
    p.vy += 0.12;
    p.t += 1 / 60;
    if (p.t > p.life) game.parts.splice(i, 1);
  }
}

export function drawParts(ctx: CanvasRenderingContext2D, game: Game): void {
  for (const p of game.parts) {
    ctx.globalAlpha = Math.max(0, 1 - p.t / p.life);
    ctx.fillStyle = p.c;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, 7);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

export function drawToast(ctx: CanvasRenderingContext2D, game: Game): void {
  const td = game.toastData;
  if (!td) return;
  td.t += 1 / 60;
  if (td.t > td.dur) {
    game.toastData = null;
    return;
  }
  const a = Math.min(1, Math.min(td.t * 4, (td.dur - td.t) * 3));
  ctx.save();
  ctx.globalAlpha = a;
  ctx.font = 'bold 17px "Segoe UI",sans-serif';
  const w = ctx.measureText(td.s).width + 36;
  ctx.fillStyle = 'rgba(15,15,30,.82)';
  rrect(ctx, W / 2 - w / 2, 58, w, 36, 10);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,.25)';
  ctx.lineWidth = 1.5;
  rrect(ctx, W / 2 - w / 2, 58, w, 36, 10);
  ctx.stroke();
  ctx.fillStyle = '#ffe9a8';
  ctx.textAlign = 'center';
  ctx.fillText(td.s, W / 2, 82);
  ctx.restore();
}
