import { test, expect } from '@playwright/test';

test('compatibility matrix keeps platform columns readable before and after filtering', async ({ page }, testInfo) => {
  await page.goto('./#/compatibility');
  const table = page.locator('#article .compatibility-table');
  await expect(table.locator('th')).toHaveText(['组件 / 公开导出', 'Web', 'Android', 'iOS', '宿主与资源要求']);
  const button = table.locator('tbody tr').filter({ has: page.getByRole('link', { name: 'Button 按钮', exact: true }) });
  await expect(button.locator('td')).toHaveCount(5);
  await expect(button.locator('td').nth(1)).toHaveText('有浏览器示例');
  await expect(button.locator('td').nth(2)).toContainText('待目标设备验收');
  await expect(button.locator('td').nth(3)).toContainText('待目标设备验收');
  await expect(button.locator('td').nth(4)).toContainText('Lynx 4.3');
  const layout = await button.evaluate(row => {
    const table = row.closest('table'), wrapper = table.parentElement;
    return {
      rowHeight: row.getBoundingClientRect().height,
      tableWidth: table.getBoundingClientRect().width,
      viewportWidth: wrapper.clientWidth,
      cells: [...row.cells].map(cell => cell.getBoundingClientRect().width),
    };
  });
  expect(layout.rowHeight).toBeLessThan(180);
  expect(layout.cells.every(width => width >= 100)).toBe(true);
  expect(layout.tableWidth).toBeLessThanOrEqual(Math.max(760, layout.viewportWidth) + 1);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await button.scrollIntoViewIfNeeded();
  await page.screenshot({ path: testInfo.outputPath('compatibility-columns.png') });

  const filter = page.locator('#compatibility-filter');
  await filter.fill('Router');
  await expect(table.locator('tbody tr:visible')).toHaveCount(1);
  await expect(table.locator('tbody tr:visible')).toContainText('shouldFinishBack');
  expect((await table.locator('tbody tr:visible').boundingBox()).height).toBeLessThan(400);
  await filter.fill('VideoPreview');
  await expect(table.locator('tbody tr:visible')).toHaveCount(1);
  await expect(table.locator('tbody tr:visible td').nth(2)).toHaveText('复用 Lynx 4.3 XElement video，待真机验收');
  await expect(table.locator('tbody tr:visible td').nth(3)).toHaveText('复用 Lynx 4.3 XElement video，待真机验收');
  await filter.clear();
  await expect(button).toBeVisible();
  expect((await button.boundingBox()).height).toBeLessThan(180);

  if (testInfo.project.name === 'mobile') {
    const wrapper = table.locator('..');
    await wrapper.evaluate(element => { element.scrollLeft = element.scrollWidth; });
    const last = await button.locator('td').last().boundingBox();
    const viewport = await wrapper.boundingBox();
    expect(last.x + last.width).toBeLessThanOrEqual(viewport.x + viewport.width + 1);
    expect(last.x + last.width).toBeGreaterThan(viewport.x);
  }
});
