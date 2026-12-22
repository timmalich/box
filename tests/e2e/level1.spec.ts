import { expect, test } from '@playwright/test';
import { collectErrors, ev, moveTo, waitUntil } from './helpers.js';

test('full Level 1 playthrough reaches Level 2', async ({ page }) => {
  const errors = collectErrors(page);
  await page.goto('/');
  await page.waitForTimeout(250);
  await page.keyboard.press('Space');
  await waitUntil(page, "g.mode==='playing' && g.level===1");

  // Climb the ladder.
  await moveTo(page, 313, 4);
  await page.keyboard.down('ArrowUp');
  await waitUntil(page, 'g.box.y + g.box.h === g.l1.plat.y', 5, 'climb ladder');
  await page.keyboard.up('ArrowUp');

  // Jump onto the slime ball until it is squashed.
  await moveTo(page, 558, 4);
  await page.keyboard.press('ArrowUp');
  await waitUntil(page, "g.l1.stage==='squash'", 5, 'squash ball');

  // Walk to the risen chest and open it.
  await moveTo(page, 630, 4);
  await waitUntil(page, "g.l1.stage==='chest'", 5, 'chest stage');
  await page.keyboard.press('Space');
  await waitUntil(page, "g.l1.stage==='mask'", 3, 'mask');
  await waitUntil(page, "g.l1.stage==='fat'", 5, 'fat box');
  expect(await ev(page, 'g.box.fat')).toBe(true);
  expect(await ev(page, 'g.box.scale')).toBeCloseTo(1.1);

  // Walk into the portal.
  await waitUntil(page, 'g.l1.portal.on>=1', 5, 'portal on');
  await page.keyboard.down('ArrowRight');
  await waitUntil(page, "g.mode==='portal1'", 5, 'portal1');
  await page.keyboard.up('ArrowRight');

  // Portal transition enters Level 2.
  await waitUntil(page, "g.mode==='playing' && g.level===2", 6, 'level 2');
  expect(await ev(page, 'g.l2.phase')).toBe('jump');
  expect(await ev(page, 'g.box.fat')).toBe(true);
  expect(await ev(page, 'g.box.scale')).toBeCloseTo(1.1);
  expect(await ev(page, 'g.box.lives')).toBe(3);
  expect(errors).toEqual([]);
});
