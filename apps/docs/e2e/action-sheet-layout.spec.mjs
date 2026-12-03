import { test, expect } from '@playwright/test';

for (const theme of ['light', 'dark']) {
  test(`ActionSheet loading is centered in its action row (${theme})`, async ({ page }, testInfo) => {
    await page.goto(`demo/?theme=${theme}&locale=zh-CN#/ui-demo/action-sheet`);
    const example = page.locator('.demo-example').filter({ hasText: '选项状态' });
    await example.locator('.ui-button').click();
    const row = page.locator('.ui-action-sheet:visible .ui-action-sheet-action')
      .filter({ has: page.locator('.ui-loading-root') });
    const loading = row.locator('.ui-loading-root');
    await expect(loading).toBeVisible();
    await expect.poll(async () => {
      const [action, indicator] = await Promise.all([row.boundingBox(), loading.boundingBox()]);
      if (!action || !indicator) return Infinity;
      return Math.max(
        Math.abs(action.x + action.width / 2 - indicator.x - indicator.width / 2),
        Math.abs(action.y + action.height / 2 - indicator.y - indicator.height / 2),
      );
    }, { timeout: 3000 }).toBeLessThanOrEqual(1);
    await loading.click();
    await expect(row).toBeVisible();
    await page.screenshot({ path: testInfo.outputPath(`action-sheet-loading-${theme}.png`) });
  });
}
