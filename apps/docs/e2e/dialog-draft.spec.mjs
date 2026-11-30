import { test, expect } from '@playwright/test';

test('editing an asynchronous prompt cancels its old approval and keeps the new draft', async ({ page }, testInfo) => {
  await page.goto('demo/#/ui-demo/dialog');
  await page.locator('.ui-button').filter({ hasText: '异步确认前钩子' }).click();
  const dialog = page.locator('.ui-dialog-container:visible');
  const editor = dialog.locator('.ui-dialog-input input');
  const confirm = dialog.locator('.ui-dialog-action .ui-button').last();
  await editor.fill('old');
  await confirm.click();
  await expect(dialog.locator('.ui-button-spinner')).toBeVisible();
  await editor.fill('new');
  await expect(dialog.locator('.ui-button-spinner')).toBeHidden();
  await page.waitForTimeout(1700);
  await expect(dialog).toBeVisible();
  await expect(editor).toHaveValue('new');
  await page.screenshot({ path: testInfo.outputPath('dialog-edited-pending-confirmation.png') });
  await confirm.click();
  await expect(dialog).toBeHidden();
  await expect(page.locator('.demo-action-sheet-notice')).toContainText('输入内容：new');
});
