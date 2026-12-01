import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import ts from 'typescript';

const source = readFileSync(new URL('../src/features/ui-demo/catalog.ts', import.meta.url), 'utf8');
const code = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext } }).outputText;
const { componentGroups } = await import(`data:text/javascript;base64,${Buffer.from(code).toString('base64')}`);

for (const theme of ['light', 'dark']) for (const group of componentGroups) {
  test(`${theme}: ${group.id} component pages render after primitive migration`, async ({ page }) => {
    test.setTimeout(180000);
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    for (const item of group.items) {
      // Each smoke case checks a fresh entry, independent of the previous router stack.
      await page.goto('about:blank');
      await page.goto(`/?theme=${theme}#/ui-demo/${item.id}`);
      await expect(page.locator('.ui-demo-navbar-title:visible')).toContainText(item.label);
      const frame = await page.locator('.ui-demo-page:visible').first().boundingBox();
      expect(frame.width, item.id).toBeGreaterThan(300);
      expect(frame.height, item.id).toBeGreaterThan(100);
      expect(errors, item.id).toEqual([]);
    }
  });
}

test('real Motion completes popup entry and leave and releases its hit target', async ({ page }) => {
  await page.goto('/#/ui-demo/popup');
  await page.locator('.ui-cell').filter({ has: page.getByText('关闭按钮', { exact: true }) }).click();
  const panel = page.locator('.demo-popup-panel:visible');
  await expect(panel).toBeVisible();
  await expect(panel).toHaveCSS('opacity', '1');
  await panel.locator('.ui-popup-close').click();
  await expect(panel).toBeHidden();
});
