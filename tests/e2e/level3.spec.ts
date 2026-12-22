import { expect, test } from '@playwright/test';
import { collectErrors, ev, face, moveTo, waitUntil } from './helpers.js';

test('full Level 3 playthrough with INV checks and win/restart', async ({ page }) => {
  test.setTimeout(150_000);
  const errors = collectErrors(page);
  await page.goto('/?level=3');
  await waitUntil(page, "g.mode==='playing' && g.level===3 && g.l3.area==='house'");
  expect(await ev(page, "g.l3.phase==='heart' && g.box.lives===3")).toBe(true);
  expect(await ev(page, 'g.box.ninja && g.box.hasSword && g.box.w===28 && g.box.h===46')).toBe(true);

  // 1. Heart pickup -> 4 lives, punch slime appears.
  await moveTo(page, 150, 8);
  await waitUntil(page, "g.l3.phase==='punch' && g.box.lives===4", 3);
  expect(
    await ev(
      page,
      '!!g.l3.punch && g.l3.punch.hp===2 && g.l3.punch.w===30 && g.l3.punch.h===26',
    ),
  ).toBe(true);

  // 2. Defeat the punch slime with two sword swings.
  await moveTo(page, 600, 10);
  await waitUntil(
    page,
    'g.l3.punch && Math.abs((g.l3.punch.x+g.l3.punch.w/2)-(g.box.x+g.box.w/2))<47',
    8,
    'punch approaches',
  );
  await page.waitForTimeout(120);
  expect(await ev(page, 'g.box.facing>0')).toBe(true);
  await page.keyboard.press('Space');
  await page.waitForTimeout(180);
  expect(await ev(page, 'g.l3.punch.hp')).toBe(1);
  await page.keyboard.press('Space');
  await page.waitForTimeout(220);
  await waitUntil(page, "g.l3.phase==='house' && !!g.l3.house && g.l3.punch.dead", 3);

  // 3. Sleep at the house -> rescue cry.
  await moveTo(page, 675, 8);
  await waitUntil(page, "g.l3.phase==='rescue' && g.l3.slimes.length===3", 7);

  // 4. Rescue fight: chaser + two floaters.
  expect(await ev(page, 'g.box.facing>0')).toBe(true);
  {
    const t0 = Date.now();
    let dead = false;
    while (Date.now() - t0 < 4000) {
      await page.keyboard.press('Space');
      await page.waitForTimeout(85);
      if (await ev(page, 'g.l3.slimes[0].dead')) {
        dead = true;
        break;
      }
    }
    expect(dead).toBe(true);
  }
  await moveTo(page, 836, 6);
  if (await ev(page, 'g.box.facing<0')) await face(page, 1);
  {
    const t0 = Date.now();
    while (Date.now() - t0 < 2000) {
      await page.keyboard.press('Space');
      await page.waitForTimeout(110);
      if (await ev(page, 'g.l3.slimes.find(e=>e.x>850&&e.x<880).dead')) break;
    }
  }
  expect(await ev(page, 'g.l3.slimes.find(e=>e.x>850&&e.x<880).dead')).toBe(true);

  await moveTo(page, 880, 6);
  if (await ev(page, 'g.box.facing<0')) await face(page, 1);
  {
    const t0 = Date.now();
    while (Date.now() - t0 < 2000) {
      await page.keyboard.press('Space');
      await page.waitForTimeout(110);
      if (await ev(page, 'g.l3.slimes.find(e=>e.x>880).dead')) break;
    }
  }
  expect(await ev(page, 'g.l3.slimes.find(e=>e.x>880).dead')).toBe(true);
  await waitUntil(page, 'g.l3.rescuePhase===2 && g.l3.boxSaved>=1', 2);

  // 5. Second heart -> 5 lives; enter the cave.
  const livesBeforeHeart = await ev<number>(page, 'g.box.lives');
  await moveTo(page, 100, 8);
  await waitUntil(page, 'g.l3.rescuePhase===3', 2);
  expect(await ev<number>(page, 'g.box.lives')).toBe(Math.min(5, livesBeforeHeart + 1));
  await moveTo(page, 842, 8);
  await waitUntil(page, "g.l3.area==='cave'", 2);
  expect(await ev(page, 'g.l3.caveChests.length===2 && !!g.l3.jj && g.l3.jj.hp===10')).toBe(
    true,
  );

  // 6. Cave chests.
  await moveTo(page, 600, 8);
  await waitUntil(
    page,
    "g.l3.caveChests.find(c=>c.kind==='totem').opened && g.l3.hasTotem",
    2,
  );
  expect(await ev(page, 'g.l3.stars')).toBe(0);
  await moveTo(page, 180, 8);
  await waitUntil(
    page,
    "g.l3.caveChests.find(c=>c.kind==='shuriken').opened && g.l3.stars===30",
    2,
  );
  await waitUntil(page, '!!g.l3.ladder', 1);

  // 7. Light wall blocks the exit.
  await moveTo(page, 850, 6, 6000);
  await waitUntil(page, 'g.l3.lightWall===1', 1.5);
  await page.keyboard.down('ArrowRight');
  await page.waitForTimeout(450);
  await page.keyboard.up('ArrowRight');
  expect(await ev(page, 'g.box.x+g.box.w<=860.5 && g.l3.lightWall===1')).toBe(true);

  // 8. Jing-Jang: 10 sword hits, one per swing.
  await moveTo(page, 666, 5);
  if (await ev(page, 'g.box.facing<0')) await face(page, 1);
  await page.waitForTimeout(80);
  const hpSeq: number[] = [await ev<number>(page, 'g.l3.jj.hp')];
  {
    const t0 = Date.now();
    let presses = 0;
    while (Date.now() - t0 < 6000) {
      if (await ev(page, 'g.l3.jjFree')) break;
      await page.keyboard.press('Space');
      presses++;
      await page.waitForTimeout(140);
      hpSeq.push(await ev<number>(page, 'g.l3.jj ? g.l3.jj.hp : 0'));
      if (presses > 16) break;
    }
    expect(presses).toBeLessThanOrEqual(12);
  }
  await waitUntil(page, 'g.l3.jjFree===true && g.l3.jj.dead===true', 2);
  expect(hpSeq[0]).toBe(10);
  for (let i = 0; i < hpSeq.length - 1; i++) {
    expect([0, 1]).toContain(hpSeq[i] - hpSeq[i + 1]);
  }

  // Keep Jing-Jang's help shots from interfering with the isolated INV sword/stomp check.
  await page.evaluate(`(() => {
    const L3 = window.__box.game.l3;
    L3.jj.shootT = -100000;
    L3.jjShots.length = 0;
  })()`);

  // 9. Special slimes: 10 x 2 hits, including INV-STOMP/SWORD and INV-SHURIKEN.
  await moveTo(page, 480, 8);
  let invMeleeDone = false;
  let invStarDone = false;
  let invStarChecked = false;
  const t0 = Date.now();
  while (Date.now() - t0 < 45000) {
    if (await ev(page, 'g.l3.specialsKilled>=10')) break;
    const alive = await ev<Array<{ i: number; x: number; hp: number; dead: boolean }>>(
      page,
      'g.l3.specials.map((e,i)=>({i:i,x:e.x,hp:e.hp,dead:e.dead})).filter(o=>!o.dead)',
    );
    if (alive.length === 0) {
      await page.waitForTimeout(40);
      continue;
    }
    const tgt = alive[0];
    const idx = tgt.i;
    const left = tgt.x < 480;

    if (!invMeleeDone) {
      await page.evaluate('window.__box.game.box.inv = 600');
      if (left) {
        await moveTo(page, 52, 4);
        if (await ev(page, 'g.box.facing>0')) await face(page, -1);
      } else {
        await moveTo(page, 810, 4);
        if (await ev(page, 'g.box.facing<0')) await face(page, 1);
      }
      const invBefore = await ev<number>(page, 'g.box.inv');
      await page.keyboard.press('Space');
      await page.waitForTimeout(160);
      const invAfter = await ev<number>(page, 'g.box.inv');
      const st = await ev<{ hp: number; dead: boolean }>(
        page,
        `({hp:g.l3.specials[${idx}].hp, dead:g.l3.specials[${idx}].dead})`,
      );
      expect(invBefore).toBeGreaterThan(0);
      expect(invAfter).toBeGreaterThan(0);
      expect(st.hp).toBe(1);
      expect(st.dead).toBe(false);
      await page.keyboard.down('ArrowUp');
      await page.waitForTimeout(60);
      await page.keyboard.up('ArrowUp');
      await waitUntil(page, `g.l3.specials[${idx}].dead`, 1.6, 'stomp special');
      expect(await ev(page, 'g.box.inv>0')).toBe(true);
      invMeleeDone = true;
      await page.evaluate(`(() => {
        const L3 = window.__box.game.l3;
        L3.jj.shootT = 0;
        L3.jjShots.length = 0;
      })()`);
      continue;
    }

    // Ranged shuriken kill from the centre.
    await moveTo(page, 480, 8);
    if (!invStarDone) {
      await page.evaluate('window.__box.game.box.inv = 260');
      invStarDone = true;
    }
    if (left) {
      if (await ev(page, 'g.box.facing>0')) await face(page, -1);
    } else if (await ev(page, 'g.box.facing<0')) {
      await face(page, 1);
    }
    await page.keyboard.press('x');
    await page.waitForTimeout(70);
    await page.keyboard.press('x');
    let killed = false;
    {
      const t1 = Date.now();
      while (Date.now() - t1 < 2000) {
        if (await ev(page, `g.l3.specials[${idx}].dead`)) {
          killed = true;
          break;
        }
        await page.waitForTimeout(30);
      }
    }
    if (!killed) {
      // Fallback: finish in melee.
      await page.evaluate('window.__box.game.box.inv = 300');
      if (left) {
        await moveTo(page, 75, 5);
        if (await ev(page, 'g.box.facing>0')) await face(page, -1);
      } else {
        await moveTo(page, 790, 5);
        if (await ev(page, 'g.box.facing<0')) await face(page, 1);
      }
      const t1 = Date.now();
      while (Date.now() - t1 < 2000 && !(await ev(page, `g.l3.specials[${idx}].dead`))) {
        await page.keyboard.press('Space');
        await page.waitForTimeout(160);
      }
    }
    expect(await ev(page, `g.l3.specials[${idx}].dead`)).toBe(true);
    if (invStarDone && !invStarChecked) {
      expect(await ev(page, 'g.box.inv>0')).toBe(true);
      invStarChecked = true;
    }
    await page.waitForTimeout(30);
  }
  expect(await ev(page, 'g.l3.specialsKilled>=10')).toBe(true);
  expect(await ev(page, 'g.l3.specials.length===10 && g.l3.specialsSpawned===10')).toBe(true);

  // 10. Ladder descent -> green world.
  await moveTo(page, 624, 6);
  await page.keyboard.down('ArrowDown');
  await page.waitForTimeout(220);
  await page.keyboard.up('ArrowDown');
  await waitUntil(page, "g.l3.area==='world'", 2);
  expect(
    await ev(
      page,
      "g.l3.worldPhase==='castle' && g.l3.slimes.length===3 && g.l3.slimes.every(e=>e.kind==='runner') && g.box.x===60",
    ),
  ).toBe(true);

  // 11. Castle runners.
  await page.waitForTimeout(50);
  await page.evaluate('window.__box.game.box.inv = 3000');
  await face(page, 1);
  {
    const t1 = Date.now();
    let done = false;
    while (Date.now() - t1 < 14000) {
      await page.keyboard.press('Space');
      await page.waitForTimeout(90);
      if (await ev(page, "g.l3.worldPhase==='merchant'")) {
        done = true;
        break;
      }
    }
    expect(done).toBe(true);
  }

  // 12. Merchant gives 100 coins.
  await waitUntil(page, 'g.l3.coins===100', 5, 'merchant 100 coins');

  // 13. Hunger -> apple -> new heart.
  await moveTo(page, 190, 8);
  await waitUntil(page, 'g.l3.hunger>=170 && g.l3.hungerWarned===true', 15, 'hunger full');
  const livesBeforeApple = await ev<number>(page, 'g.box.lives');
  await page.keyboard.press('Space');
  await page.waitForTimeout(170);
  expect(await ev(page, 'g.l3.appleGot===0')).toBe(true);
  await page.keyboard.press('Space');
  await page.waitForTimeout(170);
  expect(await ev(page, 'g.l3.appleGot===1 && g.l3.hunger===0')).toBe(true);
  expect(await ev<number>(page, 'g.box.lives')).toBe(Math.min(5, livesBeforeApple + 1));
  expect(await ev(page, 'g.l3.ladder===null')).toBe(true);

  // 14. Portal appears, enter, win, R restarts Level 1.
  await waitUntil(
    page,
    "!!g.l3.portal && g.l3.portal.on>=1 && g.l3.worldPhase==='portal'",
    5,
    'portal ready',
  );
  await page.keyboard.down('ArrowRight');
  await waitUntil(page, "g.mode==='win3'", 5, 'win3');
  await page.keyboard.up('ArrowRight');
  await page.waitForTimeout(1400);
  await page.keyboard.press('r');
  await waitUntil(page, "g.mode==='playing' && g.level===1", 2, 'restart after win3');

  const seen = (await ev<string[]>(page, 'g.toastLog')).join('\n');
  const required = [
    'Neues Leben',
    'Schleim ist geschlagen',
    'HILFE',
    'befreit',
    'Noch ein Herz',
    'Gruselige Geräusche',
    'Wurfsterne',
    'Totem',
    'Treppen',
    'Lichtwall',
    'Jing-Jang',
    'Hunger',
    'Apfelbaum',
    'Händler',
    '100 Münzen',
    'Portal',
  ];
  const missing = required.filter((s) => !seen.includes(s));
  expect(missing).toEqual([]);
  expect(errors).toEqual([]);
});

test('totem revives once, then death restarts Level 3', async ({ page }) => {
  const errors = collectErrors(page);
  await page.goto('/?level=3&area=world');
  await waitUntil(page, "g.mode==='playing' && g.level===3 && g.l3.area==='world'");

  await page.evaluate(`(() => {
    const g = window.__box.game;
    g.l3.hasTotem = true;
    g.l3.totemUsed = false;
    g.box.lives = 1;
    g.box.inv = 0;
    const r = g.l3.slimes[0];
    g.box.x = r.x + 2;
    g.box.y = 492 - g.box.h;
    g.box.vx = 0;
    g.box.vy = 0;
  })()`);
  await waitUntil(
    page,
    "g.l3.totemUsed===true && g.box.lives===2 && g.box.inv>0 && g.mode==='playing'",
    2,
    'totem revive',
  );
  const toasts = (await ev<string[]>(page, 'g.toastLog')).join('\n');
  expect(toasts).toContain('Wiederbeleben-Totem');

  await page.evaluate(`(() => {
    const g = window.__box.game;
    g.l3.totemUsed = true;
    g.box.lives = 1;
    g.box.inv = 0;
    const r = g.l3.slimes[0];
    g.box.x = r.x;
    g.box.y = 492 - g.box.h;
    g.box.vx = 0;
    g.box.vy = 0;
  })()`);
  await waitUntil(page, "g.mode==='dead'", 2, 'death without totem');

  await page.waitForTimeout(800);
  await page.keyboard.press('Space');
  await waitUntil(
    page,
    "g.mode==='playing' && g.level===3 && g.l3.area==='house' && g.l3.phase==='heart'",
    2,
    'restart Level 3',
  );
  expect(await ev(page, 'g.box.lives')).toBe(3);
  expect(await ev(page, 'g.l3.hasTotem')).toBe(false);
  expect(errors).toEqual([]);
});
