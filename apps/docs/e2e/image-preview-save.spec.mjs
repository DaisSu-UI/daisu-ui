import { test, expect } from '@playwright/test';

async function longPress(page, image) {
  const box = await image.boundingBox();
  if (!box) throw Error('Preview image has no hit area');
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.waitForTimeout(750);
  await page.mouse.up();
}

for (const theme of ['light', 'dark']) {
  test(`ImagePreview long-press save menu, cancellation and pending state (${theme})`, async ({ page }, testInfo) => {
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(`demo/?theme=${theme}&locale=zh-CN#/ui-demo/image-preview`);
    const sample = page.locator('.demo-example').filter({ has: page.locator('.demo-example-title[data-demotitle="长按保存（模拟）"]') });
    await sample.scrollIntoViewIfNeeded();
    await expect(sample).toContainText('模拟，不下载或写入相册');
    await sample.locator('.ui-button').click();
    const preview = page.locator('.ui-image-preview:visible');
    await expect(preview).toHaveCount(1);
    const image = preview.locator('.ui-image-preview-swiper');
    await longPress(page, image);
    const menu = page.locator('.ui-action-sheet:visible');
    await expect(menu).toContainText('保存到相册');
    await expect(preview).toBeVisible();
    await page.screenshot({ path: testInfo.outputPath(`preview-save-menu-${theme}.png`) });
    await menu.locator('.ui-action-sheet-cancel').click();
    await expect(menu).toHaveCount(0);
    await expect(preview).toBeVisible();
    await expect(page.locator('.ui-toast-msg:visible')).toHaveCount(0);
    await longPress(page, image);
    await menu.locator('.ui-action-sheet-action').click();
    const loading = menu.locator('.ui-loading-root');
    await expect(loading).toBeVisible();
    await loading.click();
    await expect(page.locator('.ui-toast-msg:visible')).toHaveText('当前环境不支持保存图片');
    await expect(menu).toHaveCount(0);
    await expect(preview).toBeVisible();
    await preview.locator('.ui-image-preview-close').click();
    await expect(preview).toHaveCount(0);
    expect(errors).toEqual([]);
  });
}
