import { test, expect } from '@playwright/test';

test('full Motion changes the real H5 element and keeps button content centered', async ({ page }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/#/ui-demo/button');
  const action = page.locator('.demo-motion-button');
  await action.scrollIntoViewIfNeeded();
  const before = await action.boundingBox();
  await action.click();
  await expect.poll(async () => {
    const box = await action.boundingBox();
    return Math.abs(box.x - before.x);
  }, { intervals: [30, 50, 80], timeout: 1500 }).toBeGreaterThan(3);
  await expect.poll(async () => (await action.boundingBox()).x, { timeout: 3000 }).toBeCloseTo(before.x, 0);
  const button = await action.boundingBox(), label = await action.locator('.demo-motion-button-label').boundingBox();
  expect(Math.abs(button.y + button.height / 2 - label.y - label.height / 2)).toBeLessThanOrEqual(1);
  expect(Math.abs(button.x + button.width / 2 - label.x - label.width / 2)).toBeLessThanOrEqual(1);
  const spinner = page.locator('.ui-button-spinner').first();
  await spinner.locator('..').evaluate(element => element.scrollIntoView({ block: 'center' }));
  const icon = await spinner.boundingBox(), owner = await spinner.locator('..').boundingBox();
  expect(Math.abs(icon.y + icon.height / 2 - owner.y - owner.height / 2)).toBeLessThanOrEqual(1);
  expect(errors).toEqual([]);
});
