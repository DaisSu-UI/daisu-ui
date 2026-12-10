import { test, expect } from '@playwright/test';

test('own native paging renders states, retries, refreshes and preserves rows after failure', async ({ page }) => {
  await page.goto('./?component=paged-list');
  const list = page.locator('.ui-paged-list-native');
  await expect(list).toBeVisible();
  await expect(page.locator('.ui-paged-list-mts')).toBeVisible();
  await page.getByText('下一页失败', { exact: true }).click();
  await expect(page.locator('.ui-loadmore-error')).toBeVisible();
  await page.locator('.ui-loadmore-error').click();
  await expect(page.getByText('记录 40', { exact: true })).toBeAttached();
  await list.evaluate(element => { element.scrollTop = element.scrollHeight; });
  await expect(page.getByText('没有更多数据', { exact: true })).toBeVisible();
  await page.getByText('刷新', { exact: true }).click();
  await expect(page.locator('.demo-paged-toolbar')).toContainText('刷新完成');
  // 完成反馈停留时立即刷新，不能被上一轮反馈定时器吞掉。
  await page.getByText('刷新失败', { exact: true }).click();
  await expect(page.locator('.demo-paged-toolbar')).toContainText('刷新失败，保留原列表');
  await expect(page.getByText('记录 1', { exact: true })).toBeVisible();
  await page.getByText('自定义底部', { exact: true }).click();
  await expect(page.locator('.demo-paged-custom')).toBeAttached();
});

test('Web defaults to MTS, starts without a pull animation and switches layout/refresh backends', async ({ page }) => {
  await page.goto('./?component=paged-list');
  const list = page.locator('.ui-paged-list-native');
  await expect(page.locator('.ui-paged-list-mts')).toBeVisible();
  expect(await list.evaluate(node => new DOMMatrixReadOnly(getComputedStyle(node).transform).m42)).toBe(0);
  const layout = page.locator('.ui-button').filter({ has: page.getByText('单列', { exact: true }) });
  await expect(layout).not.toHaveClass(/ui-button-disabled/);
  await page.getByText('单列', { exact: true }).click();
  await expect(list).toHaveAttribute('list-type', 'flow');
  await expect(list).toHaveAttribute('span-count', '2');
  await expect(page.locator('.ui-button').filter({ has: page.getByText('双列', { exact: true }) })).not.toHaveClass(/ui-button-disabled/);
  await page.getByText('双列', { exact: true }).click();
  await expect(list).toHaveAttribute('list-type', 'waterfall');
  await expect(page.locator('.ui-button').filter({ has: page.getByText('瀑布流', { exact: true }) })).not.toHaveClass(/ui-button-disabled/);
  await page.getByText('瀑布流', { exact: true }).click();
  await expect(list).toHaveAttribute('list-type', 'single');
  await expect(page.locator('.ui-button').filter({ has: page.getByText('切换原生', { exact: true }) })).not.toHaveClass(/ui-button-disabled/);
  await page.getByText('切换原生', { exact: true }).click();
  await expect(page.locator('.ui-paged-list-refresh')).toBeVisible();
  await expect(page.locator('.ui-button').filter({ has: page.getByText('切换 MTS', { exact: true }) })).not.toHaveClass(/ui-button-disabled/);
  await page.getByText('切换 MTS', { exact: true }).click();
  await expect(page.locator('.ui-paged-list-mts')).toBeVisible();
});

test('Web mouse drag runs the MTS refresh and returns to a scrollable list', async ({ page }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('./?component=paged-list');
  const list = page.locator('.ui-paged-list-mts-native');
  await expect(list).toBeVisible();
  const bounds = await list.boundingBox();
  const x = bounds.x + bounds.width / 2, y = bounds.y + 50;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x, Math.min(y + 160, bounds.y + bounds.height - 10), { steps: 12 });
  await page.mouse.up();
  await expect(page.locator('.demo-paged-toolbar')).toContainText('刷新完成');
  await expect.poll(() => list.evaluate(node => new DOMMatrixReadOnly(getComputedStyle(node).transform).m42)).toBe(0);
  for (let index = 0; index < 3; index++) {
    const refreshButton = page.locator('.ui-button').filter({ has: page.getByText('刷新', { exact: true }) });
    await expect(refreshButton).not.toHaveClass(/ui-button-disabled/);
    await page.getByText('刷新', { exact: true }).click();
    // 上一轮提示会保留；等待本次请求真实开始和结束，再检查归位。
    await expect(refreshButton).toHaveClass(/ui-button-disabled/);
    await expect(refreshButton).not.toHaveClass(/ui-button-disabled/);
    await expect(page.locator('.demo-paged-toolbar')).toContainText('刷新完成');
    await expect.poll(() => list.evaluate(node => new DOMMatrixReadOnly(getComputedStyle(node).transform).m42)).toBe(0);
  }
  await list.evaluate(node => { node.scrollTop = 100; });
  await expect.poll(() => list.evaluate(node => node.scrollTop)).toBeGreaterThan(0);
  expect(errors).toEqual([]);
});

test('second floor handles deep pulls separately from refresh and restores scrolling', async ({ page }) => {
  await page.goto('./?component=paged-list');
  const list = page.locator('.ui-paged-list-mts-native');
  const floor = page.locator('.ui-paged-list-second-floor');
  const toolbar = page.locator('.demo-paged-toolbar');
  const openFloor = toolbar.getByText('打开二楼', { exact: true });
  await expect(openFloor).toBeVisible();
  const listBounds = await list.boundingBox();
  const rowBounds = await list.locator('.demo-paged-row').first().boundingBox();
  expect(rowBounds.x).toBeCloseTo(listBounds.x, 0);
  expect(rowBounds.x + rowBounds.width).toBeCloseTo(listBounds.x + listBounds.width, 0);
  await openFloor.click();
  await expect(floor.getByText('二楼', { exact: true })).toBeVisible();
  await floor.getByText('返回列表', { exact: true }).click();
  await expect(floor).toBeHidden();
  const pull = async (distance) => {
    const bounds = await list.boundingBox();
    const x = bounds.x + bounds.width / 2, y = bounds.y + 24;
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x, y + distance, { steps: 15 });
    return { x, y };
  };
  const start = await pull(330);
  await expect(page.getByText('松手进入二楼', { exact: true })).toBeVisible();
  await page.mouse.move(start.x, start.y + 28, { steps: 9 });
  await expect(page.getByText('松手进入二楼', { exact: true })).toBeHidden();
  await page.mouse.up();
  await expect(floor).toBeHidden();
  await expect.poll(() => list.evaluate(node => new DOMMatrixReadOnly(getComputedStyle(node).transform).m42)).toBe(0);

  await pull(330);
  await expect(page.getByText('松手进入二楼', { exact: true })).toBeVisible();
  await page.mouse.up();
  await expect(floor.getByText('二楼', { exact: true })).toBeVisible();
  await expect(toolbar).toContainText('在列表顶部继续下拉，松手进二楼');
  await floor.getByText('返回列表', { exact: true }).click();
  await expect(floor).toBeHidden();
  await expect.poll(() => list.evaluate(node => new DOMMatrixReadOnly(getComputedStyle(node).transform).m42)).toBe(0);

  await pull(160);
  await page.mouse.up();
  await expect(toolbar).toContainText('刷新完成');
  await expect(floor).toBeHidden();
  await expect.poll(() => list.evaluate(node => new DOMMatrixReadOnly(getComputedStyle(node).transform).m42)).toBe(0);
  await page.mouse.wheel(0, 240);
  await expect.poll(() => list.evaluate(node => node.scrollTop)).toBeGreaterThan(0);
});
