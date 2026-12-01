import { test, expect } from '@playwright/test';
test.use({ hasTouch: true });

const button = (scope, label) => scope.locator('.ui-button').filter({ hasText: new RegExp(`^${label}$`) });
for (const theme of ['light', 'dark']) {
  test(`${theme}: rich text last anchor clamps to the end without reporting failure`, async ({ page }) => {
    await page.goto(`/?theme=${theme}&locale=zh-CN#/ui-demo/rich-text`);
    await button(page, '展开完整手记').click();
    const article = page.locator('.demo-rich-long');
    await button(article, '06 / 归途').click();
    await expect(article.locator('.ui-rich-text-h3').filter({ hasText: '06 / 归途' })).toBeInViewport();
    await expect(article).not.toContainText('章节位置已变化');
    await article.getByText('回到晨光，再读一次 →', { exact: true }).locator('..').click();
    await expect(article.locator('.ui-rich-text-h3').filter({ hasText: '01 / 晨光' })).toBeInViewport();
    await expect(article).not.toContainText('章节位置已变化');
    await page.locator('.demo-rich-toggle').first().click();
    await expect(article).toHaveCount(0);
    await expect(button(page, '展开完整手记')).toBeInViewport();
  });
  test(`${theme}: image preview custom action closes and leaves image gestures available`, async ({ page }) => {
    await page.goto(`/?theme=${theme}&locale=zh-CN#/ui-demo/image-preview`);
    await button(page, '自定义插槽').click();
    const preview = page.locator('.ui-image-preview:visible');
    await expect(preview.locator('.demo-image-preview-bottom')).toContainText('小熊猫');
    const box = await preview.boundingBox();
    const touch = await page.context().newCDPSession(page);
    const y = box.y + box.height * .5;
    await touch.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: box.x + box.width * .8, y }] });
    for (let step = 1; step <= 12; step++) {
      await touch.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: box.x + box.width * (.8 - .6 * step / 12), y }] });
      await page.waitForTimeout(25);
    }
    await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await touch.detach();
    await expect(preview.locator('.demo-image-preview-bottom')).toContainText('水豚');
    await button(preview, '关闭预览').click();
    await expect(preview).toBeHidden();
    await button(page, '自定义插槽').click();
    await expect(preview.locator('.demo-image-preview-bottom')).toContainText('小熊猫');
    await preview.locator('.ui-image-preview-close').click();
    await expect(preview).toBeHidden();
  });

  test(`${theme}: number animation pause, resume, reset and simultaneous counters`, async ({ page }) => {
    await page.goto(`/?theme=${theme}&locale=zh-CN#/ui-demo/count-to`);
    const values = page.locator('.ui-count-to-value');
    await expect(values.nth(8)).toHaveText('888,888');
    const manual = values.last();
    await expect(manual).toHaveText('1,000.000');
    const grid = page.locator('.demo-count-to-page .ui-grid-item');
    await grid.nth(0).click();
    await expect(manual).not.toHaveText('1,000.000');
    await grid.nth(1).click();
    await expect.poll(async () => {
      const first = await manual.textContent();
      await page.waitForTimeout(100);
      return first === await manual.textContent();
    }).toBeTruthy();
    const paused = await manual.textContent();
    await page.waitForTimeout(500);
    await expect(manual).toHaveText(paused);
    await grid.nth(0).click();
    await expect(manual).toHaveText('9,999.320');
    await grid.nth(2).click();
    await expect(manual).toHaveText('1,000.000');
  });
}
