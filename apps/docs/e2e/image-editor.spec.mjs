import { test, expect } from '@playwright/test';
import { resolve } from 'node:path';
test('auto browser editor rotates, flips, changes ratio, undoes and exports a real PNG', async ({ page }) => {
  test.setTimeout(90000);
  const errors = []; page.on('pageerror', error => errors.push(error.message));
  await page.goto('demo/?locale=zh-CN#/ui-demo/image-editor');
  await page.evaluate(() => { window.addEventListener('processorreply', event => {
    if (event.detail?.result?.tempFilePath) window.__imageEditorResult = event.detail.result;
  }); });
  await page.getByText('编辑图片', { exact: true }).click();
  const editor = page.locator('.ui-image-editor:visible');
  await expect(editor.locator('.ui-image-editor-image')).toBeVisible({ timeout: 15000 }).catch(async error => {
    console.log(await page.locator('.ui-image-editor').evaluateAll(nodes => nodes.map(n => ({ html:n.outerHTML.slice(0,5000), rect:JSON.stringify(n.getBoundingClientRect()), css:getComputedStyle(n).height }))));
    console.log(errors); throw error;
  });
  await expect(editor.getByText('完成', { exact: true })).toBeVisible();
  await editor.getByText('放大', { exact: true }).click();
  await expect(editor.locator('.ui-image-editor-image')).toHaveCSS('width', /\d+px/);
  const before = await editor.locator('.ui-image-editor-image').evaluate(node => node.getBoundingClientRect().x);
  const viewport = await editor.locator('.ui-image-editor-viewport').boundingBox();
  await page.mouse.move(viewport.x + viewport.width / 2, viewport.y + viewport.height / 2);
  await page.mouse.down(); await page.mouse.move(viewport.x + viewport.width / 2 + 20, viewport.y + viewport.height / 2 + 10, { steps: 4 }); await page.mouse.up();
  await expect.poll(() => editor.locator('.ui-image-editor-image').evaluate(node => node.getBoundingClientRect().x)).not.toBe(before);
  await editor.getByText('旋转', { exact: true }).click();
  await expect(editor.locator('.ui-image-editor-image')).toHaveCSS('transform', /matrix\(0, 1, -1, 0/);
  await editor.getByText('水平翻转', { exact: true }).click();
  await expect(editor.locator('.ui-image-editor-image')).toHaveCSS('transform', /matrix\(0, 1, 1, 0/);
  await editor.getByText('1:1', { exact: true }).click();
  await expect.poll(async () => {
    const frame = await editor.locator('.ui-image-editor-frame').boundingBox();
    return Math.abs(frame.width - frame.height);
  }).toBeLessThan(2);
  await editor.getByText('撤销', { exact: true }).click();
  await editor.getByText('重做', { exact: true }).click();
  await editor.getByText('完成', { exact: true }).click();
  const result = page.locator('.demo-image-editor-result');
  await expect(result).toContainText('png');
  await expect(editor).toHaveCount(0);
  const exported = await page.evaluate(async () => {
    const result = window.__imageEditorResult;
    if (!result?.tempFilePath?.startsWith('blob:')) throw new Error('No exported Blob URL');
    const response = await fetch(result.tempFilePath);
    const blob = await response.blob(); const bitmap = await createImageBitmap(blob);
    const dimensions = { width: bitmap.width, height: bitmap.height, type: blob.type }; bitmap.close(); return dimensions;
  });
  expect(exported.width).toBe(exported.height); expect(exported.type).toBe('image/png'); expect(exported.width).toBeGreaterThan(1);
  expect(errors).toEqual([]);
});

test('avatar cropper auto mode keeps browser selection and real image export', async ({ page }) => {
  await page.goto('demo/?locale=zh-CN#/ui-demo/img-cropper');
  await page.evaluate(() => { window.addEventListener('cropperevent', event => {
    if (event.detail?.kind === 'confirm') window.__avatarCropResult = event.detail.result;
  }); });
  await page.locator('.demo-cropper-preview').first().click();
  const cropper = page.locator('daisu-img-cropper');
  await expect(cropper).toBeVisible();
  await cropper.locator('input[type=file]').setInputFiles(resolve('apps/demo/src/assets/demo-red-panda.jpg'));
  await expect(cropper.locator('.confirm')).toBeEnabled();
  await cropper.locator('.rotate').click();
  await cropper.locator('.confirm').click();
  await expect(cropper).not.toBeVisible();
  const result = await page.evaluate(async () => {
    const output = window.__avatarCropResult;
    const blob = await (await fetch(output.tempFilePath)).blob();
    const image = await createImageBitmap(blob);
    const value = { width: image.width, height: image.height, type: blob.type }; image.close(); return value;
  });
  expect(result.width).toBe(result.height); expect(result.width).toBeGreaterThan(1); expect(result.type).toBe('image/png');
});
