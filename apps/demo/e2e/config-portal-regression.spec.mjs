import { test, expect } from '@playwright/test';

for (const theme of ['light', 'dark']) {
  test(`${theme}: ConfigProvider opens its portal preview without navigating away`, async ({ page }) => {
    await page.goto(`/?theme=${theme}&locale=zh-CN#/ui-demo/config-provider`);
    await page.getByText('打开 popup', { exact: true }).click();
    const popup = page.locator('.ui-popup:visible');
    await expect(popup).toHaveCount(1);
    await expect(popup.getByText('popup 内', { exact: true })).toBeVisible();
    await expect(page).toHaveURL(/#\/ui-demo\/config-provider$/);
    await popup.getByText('关闭', { exact: true }).click();
    await expect(popup).toHaveCount(0);
    await expect(page).toHaveURL(/#\/ui-demo\/config-provider$/);
  });
}
