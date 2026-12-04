import { test, expect } from '@playwright/test';

test('grid scrolls, expands continuously and returns without losing its position', async ({ page }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/?v=shared-grid#/ui-demo/shared-transition');
  const cards = page.locator('.demo-shared-card');
  await expect(cards).toHaveCount(6);
  const first = await cards.first().boundingBox();
  const second = await cards.nth(1).boundingBox();
  expect(second.y).toBeCloseTo(first.y, 0);
  expect(second.x).toBeGreaterThan(first.x + first.width);
  await page.mouse.move(200, 650);
  await page.mouse.wheel(0, 500);
  await expect.poll(async () => (await cards.first().boundingBox()).y).toBeLessThan(first.y);
  const original = await cards.nth(4).boundingBox();
  for (let cycle = 0; cycle < 3; cycle++) {
    await cards.nth(4).click();
    const surface = page.locator('.ui-shared-surface');
    await expect(surface).toBeAttached();
    if (cycle === 0) {
      const samples = await surface.evaluate(element => new Promise(resolve => {
        const widths = [], start = performance.now();
        function sample() {
          widths.push(element.getBoundingClientRect().width);
          if (performance.now() - start < 450) requestAnimationFrame(sample);
          else resolve(widths);
        }
        requestAnimationFrame(sample);
      }));
      expect(new Set(samples.map(width => Math.round(width))).size).toBeGreaterThan(3);
    }
    await expect(page.locator('.demo-shared-back')).toHaveCSS('opacity', '1');
    await page.locator('.demo-shared-back').click();
    await expect(page.locator('.ui-shared-viewport')).toHaveCount(0);
    expect(await cards.nth(4).boundingBox()).toEqual(original);
    await expect(cards.nth(4)).toHaveCSS('opacity', '1');
  }
  expect(errors).toEqual([]);
});

test('image switch supports text-only transitions and restoring the images', async ({ page }) => {
  await page.goto('/?theme=dark&v=shared-text#/ui-demo/shared-transition');
  const images = page.locator('.demo-shared-image');
  await expect(images).toHaveCount(6);
  const toggle = page.locator('.demo-shared-option').nth(1).locator('.ui-switch');
  await toggle.click();
  await expect(images).toHaveCount(0);
  await page.locator('.demo-shared-card').nth(1).click();
  const back = page.locator('.demo-shared-back');
  await expect(back).toHaveCSS('opacity', '1');
  await expect(images).toHaveCount(0);
  const button = await back.boundingBox();
  expect(button.x).toBeCloseTo(16, 0);
  const icon = await back.locator('.ui-icon').boundingBox();
  expect(Math.abs(icon.x + icon.width / 2 - button.x - button.width / 2)).toBeLessThan(1);
  expect(Math.abs(icon.y + icon.height / 2 - button.y - button.height / 2)).toBeLessThan(1);
  await expect.poll(async () => (await page.locator('.ui-shared-surface .demo-shared-tag').boundingBox()).y)
    .toBeGreaterThan(button.y + button.height);
  await back.click();
  await expect(page.locator('.ui-shared-viewport')).toHaveCount(0);
  await toggle.click();
  await expect(images).toHaveCount(6);
});

test('preset and custom curves change the real animation while retaining card bounds and return behavior', async ({ page }) => {
  await page.goto('/?v=shared-easing#/ui-demo/shared-transition');
  const items = page.locator('.demo-shared-enter-curve .ui-segmented-item');
  await expect(items).toHaveCount(4);
  await page.locator('.demo-shared-leave-curve .ui-segmented-item').nth(1).click();
  const midpoints = [];
  for (const preset of [0, 1, 3]) {
    await items.nth(preset).click();
    const card = page.locator('.demo-shared-card').first();
    await card.scrollIntoViewIfNeeded();
    const sourceWidth = (await card.boundingBox()).width;
    await page.locator('.demo-shared-page').evaluate((element, from) => {
      const root = element.getRootNode();
      const state = window.__sharedCurveSamples = { frames: [], done: false };
      const deadline = performance.now() + 2400;
      let start;
      function sample() {
        const now = performance.now(), surface = root.querySelector('.ui-shared-surface');
        if (surface && getComputedStyle(surface).opacity !== '0') {
          start ??= now;
          const full = surface.parentElement.getBoundingClientRect().width;
          state.frames.push({ time: now - start, progress: (surface.getBoundingClientRect().width - from) / (full - from) });
        }
        if (now < deadline && (start === undefined || now - start < 500)) requestAnimationFrame(sample);
        else state.done = true;
      }
      requestAnimationFrame(sample);
    }, sourceWidth);
    await card.click();
    await expect.poll(() => page.evaluate(() => window.__sharedCurveSamples.done)).toBe(true);
    const samples = await page.evaluate(() => window.__sharedCurveSamples.frames);
    expect(samples.length).toBeGreaterThan(8);
    expect(samples.every(sample => sample.progress >= -0.01 && sample.progress <= 1.01)).toBe(true);
    const midpoint = samples.reduce((best, sample) => Math.abs(sample.time - 200) < Math.abs(best.time - 200) ? sample : best);
    midpoints.push(midpoint.progress);
    await expect(page.locator('.demo-shared-back')).toHaveCSS('opacity', '1');
    await page.locator('.demo-shared-back').click();
    await expect(page.locator('.ui-shared-viewport')).toHaveCount(0);
  }
  expect(midpoints[1]).toBeGreaterThan(0.35);
  expect(midpoints[1]).toBeLessThan(0.7);
  expect(midpoints[0]).toBeGreaterThan(midpoints[1] + 0.1);
  expect(midpoints[2]).toBeGreaterThan(midpoints[1] + 0.08);
});
