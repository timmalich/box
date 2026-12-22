import type { Page } from '@playwright/test';

/** Evaluate an expression against the game (exposed as g). */
export async function ev<T = unknown>(page: Page, expr: string): Promise<T> {
  return (await page.evaluate(`(() => { const g = window.__box.game; return (${expr}); })()`)) as T;
}

export function collectErrors(page: Page, label = 'page'): string[] {
  const errors: string[] = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(`${label} console: ${msg.text()}`);
  });
  page.on('pageerror', (err) => errors.push(`${label} pageerror: ${err.message}`));
  return errors;
}

export async function waitUntil(
  page: Page,
  expr: string,
  timeoutSec = 10,
  msg?: string,
): Promise<void> {
  try {
    await page.waitForFunction(
      `(() => { const g = window.__box.game; return (${expr}); })()`,
      undefined,
      { timeout: timeoutSec * 1000 },
    );
  } catch (err) {
    const state = await ev(page, `({
      mode: g.mode, level: g.level,
      box: { x: g.box.x, y: g.box.y, lives: g.box.lives, inv: g.box.inv },
      l1: g.l1.stage, l2: g.l2.phase,
      l3: g.l3 ? { area: g.l3.area, phase: g.l3.phase, rescuePhase: g.l3.rescuePhase, worldPhase: g.l3.worldPhase } : null
    })`);
    throw new Error(
      `timeout ${timeoutSec}s waiting for: ${msg || expr}\nstate=${JSON.stringify(state)}\n${String(err)}`,
    );
  }
}

export async function moveTo(
  page: Page,
  target: number,
  tol = 6,
  timeoutMs = 9000,
): Promise<void> {
  let key: string | null = null;
  const t0 = Date.now();
  while (Date.now() - t0 < timeoutMs) {
    const cx = await ev<number>(page, 'g.box.x + g.box.w / 2');
    const d = target - cx;
    if (Math.abs(d) <= tol) {
      if (key) await page.keyboard.up(key);
      return;
    }
    const want = d > 0 ? 'ArrowRight' : 'ArrowLeft';
    if (key !== want) {
      if (key) await page.keyboard.up(key);
      await page.keyboard.down(want);
      key = want;
    }
    await page.waitForTimeout(8);
  }
  if (key) await page.keyboard.up(key);
  const cx = await ev<number>(page, 'g.box.x + g.box.w / 2');
  throw new Error(`moveTo(${target}) failed; cx=${cx}`);
}

export async function face(page: Page, direction: 1 | -1): Promise<void> {
  const key = direction > 0 ? 'ArrowRight' : 'ArrowLeft';
  await page.keyboard.down(key);
  await page.waitForTimeout(35);
  await page.keyboard.up(key);
}

export async function releaseAll(page: Page): Promise<void> {
  for (const key of ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' ']) {
    await page.keyboard.up(key);
  }
}
