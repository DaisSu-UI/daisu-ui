import { test, expect } from '@playwright/test';

const sample = (page, title) => page.locator('.demo-example').filter({
  has: page.locator(`.demo-example-title[data-demotitle="${title}"]`),
});
const preview = page => page.locator('.ui-image-preview:visible');
async function scale(page) {
  return preview(page).evaluate(root => {
    const gallery = root.querySelector('.ui-image-preview-motion-gallery');
    const pageScale = gallery ? new DOMMatrixReadOnly(getComputedStyle(gallery).transform).a : 1;
    const viewport = root.getBoundingClientRect();
    const center = viewport.x + viewport.width / 2;
    const images = Array.from(root.querySelectorAll('.ui-image-preview-image'));
    if (!images.length) return 0;
    images.sort((a, b) => {
      const first = a.closest('.ui-swiper-item').getBoundingClientRect();
      const second = b.closest('.ui-swiper-item').getBoundingClientRect();
      return Math.abs(first.x + first.width / 2 - center) - Math.abs(second.x + second.width / 2 - center);
    });
    return new DOMMatrixReadOnly(getComputedStyle(images[0]).transform).a * pageScale;
  });
}
async function open(page, theme) {
  await page.goto(`demo/?theme=${theme}&locale=zh-CN#/ui-demo/image-preview`);
  await sample(page, '点击图片展开').locator('.ui-upload-picture').nth(1).click();
  await expect(preview(page)).toContainText('2 / 5');
  await expect(preview(page).locator('.ui-image-preview-motion-gallery')).toHaveAttribute('user-interaction-enabled', 'true');
}
async function touchSession(page) {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 2 });
  const send = (type, points) => cdp.send('Input.dispatchTouchEvent', {
    type, touchPoints: points.map(([x, y], id) => ({ id, x, y, radiusX: 2, radiusY: 2 })),
  });
  return { cdp, send };
}
for (const theme of ['light', 'dark']) {
  test(`pinch, bounded pan, close and reopen release preview interaction (${theme})`, async ({ page }) => {
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await open(page, theme);
    const { send, cdp } = await touchSession(page);
    const box = await preview(page).boundingBox(), x = box.width / 2, y = box.height / 2;
    await send('touchStart', [[x - 40, y], [x + 40, y]]);
    await send('touchMove', [[x - 100, y], [x + 100, y]]);
    await send('touchEnd', []);
    await expect.poll(() => scale(page)).toBeGreaterThan(2);
    await expect(preview(page)).toContainText('2 / 5');
    await send('touchStart', [[x, y]]);
    await send('touchMove', [[x - 90, y + 180]]);
    await send('touchEnd', []);
    await expect(preview(page)).toHaveCount(1);
    await expect(preview(page)).toContainText('2 / 5');
    // Exercise the reported sequence using real compositor touch dispatch.
    await preview(page).locator('.ui-image-preview-close').click();
    await expect(preview(page)).toHaveCount(0);
    await expect(page.locator('.ui-image-preview-swiper')).toHaveCount(0);
    const locks = await page.locator('.ui-image-preview .ui-overlay-content').evaluateAll(nodes => nodes.filter(node => node.hasAttribute('consume-slide-event')).length);
    expect(locks).toBe(0);
    await sample(page, '基本用法').locator('.ui-button').click();
    await expect(preview(page)).toHaveCount(1);
    await expect.poll(() => scale(page)).toBe(1);
    await preview(page).locator('.ui-image-preview-close').click();
    await expect(preview(page)).toHaveCount(0);
    await cdp.detach();
    expect(errors).toEqual([]);
  });
  test(`cancelled/short drags rebound; downward dismissal and double tap stay distinct (${theme})`, async ({ page }) => {
    await open(page, theme);
    const { send, cdp } = await touchSession(page);
    const box = await preview(page).boundingBox(), x = box.width / 2, y = box.height / 2;
    await send('touchStart', [[x, y]]);
    await send('touchMove', [[x + 5, y + 35]]);
    await send('touchEnd', []);
    await expect.poll(() => scale(page)).toBe(1);
    await expect(preview(page)).toHaveCount(1);
    await send('touchStart', [[x, y]]);
    await send('touchMove', [[x, y + 170]]);
    await send('touchCancel', []);
    await expect.poll(() => scale(page)).toBe(1);
    await expect(preview(page)).toHaveCount(1);
    const doubleTap = async () => {
      await send('touchStart', [[x, y]]); await send('touchEnd', []);
      await page.waitForTimeout(80);
      await send('touchStart', [[x, y]]); await send('touchEnd', []);
    };
    await doubleTap();
    await expect.poll(() => scale(page)).toBeGreaterThan(1.8);
    await doubleTap();
    await expect.poll(() => scale(page)).toBe(1);
    await send('touchStart', [[x + 90, y]]);
    for (let step = 1; step <= 5; step++) await send('touchMove', [[x + 90 - step * 52, y]]);
    await send('touchEnd', []);
    await expect(preview(page)).toContainText('3 / 5');
    await send('touchStart', [[x, y]]);
    await send('touchMove', [[x, y + 200]]);
    await send('touchEnd', []);
    await expect(preview(page)).toHaveCount(0);
    await cdp.detach();
  });
}

test('preview controls follow the live host status bar without adding the inset twice', async ({ page }) => {
  await open(page, 'light');
  for (const inset of [48, 0, 24]) {
    await page.evaluate(height => {
      const view = document.querySelector('lynx-view');
      view.updateGlobalProps({ ...view.globalProps, statusBarHeight: height });
    }, inset);
    await expect.poll(() => preview(page).locator('.ui-image-preview-close').evaluate(node => Number.parseFloat(getComputedStyle(node).top))).toBe(inset + 16);
    await expect.poll(() => preview(page).locator('.ui-image-preview-index').evaluate(node => Number.parseFloat(getComputedStyle(node).top))).toBe(inset + 16);
  }
  await preview(page).locator('.ui-image-preview-close').click();
  await expect(preview(page)).toHaveCount(0);
});

test('zoom and downward dismissal can both be disabled without blocking the close button', async ({ page }) => {
  await page.goto('demo/?theme=light&locale=zh-CN#/ui-demo/image-preview');
  const example = sample(page, '点击图片展开');
  const switches = example.locator('.ui-switch');
  await switches.nth(1).click(); await switches.nth(2).click();
  await example.locator('.ui-upload-picture').nth(1).click();
  await expect(preview(page).locator('.ui-image-preview-motion-gallery')).toHaveAttribute('user-interaction-enabled', 'true');
  const { send, cdp } = await touchSession(page);
  const box = await preview(page).boundingBox(), x = box.width / 2, y = box.height / 2;
  await send('touchStart', [[x - 40, y], [x + 40, y]]);
  await send('touchMove', [[x - 100, y], [x + 100, y]]);
  await send('touchEnd', []);
  await expect.poll(() => scale(page)).toBe(1);
  await send('touchStart', [[x, y]]); await send('touchMove', [[x, y + 200]]); await send('touchEnd', []);
  await expect(preview(page)).toHaveCount(1);
  await preview(page).locator('.ui-image-preview-close').click();
  await expect(preview(page)).toHaveCount(0);
  await cdp.detach();
});
