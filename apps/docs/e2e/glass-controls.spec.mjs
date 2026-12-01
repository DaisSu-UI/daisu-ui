import { test, expect } from '@playwright/test';

test('glass demo buttons remain readable, sized to their controls and tappable', async ({ page }, testInfo) => {
  await page.goto('demo/#/ui-demo/button');
  const backdrop = page.locator('.demo-button-glass-backdrop');
  const action = backdrop.locator('.ui-button').filter({ hasText: '玻璃按钮' });
  await action.click();
  await expect(backdrop.locator('.demo-button-glass-count')).toContainText('1');
  await backdrop.locator('.ui-button-icon-only').click();
  await expect(backdrop.locator('.demo-button-glass-count')).toContainText('2');
  for (const button of await backdrop.locator('.ui-button').all()) {
    const control = await button.boundingBox(), material = await button.locator('.ui-glass-surface').boundingBox();
    expect(Math.abs(control.width - material.width)).toBeLessThanOrEqual(1);
    expect(Math.abs(control.height - material.height)).toBeLessThanOrEqual(1);
  }
  await backdrop.locator('.ui-button-disabled').click();
  await backdrop.locator('.ui-button').filter({ hasText: '加载中' }).click();
  await expect(backdrop.locator('.demo-button-glass-count')).toContainText('2');
  await page.screenshot({ path: testInfo.outputPath('liquid-glass-button-fallback.png') });
});

test('popup material keeps the close hit target and standard spacing', async ({ page }) => {
  await page.goto('demo/#/ui-demo/popup');
  for (const [label, glass] of [['关闭按钮', true], ['普通关闭按钮', false]]) {
    await page.locator('.ui-cell').filter({ has: page.getByText(label, { exact: true }) }).click();
    const panel = page.locator('.demo-popup-panel:visible');
    const close = panel.locator('.ui-popup-close');
    await expect(close).toBeVisible();
    await expect(close.locator('.ui-glass-surface')).toHaveCount(glass ? 1 : 0);
    await expect(close).toHaveCSS('width', '40px');
    await expect(close).toHaveCSS('height', '40px');
    await expect(close).toHaveCSS('top', '16px');
    await expect(close).toHaveCSS('right', '16px');
    await close.click();
    await expect(panel).toBeHidden();
  }
});
