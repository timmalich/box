import { expect, test } from '@playwright/test';
import { collectErrors, ev, waitUntil } from './helpers.js';

test('intro screen starts Level 1 with Space and has no console errors', async ({ page }) => {
  const errors = collectErrors(page);
  await page.goto('/');
  await page.waitForTimeout(250);
  await expect(page).toHaveTitle(/Box/);
  await expect(page.locator('#cv')).toBeVisible();
  expect(await ev(page, 'g.mode')).toBe('intro');
  expect(await ev(page, 'g.level')).toBe(1);

  await page.keyboard.press('Space');
  await waitUntil(page, "g.mode==='playing' && g.level===1");
  expect(await ev(page, 'g.l1.stage')).toBe('go');
  expect(await ev(page, 'g.box.lives')).toBe(3);
  expect(errors).toEqual([]);
});

test('URL params jump directly to Level 2 and Level 3 areas', async ({ page }) => {
  const errors = collectErrors(page);

  await page.goto('/?level=2');
  await waitUntil(page, "g.mode==='playing' && g.level===2");
  expect(await ev(page, 'g.l2.phase')).toBe('jump');
  expect(await ev(page, 'g.box.fat')).toBe(true);
  expect(await ev(page, 'g.box.scale')).toBeCloseTo(1.1);

  await page.goto('/?level=3&area=house');
  await waitUntil(page, "g.mode==='playing' && g.level===3 && g.l3.area==='house'");
  expect(await ev(page, 'g.l3.phase')).toBe('heart');
  expect(await ev(page, 'g.box.ninja')).toBe(true);
  expect(await ev(page, 'g.box.hasSword')).toBe(true);

  await page.goto('/?level=3&area=cave');
  await waitUntil(page, "g.mode==='playing' && g.level===3 && g.l3.area==='cave'");
  expect(await ev(page, 'g.l3.caveChests.length')).toBe(2);
  expect(await ev(page, 'g.l3.jj.hp')).toBe(10);
  expect(await ev(page, 'g.l3.ladder')).toBeNull();

  await page.goto('/?level=3&area=world');
  await waitUntil(page, "g.mode==='playing' && g.level===3 && g.l3.area==='world'");
  expect(await ev(page, 'g.l3.worldPhase')).toBe('castle');
  expect(await ev(page, 'g.l3.slimes.length')).toBe(3);
  expect(await ev(page, "g.l3.slimes.every(e=>e.kind==='runner')")).toBe(true);
  expect(await ev(page, 'g.box.x')).toBe(60);
  expect(errors).toEqual([]);
});

test('in-page debug API can jump between levels and areas', async ({ page }) => {
  const errors = collectErrors(page);
  await page.goto('/');
  await page.waitForTimeout(150);

  await page.evaluate("window.__box.jumpToLevel(2)");
  await waitUntil(page, "g.mode==='playing' && g.level===2");
  expect(await ev(page, 'g.l2.phase')).toBe('jump');

  await page.evaluate("window.__box.jumpToLevel(3, { area: 'cave' })");
  await waitUntil(page, "g.level===3 && g.l3.area==='cave'");
  expect(await ev(page, 'g.l3.hasTotem')).toBe(false);
  expect(await ev(page, 'g.l3.jj.hp')).toBe(10);

  await page.evaluate("window.__box.jumpToLevel(3, { area: 'world' })");
  await waitUntil(page, "g.l3.area==='world'");
  expect(await ev(page, 'g.l3.worldPhase')).toBe('castle');

  await page.evaluate('window.__box.advance(5)');
  expect(await ev(page, 'g.l3.t')).toBeGreaterThanOrEqual(5);
  expect(errors).toEqual([]);
});
