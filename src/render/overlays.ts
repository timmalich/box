import type { Game } from '../game/types.js';
import { H, W } from '../config.js';
import { newBox } from '../core/box.js';
import { drawBox } from './box.js';

function dim(ctx: CanvasRenderingContext2D, a: number): void {
  ctx.fillStyle = `rgba(10,10,25,${a})`;
  ctx.fillRect(0, 0, W, H);
}

export function drawIntro(ctx: CanvasRenderingContext2D, game: Game): void {
  const t = game.stateT;
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#1b1e4b');
  g.addColorStop(1, '#5a3d7a');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(255,255,255,.7)';
  for (let i = 0; i < 40; i++) {
    const sx = (i * 97 + 31) % W;
    const sy = (i * 53 + 11) % H;
    ctx.globalAlpha = 0.3 + 0.5 * Math.abs(Math.sin(i * 1.7 + t * 0.04));
    ctx.fillRect(sx, sy, 2, 2);
  }
  ctx.globalAlpha = 1;
  /* Ground */
  ctx.fillStyle = '#3c6431';
  ctx.fillRect(0, H - 60, W, 60);
  /* Box as preview */
  const b0 = newBox(0, 0);
  b0.fat = true;
  b0.walkT = t * 0.1;
  b0.vx = 1;
  ctx.save();
  ctx.translate(W / 2 - 13 * 1.5, H - 60 - 30 * 1.5);
  ctx.scale(1.5, 1.5);
  drawBox(ctx, b0);
  ctx.restore();
  /* Title */
  ctx.textAlign = 'center';
  ctx.font = 'bold 74px "Segoe UI",sans-serif';
  ctx.fillStyle = '#00000055';
  ctx.fillText('B O X', W / 2 + 4, 164);
  ctx.fillStyle = '#ffc93c';
  ctx.fillText('B O X', W / 2, 160);
  ctx.font = 'bold 22px "Segoe UI",sans-serif';
  ctx.fillStyle = '#ffe9a8';
  ctx.fillText('Ein Würfels-Abenteuer in drei Leveln', W / 2, 200);
  ctx.font = '16px "Segoe UI",sans-serif';
  ctx.fillStyle = '#cfd6ff';
  ctx.fillText('← →  Laufen      ↑ / Leertaste  Springen & Aktionen', W / 2, 250);
  ctx.fillText('Auf Schleime springen, Truhen öffnen, sich verwandeln!', W / 2, 278);
  if (Math.floor(t / 30) % 2 === 0) {
    ctx.font = 'bold 24px "Segoe UI",sans-serif';
    ctx.fillStyle = '#9dff6a';
    ctx.fillText('Drücke LEERTASTE zum Starten', W / 2, 340);
  }
}

export function drawPortal1Overlay(ctx: CanvasRenderingContext2D, game: Game): void {
  dim(ctx, Math.min(0.75, (game.stateT / 40) * 0.75));
  if (game.stateT > 20) {
    ctx.textAlign = 'center';
    ctx.font = 'bold 44px "Segoe UI",sans-serif';
    ctx.fillStyle = '#ffe066';
    ctx.fillText('Level 1 geschafft!', W / 2, H / 2 - 20);
    ctx.font = 'bold 20px "Segoe UI",sans-serif';
    ctx.fillStyle = '#cfd6ff';
    ctx.fillText('Level 2: Fat-Box wird Ninja-Box …', W / 2, H / 2 + 22);
  }
}

export function drawPortal2Overlay(ctx: CanvasRenderingContext2D, game: Game): void {
  dim(ctx, Math.min(0.75, (game.stateT / 40) * 0.75));
  if (game.stateT > 20) {
    ctx.textAlign = 'center';
    ctx.font = 'bold 44px "Segoe UI",sans-serif';
    ctx.fillStyle = '#ffe066';
    ctx.fillText('Level 2 geschafft!', W / 2, H / 2 - 20);
    ctx.font = 'bold 20px "Segoe UI",sans-serif';
    ctx.fillStyle = '#cfd6ff';
    ctx.fillText('Level 3: Klotzi wird gerettet …', W / 2, H / 2 + 22);
  }
}

export function drawDeadOverlay(ctx: CanvasRenderingContext2D, game: Game): void {
  dim(ctx, 0.7);
  ctx.textAlign = 'center';
  ctx.font = 'bold 46px "Segoe UI",sans-serif';
  ctx.fillStyle = '#ff5b6e';
  ctx.fillText('Oje! Box ist erledigt …', W / 2, H / 2 - 30);
  ctx.font = 'bold 20px "Segoe UI",sans-serif';
  ctx.fillStyle = '#fff';
  if (game.stateT > 30 && Math.floor(game.stateT / 30) % 2 === 0) {
    ctx.fillText(`Leertaste = Level ${game.level === 3 ? 3 : 2} nochmal von vorn`, W / 2, H / 2 + 20);
  }
}

export function drawWinOverlay(ctx: CanvasRenderingContext2D, game: Game): void {
  dim(ctx, 0.65);
  ctx.textAlign = 'center';
  ctx.font = 'bold 50px "Segoe UI",sans-serif';
  ctx.fillStyle = '#ffe066';
  ctx.fillText('Geschafft!', W / 2, H / 2 - 60);
  ctx.font = 'bold 24px "Segoe UI",sans-serif';
  ctx.fillStyle = '#fff';
  ctx.fillText(`Level ${game.level} gemeistert – Box ist die Ninja-Legende!`, W / 2, H / 2 - 10);
  ctx.font = '17px "Segoe UI",sans-serif';
  ctx.fillStyle = '#9be07e';
  ctx.fillText('Danke fürs Spielen! 🎉', W / 2, H / 2 + 30);
  if (game.stateT > 40 && Math.floor(game.stateT / 30) % 2 === 0) {
    ctx.font = 'bold 20px "Segoe UI",sans-serif';
    ctx.fillStyle = '#cfd6ff';
    ctx.fillText('R = nochmal von vorn', W / 2, H / 2 + 70);
  }
}

/* Helper for scenes that want the same dimming. */
export function dimScreen(ctx: CanvasRenderingContext2D, a: number): void {
  dim(ctx, a);
}
