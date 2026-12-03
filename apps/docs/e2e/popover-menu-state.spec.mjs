import { test, expect } from '@playwright/test';

for (const theme of ['light', 'dark']) {
  for (const locale of ['zh-CN', 'en-US', 'zh-TW']) {
    test(`Popover menu disabled/loading and live recovery (${theme}, ${locale})`, async ({ page }, testInfo) => {
      await page.goto(`demo/?theme=${theme}&locale=${locale}#/ui-demo/popover`);
      const example = page.locator('.demo-example').filter({ has: page.locator('.demo-popover-state-control') });
      await example.locator('.ui-popover-target').click();
      const panel = page.locator('.ui-popover-panel:visible');
      await expect(panel).toBeVisible();
      const rows = panel.locator('.ui-popover-menu-item');
      const disabled = rows.nth(1), loading = rows.nth(2);
      await expect(disabled).toHaveClass(/ui-disabled/);
      await expect(disabled).toHaveCSS('opacity', '0.4');
      await expect(loading).toHaveClass(/ui-loading/);
      await expect(loading.locator('.ui-loading-root')).toBeVisible();
      await expect(loading.locator('.ui-icon')).toHaveCount(0);
      const label = loading.locator('.ui-popover-menu-text');
      const expected = { 'zh-CN': '保存设置', 'en-US': 'Save settings', 'zh-TW': '儲存設定' }[locale];
      await expect(label).toHaveText(expected);
      await disabled.click();
      await loading.click();
      await expect(panel).toBeVisible();
      await expect(page.locator('.ui-toast:visible')).toHaveCount(0);
      await page.screenshot({ path: testInfo.outputPath(`popover-menu-${theme}-${locale}.png`) });
      const before = await label.boundingBox();
      await example.locator('.demo-popover-state-control .ui-button').click();
      await expect(panel).toBeVisible();
      await expect(loading).not.toHaveClass(/ui-loading/);
      await expect(loading.locator('.ui-loading-root')).toHaveCount(0);
      await expect(loading.locator('.ui-icon')).toHaveCount(1);
      const after = await label.boundingBox();
      expect(Math.abs(after.x - before.x)).toBeLessThanOrEqual(1);
      expect(Math.abs(after.y - before.y)).toBeLessThanOrEqual(1);
      await loading.click();
      await expect(panel).toBeHidden();
      await expect(page.locator('.ui-toast:visible')).toContainText(expected);
    });
  }
}
