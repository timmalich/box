import { expect, test } from '@playwright/test';
import { collectErrors, ev, moveTo, releaseAll, waitUntil } from './helpers.js';

test('Level 2 ladder -> sword -> tree -> chest -> ninja -> fight -> portal -> Level 3', async ({
  page,
}) => {
  const errors = collectErrors(page);
  await page.goto('/?level=2');
  await waitUntil(page, "g.mode==='playing' && g.level===2");

  // Start from the ladder phase (jump phase is covered by unit tests).
  await page.evaluate(`(() => {
    const L2 = window.__box.game.l2;
    L2.phase = 'ladder';
    L2.ladder = { x: 80, y: 180, w: 44 };
    L2.swordPlat = { x: 30, y: 180, w: 170, h: 14 };
    L2.plats.push(L2.swordPlat);
    L2.sword = { x: 150, y: 158 };
    L2.enemies = [];
  })()`);
  await page.waitForTimeout(50);

  // Climb to the sword platform.
  await moveTo(page, 85, 4);
  await page.keyboard.down('ArrowUp');
  await waitUntil(
    page,
    "g.box.onGround && g.box.y + g.box.h <= 184 && g.l2.phase==='sword'",
    5,
    'climb ladder to sword platform',
  );
  await releaseAll(page);
  await page.waitForTimeout(400);
  await waitUntil(page, 'g.box.onGround && g.box.y===150 && g.box.vy===0', 4, 'settle');

  // Pick up the sword.
  await moveTo(page, 150, 4);
  await page.waitForTimeout(100);
  await page.keyboard.press('Space');
  await waitUntil(page, "g.l2.phase==='tree' && g.box.hasSword", 3, 'pick sword');

  // Drop back to the ground and hit the tree three times.
  await page.keyboard.down('ArrowRight');
  await waitUntil(page, 'g.box.onGround && g.box.y + g.box.h > 480', 4, 'drop to ground');
  await releaseAll(page);
  await moveTo(page, 445, 5);
  for (let i = 0; i < 3; i++) {
    await page.keyboard.press('Space');
    await page.waitForTimeout(150);
  }
  await waitUntil(page, 'g.l2.tree && g.l2.tree.falling', 3, 'tree falling');
  await waitUntil(page, "g.l2.phase==='chest' && !!g.l2.chest", 4, 'chest phase');

  // Open the ninja chest.
  await moveTo(page, 435, 4);
  await page.keyboard.press('Space');
  await waitUntil(page, 'g.l2.chest.opened===1', 3, 'open chest');
  await waitUntil(page, "g.l2.phase==='ninja'", 4, 'ninja');
  await waitUntil(page, "g.l2.phase==='fight'", 4, 'fight');
  await releaseAll(page);

  // Face right and defeat the fight wave (invincibility keeps the test stable).
  await page.evaluate('window.__box.game.box.inv = 5000');
  await page.keyboard.down('ArrowRight');
  await page.waitForTimeout(50);
  await page.keyboard.up('ArrowRight');
  for (let i = 0; i < 160; i++) {
    if (await ev(page, "g.mode!=='playing' || g.l2.phase==='portal'")) break;
    await page.keyboard.press('Space');
    await page.waitForTimeout(100);
  }
  await waitUntil(page, "g.mode==='playing' && g.l2.phase==='portal'", 5, 'fight cleared');
  await waitUntil(page, 'g.l2.portal && g.l2.portal.on>=1', 5, 'portal open');

  // Enter the portal -> Level 3.
  await releaseAll(page);
  await page.keyboard.down('ArrowRight');
  await waitUntil(page, "g.mode==='portal2'", 6, 'portal2');
  await releaseAll(page);
  await waitUntil(page, "g.mode==='playing' && g.level===3 && g.l3.area==='house'", 6, 'level 3');

  const toasts = (await ev<string[]>(page, 'g.toastLog')).join('\n');
  expect(toasts).toContain('Alle Schleime');
  expect(toasts).toContain('Schwert');
  expect(toasts).toContain('Der Baum fällt');
  expect(toasts).toContain('NINJA-BOX');
  expect(toasts).toContain('Alle Schleime besiegt');
  expect(await ev(page, 'g.l3.phase')).toBe('heart');
  expect(await ev(page, 'g.box.ninja')).toBe(true);
  expect(await ev(page, 'g.box.hasSword')).toBe(true);
  expect(errors).toEqual([]);
});
