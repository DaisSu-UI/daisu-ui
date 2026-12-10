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

test('colored button variants render Wot-inspired normal colors', async ({ page }) => {
  await page.goto('/?theme=light&locale=zh-CN#/ui-demo/button');
  for (const [section, tone, text, border, background] of [
    ['镂空', 'primary', 'rgb(248, 97, 0)', 'rgb(248, 97, 0)'],
    ['虚线', 'alert', 'rgb(245, 127, 0)', 'rgb(245, 127, 0)'],
    ['柔和', 'success', 'rgb(18, 184, 134)', null, 'rgb(243, 251, 249)'],
    ['柔和描边', 'danger', 'rgb(241, 70, 70)', 'rgb(241, 70, 70)', 'rgb(255, 245, 245)'],
    ['文字', 'primary', 'rgb(248, 97, 0)'],
  ]) {
    const block = page.locator('.demo-example').filter({
      has: page.getByText(section, { exact: true }),
    });
    const button = block.locator(`.ui-button-${tone}`);
    await expect(button.locator('.ui-button-label')).toHaveCSS('color', text);
    if (border) await expect(button.locator('.ui-button-border')).toHaveCSS('border-top-color', border);
    if (background) await expect(button).toHaveCSS('background-color', background);
  }
});

for (const [theme, alert, pressed] of [
  ['light', 'rgb(245, 127, 0)', 'rgb(208, 87, 6)'],
  ['dark', 'rgb(255, 169, 77)', 'rgb(255, 192, 120)'],
]) {
  test(`colored button variants use Wot solid pressed colors (${theme})`, async ({ page }) => {
    await page.goto(`/?theme=${theme}&locale=zh-CN#/ui-demo/button`);
    const button = page.locator('.demo-warning-trial .ui-button-alert');
    await expect(button).toHaveCSS('background-color', alert);
    await expect(button.locator('.ui-button-label')).toHaveCSS('color', 'rgb(255, 255, 255)');
    await button.scrollIntoViewIfNeeded();
    const bounds = await button.boundingBox();
    const touch = await page.context().newCDPSession(page);
    try {
      await touch.send('Input.dispatchTouchEvent', {
        type: 'touchStart',
        touchPoints: [{ x: bounds.x + bounds.width / 2, y: bounds.y + bounds.height / 2 }],
      });
      await expect(button).toHaveCSS('background-color', pressed);
      await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      await expect(button).toHaveCSS('background-color', alert);
    } finally {
      await touch.detach();
    }
  });
}
