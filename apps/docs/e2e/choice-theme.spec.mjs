import { test, expect } from '@playwright/test';

for (const theme of ['light', 'dark']) {
  for (const kind of ['radio', 'checkbox']) {
    test(`${kind} default selection follows the ${theme} theme`, async ({ page }, testInfo) => {
      await page.goto(`demo/?theme=${theme}&locale=zh-CN#/ui-demo/${kind}`);
      const primary = theme === 'light' ? 'rgb(248, 97, 0)' : 'rgb(255, 129, 46)';
      const primaryHex = theme === 'light' ? '#f86100' : '#ff812e';
      const painted = icon => icon.locator('.ui-icon-svg').evaluate(node => String(node.getAttribute('content') ?? node.content ?? node.shadowRoot?.innerHTML ?? node.innerHTML));
      const basic = page.locator('.demo-example').filter({ has: page.getByText('基本用法', { exact: true }) });
      for (const shape of ['circle', 'square', 'dot']) {
        const option = basic.locator(`.ui-choice-${shape}`).first();
        if (!(await option.getAttribute('class')).includes('ui-choice-checked')) await option.click();
        await expect(option).toHaveClass(/ui-choice-checked/);
        await expect(option.locator('.ui-icon')).toHaveCount(1);
        await expect.poll(() => painted(option.locator('.ui-icon'))).toContain(primaryHex);
      }
      if (kind === 'checkbox') {
        const half = page.locator('.demo-example').filter({ has: page.getByText('半选状态', { exact: true }) });
        await expect.poll(() => painted(half.locator('.ui-icon'))).toContain(primaryHex);
      }
      const button = page.locator('.ui-choice-button.ui-choice-checked').first();
      await expect(button.locator('.ui-choice-shape')).toHaveCSS('background-color', primary);
      const custom = page.locator('.demo-example').filter({ has: page.getByText('修改选中颜色', { exact: true }) });
      await expect.poll(() => painted(custom.locator('.ui-choice-checked .ui-icon').first())).toContain('#f14646');
      await page.screenshot({ path: testInfo.outputPath(`${kind}-${theme}-theme.png`) });
    });
  }
}
