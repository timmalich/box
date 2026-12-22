import type { Game } from '../game/types.js';
import { rrect, txt } from './primitives.js';
import { drawHeart } from './objects.js';

export function drawHUD(ctx: CanvasRenderingContext2D, game: Game): void {
  const box = game.box;
  ctx.save();
  ctx.font = 'bold 16px "Segoe UI",sans-serif';
  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(10,10,25,.55)';
  const hudW = game.level === 1 ? 120 : game.level === 2 ? 330 : 700;
  rrect(ctx, 12, 12, hudW, 32, 9);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.fillText(
    game.level === 1
      ? 'Level 1 · Die Leiter'
      : game.level === 2
        ? 'Level 2 · Ninja-Box'
        : 'Level 3 · Die grüne Welt',
    24,
    34,
  );
  if (game.level === 2) {
    /* Lives as hearts */
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = i < box.lives ? '#ff5b6e' : 'rgba(255,255,255,.2)';
      const hx = 190 + i * 24;
      const hy = 22;
      ctx.beginPath();
      ctx.moveTo(hx, hy + 5);
      ctx.bezierCurveTo(hx - 8, hy - 3, hx - 2, hy - 9, hx, hy - 3);
      ctx.bezierCurveTo(hx + 2, hy - 9, hx + 8, hy - 3, hx, hy + 5);
      ctx.fill();
    }
    /* Sword indicator */
    if (box.hasSword) {
      ctx.fillStyle = '#cfe8ff';
      ctx.fillRect(272, 18, 3, 16);
      ctx.fillStyle = '#ffd23f';
      ctx.fillRect(268, 32, 11, 3);
      txt(ctx, 'Schwert', 288, 32, 13, '#cfe8ff');
    }
    /* Kidnap progress */
    if (game.l2.phase === 'jump') {
      const k = game.l2.enemies.filter((e) => e.kid).length;
      txt(ctx, `Schleime geschleppt: ${k}/${game.l2.enemies.length}`, 300, 32, 13, '#9be07e');
    }
  } else if (game.level === 3 && game.l3) {
    const L3 = game.l3;
    /* Lives as hearts (display up to 5) */
    for (let i = 0; i < 5; i++) {
      drawHeart(ctx, 238 + i * 22, 24, 7, i < box.lives ? '#ff5b6e' : 'rgba(255,255,255,.2)');
    }
    /* Shuriken stars */
    txt(ctx, `✦ ${L3.stars}`, 356, 33, 14, '#ffe066');
    /* Coins */
    txt(ctx, `● ${L3.coins}`, 418, 33, 14, '#ffd23f');
    /* Totem */
    if (L3.hasTotem) {
      txt(
        ctx,
        L3.totemUsed ? 'Totem (weg)' : 'Totem ✓',
        478,
        33,
        13,
        L3.totemUsed ? 'rgba(255,255,255,.4)' : '#7cf7d4',
      );
    }
    /* Hunger bar (world area) */
    if (L3.area === 'world') {
      const hg = Math.min(1, L3.hunger / 170);
      ctx.fillStyle = 'rgba(255,255,255,.18)';
      rrect(ctx, 585, 18, 100, 10, 5);
      ctx.fill();
      ctx.fillStyle = hg >= 1 ? '#ff5b6e' : '#ffb84d';
      rrect(ctx, 585, 18, Math.max(2, 100 * hg), 10, 5);
      ctx.fill();
      txt(ctx, 'Hunger', 585, 42, 11, '#ffe9a8');
    }
  }
  ctx.restore();
}
