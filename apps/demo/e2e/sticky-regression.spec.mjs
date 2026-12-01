import { test, expect } from '@playwright/test';

const sample = (page, title) => page.locator('.demo-example').filter({
  has: page.locator(`.demo-example-title[data-demotitle="${title}"]`),
});
const action = (scope, label) => scope.locator('.ui-button').filter({ hasText: new RegExp(`^${label}$`) });
const rect = locator => locator.boundingBox();
const near = (actual, expected) => Math.abs(actual - expected) <= 1;

async function wheel(page, delta) {
  await page.mouse.move(400, 700);
  await page.mouse.wheel(0, delta);
}

async function open(page, theme) {
  await page.setViewportSize({ width: 430, height: 900 });
  await page.goto(`/?theme=${theme}&locale=zh-CN#/ui-demo/sticky`);
  await expect(page.locator('.ui-demo-navbar-title:visible')).toHaveText('Sticky 粘性布局');
  await expect(action(sample(page, '基本用法'), '基础用法')).toBeVisible();
}

for (const theme of ['light', 'dark']) {
  test(`${theme}: sticky pins on real scrolling and returns to its natural position`, async ({ page }, testInfo) => {
    await open(page, theme);
    const button = action(sample(page, '基本用法'), '基础用法');
    const before = await rect(button);
    await wheel(page, before.y + 80);
    await expect.poll(async () => near((await rect(button)).y, 44)).toBe(true);
    const pinned = await rect(button);
    expect(near(pinned.x, before.x)).toBe(true);
    expect(near(pinned.width, before.width)).toBe(true);
    await wheel(page, 100);
    await expect.poll(async () => near((await rect(button)).y, 44)).toBe(true);
    await wheel(page, -5000);
    await expect.poll(async () => near((await rect(button)).y, before.y)).toBe(true);
    await testInfo.attach('sticky-geometry', { body: JSON.stringify({ before, pinned, returned: await rect(button) }), contentType: 'application/json' });
  });

  test(`${theme}: bounded sticky stops at the container bottom`, async ({ page }, testInfo) => {
    await open(page, theme);
    const block = sample(page, '相对容器');
    const boundary = block.locator('.ui-sticky-box');
    const button = action(block, '相对容器');
    const before = await rect(button);
    await wheel(page, before.y - 44 + 20);
    await expect.poll(async () => near((await rect(button)).y, 44)).toBe(true);
    const pinned = await rect(button);
    await wheel(page, 110);
    await expect.poll(async () => {
      const buttonBox = await rect(button), box = await rect(boundary);
      return near(buttonBox.y + buttonBox.height, box.y + box.height) && buttonBox.y < 43;
    }).toBe(true);
    const stopped = await rect(button), bottom = await rect(boundary);
    await wheel(page, 40);
    await expect.poll(async () => (await rect(button)).y < stopped.y - 35).toBe(true);
    await wheel(page, -5000);
    await expect.poll(async () => near((await rect(button)).y, before.y)).toBe(true);
    await testInfo.attach('sticky-boundary-geometry', { body: JSON.stringify({ before, pinned, stopped, boundary: bottom, returned: await rect(button) }), contentType: 'application/json' });
  });

  test(`${theme}: dynamically inserted sticky keeps its width when pinned`, async ({ page }, testInfo) => {
    await open(page, theme);
    const block = sample(page, '动态插入');
    const insert = action(block, '点击插入');
    const generated = action(block, '动态生成');
    await expect(generated).toHaveCount(0);
    const insertionPoint = await rect(insert);
    await wheel(page, Math.max(0, insertionPoint.y - 450));
    await expect(insert).toBeInViewport();
    await insert.click();
    await expect(generated).toBeVisible();
    const before = await rect(generated), anchor = await rect(block.locator('.ui-sticky'));
    expect(before.width).toBeGreaterThan(60);
    expect(near(before.width, anchor.width)).toBe(true);
    await wheel(page, before.y - 44 + 80);
    await expect.poll(async () => near((await rect(generated)).y, 44)).toBe(true);
    const pinned = await rect(generated);
    expect(near(pinned.x, before.x)).toBe(true);
    expect(near(pinned.width, before.width)).toBe(true);
    await wheel(page, -5000);
    await expect.poll(async () => (await rect(generated)).y > 44 + pinned.height).toBe(true);
    expect(near((await rect(generated)).width, before.width)).toBe(true);
    await testInfo.attach('sticky-dynamic-geometry', { body: JSON.stringify({ before, anchor, pinned, returned: await rect(generated) }), contentType: 'application/json' });
  });
}
