import type { Game } from '../../game/types.js';
import { GROUND, H, W } from '../../config.js';
import { drawParts, drawToast } from '../../core/effects.js';
import { drawBox } from '../../render/box.js';
import { circle, rrect, txt } from '../../render/primitives.js';
import { drawHUD } from '../../render/hud.js';
import { drawHouseExtras } from './sceneHouse.js';
import { drawCaveExtras } from './sceneCave.js';
import { drawWorldDecoration, drawWorldExtras } from './sceneWorld.js';
import { drawActors } from './sceneActors.js';

/* ---------------- Scene Level 3 ---------------- */
export function drawScene3(ctx: CanvasRenderingContext2D, game: Game): void {
  const L3 = game.l3!;
  const a = L3.area;
  /* Backdrop depends on area */
  let skyTop: string;
  let skyBot: string;
  let groundFill: string;
  if (a === 'world') {
    skyTop = '#ffd9a0';
    skyBot = '#ffeecb';
    groundFill = '#7bc268';
  } else if (a === 'cave') {
    skyTop = '#191527';
    skyBot = '#2b2440';
    groundFill = '#3a2f52';
  } else {
    skyTop = '#8fd8f8';
    skyBot = '#eaf7ff';
    groundFill = '#7bc268';
  }
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, skyTop);
  g.addColorStop(1, skyBot);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  if (a === 'world') {
    /* Evening sun + hills */
    ctx.fillStyle = '#ffb84d';
    circle(ctx, 840, 90, 40);
    ctx.fillStyle = 'rgba(255,184,77,.25)';
    circle(ctx, 840, 90, 58);
    ctx.fillStyle = '#9fd67f';
    ctx.beginPath();
    ctx.ellipse(150, GROUND + 30, 280, 110, 0, 0, 7);
    ctx.fill();
    ctx.fillStyle = '#8bc46c';
    ctx.beginPath();
    ctx.ellipse(520, GROUND + 40, 320, 120, 0, 0, 7);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(880, GROUND + 30, 260, 100, 0, 0, 7);
    ctx.fill();
  } else if (a === 'cave') {
    /* Stalactites */
    ctx.fillStyle = '#241d38';
    for (let i = 0; i < 9; i++) {
      const sx = i * 115 + 20;
      ctx.beginPath();
      ctx.moveTo(sx, 0);
      ctx.lineTo(sx + 30, 60 + (i % 3) * 22);
      ctx.lineTo(sx + 60, 0);
      ctx.closePath();
      ctx.fill();
    }
    /* Glowing crystals */
    const cr = 0.5 + 0.3 * Math.sin(L3.t * 0.06);
    ctx.fillStyle = `rgba(120,255,170,${cr})`;
    for (let i = 0; i < 5; i++) {
      const cxx = 90 + i * 190;
      const cyy = GROUND - 40 - (i % 2) * 22;
      ctx.beginPath();
      ctx.moveTo(cxx, cyy);
      ctx.lineTo(cxx + 8, cyy - 30);
      ctx.lineTo(cxx + 16, cyy);
      ctx.closePath();
      ctx.fill();
    }
  } else {
    /* Day sky, sun, clouds */
    ctx.fillStyle = '#ffe066';
    circle(ctx, 850, 80, 36);
    ctx.fillStyle = 'rgba(255,224,102,.3)';
    circle(ctx, 850, 80, 50);
    ctx.fillStyle = 'rgba(255,255,255,.85)';
    for (let i = 0; i < 3; i++) {
      const cx = ((L3.t * 0.3 + i * 340) % (W + 160)) - 80;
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
    ctx.ellipse(620, GROUND + 50, 340, 130, 0, 0, 7);
    ctx.fill();
  }

  /* World decoration: bushes, trees, animals, other boxes */
  if (a === 'world') {
    drawWorldDecoration(ctx, game);
  }

  /* Ground */
  ctx.fillStyle = groundFill;
  ctx.fillRect(0, GROUND, W, H - GROUND);
  ctx.fillStyle = 'rgba(0,0,0,.12)';
  ctx.fillRect(0, GROUND, W, 6);

  /* Area platforms (solids) */
  for (const p of L3.solids) {
    ctx.fillStyle = a === 'cave' ? '#4a3c66' : '#8a6a45';
    rrect(ctx, p.x, p.y, p.w, p.h, 4);
    ctx.fill();
    ctx.fillStyle = a === 'world' ? '#57b957' : a === 'cave' ? '#6a58a0' : '#a9855a';
    ctx.fillRect(p.x, p.y, p.w, 3);
  }

  if (a === 'house') {
    drawHouseExtras(ctx, game);
  } else if (a === 'cave') {
    drawCaveExtras(ctx, game);
  } else if (a === 'world') {
    drawWorldExtras(ctx, game);
  }

  drawActors(ctx, game);

  drawBox(ctx, game.box);
  drawParts(ctx, game);

  /* Area hint */
  if (a === 'cave') {
    if (L3.jjFree && L3.specialsKilled < 10) {
      txt(
        ctx,
        `Besondere Schleime: ${L3.specialsKilled}/10 — 2 Treffer nötig!`,
        W / 2,
        36,
        15,
        'rgba(255,255,255,.75)',
        'center',
      );
    } else if (L3.specialsKilled >= 10 && L3.ladder) {
      txt(ctx, 'Leiter frei! Drücke ↓ an der Leiter.', W / 2, 36, 15, '#ffe066', 'center');
    } else {
      txt(ctx, 'Höhlenkammer — suche die Truhen', W / 2, 36, 15, 'rgba(255,255,255,.6)', 'center');
    }
  }
  if (a === 'house') txt(ctx, 'Haustür — Klotzi wartet', W / 2, 36, 15, 'rgba(60,80,40,.7)', 'center');
  if (a === 'world') txt(ctx, 'Welt — Hunger, Apfel, Festung', W / 2, 36, 15, 'rgba(90,70,30,.7)', 'center');

  drawToast(ctx, game);
  drawHUD(ctx, game);
}
