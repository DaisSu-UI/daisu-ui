import { test, expect } from '@playwright/test';
import { writeFile } from 'node:fs/promises';

const block = (page, title) => page.locator('.demo-example').filter({
  has: page.locator(`.demo-example-title[data-demotitle="${title}"]`),
});
// x-textarea uses display:contents; measure its real shadow textarea. The
// invisible mirror still participates in layout, so read DOM geometry directly.
async function rect(locator) {
  const box = await locator.evaluate(node => {
    const value = node.getBoundingClientRect();
    return { connected: node.isConnected, x: value.x, y: value.y, width: value.width, height: value.height };
  });
  expect(box.connected).toBe(true);
  expect(box.width).toBeGreaterThan(0);
  expect(box.height).toBeGreaterThan(0);
  return box;
}
const height = async locator => (await rect(locator)).height;
const near = (actual, expected) => Math.abs(actual - expected) <= 1;
async function saveGeometry(testInfo, name, measured) {
  const path = testInfo.outputPath(`${name}.json`);
  await writeFile(path, JSON.stringify(measured, null, 2));
  await testInfo.attach(name, { path, contentType: 'application/json' });
}

async function geometry(field) {
  return {
    editor: await rect(field.locator('textarea')),
    mirror: await rect(field.locator('.ui-textfield-mirror')),
    lines: await field.locator('.ui-textfield-mirror-line').evaluateAll(nodes => nodes.map(node => {
      const rect = node.getBoundingClientRect();
      return { y: rect.y, height: rect.height, width: rect.width };
    })),
  };
}

function expectUnclipped(measured) {
  expect(near(measured.editor.height, measured.mirror.height)).toBe(true);
  expect(measured.lines.every(line => line.height >= 19)).toBe(true);
  for (let i = 1; i < measured.lines.length; i++) {
    expect(measured.lines[i].y).toBeGreaterThanOrEqual(
      measured.lines[i - 1].y + measured.lines[i - 1].height - 1,
    );
  }
}

for (const theme of ['light', 'dark']) {
  test(`${theme}: textarea autoheight grows for explicit and wrapped lines then shrinks on clear`, async ({ page }, testInfo) => {
    await page.goto(`/?theme=${theme}&locale=zh-CN#/ui-demo/textarea`);
    const field = block(page, '高度自适应').locator('.ui-textarea');
    const input = field.locator('textarea');
    const native = input;
    await input.fill('短');
    await expect.poll(async () => near(await height(native), 20)).toBe(true);
    const explicitText = '第一行\n第二行\n第三行\n第四行\n第五行\n第六行';
    await input.fill(explicitText);
    await expect(field.locator('.ui-textfield-mirror-line')).toHaveCount(6);
    await expect.poll(() => height(native)).toBeGreaterThanOrEqual(119);
    const explicit = await geometry(field);
    expectUnclipped(explicit);

    const wrappedText = '自动高度需要正确计算没有换行符的长文字'.repeat(8);
    await input.fill(wrappedText);
    await expect(field.locator('.ui-textfield-mirror-line')).toHaveCount(1);
    await expect(field.locator('.ui-textfield-mirror-line')).toHaveText(wrappedText);
    await expect.poll(() => height(native)).toBeGreaterThanOrEqual(79);
    const wrapped = await geometry(field);
    expectUnclipped(wrapped);
    await field.locator('.ui-textfield-clear').click();
    await expect(input).toHaveValue('');
    await expect.poll(async () => near(await height(native), 20)).toBe(true);
    const cleared = await geometry(field);
    expectUnclipped(cleared);
    await saveGeometry(testInfo, 'textarea-autoheight-geometry', { explicit, wrapped, cleared });
  });

  test(`${theme}: textarea autoheight wraps inside a narrow form without clipping or horizontal overflow`, async ({ page }, testInfo) => {
    await page.setViewportSize({ width: 320, height: 900 });
    await page.goto(`/?theme=${theme}&locale=zh-CN#/ui-demo/form-complex`);
    const row = page.locator('.demo-form-complex .ui-form-item').filter({
      has: page.locator('.ui-cell-title').filter({ hasText: /^活动细则$/ }),
    });
    const field = row.locator('.ui-textarea');
    const input = field.locator('textarea');
    const native = input;
    await input.scrollIntoViewIfNeeded();
    await expect.poll(async () => near(await height(native), 20)).toBe(true);
    const empty = await geometry(field);
    const content = '窄表单中的多行文字必须完整展示，不应挤压成一行。'.repeat(5);
    await input.fill(content);
    await expect(field.locator('.ui-textfield-count')).toHaveText(`${content.length}/300`);
    await expect.poll(() => height(native)).toBeGreaterThanOrEqual(79);
    const filled = await geometry(field), rowBox = await rect(row);
    expectUnclipped(filled);
    expect(filled.editor.width).toBeGreaterThan(50);
    expect(filled.editor.x).toBeGreaterThanOrEqual(rowBox.x);
    expect(filled.editor.x + filled.editor.width).toBeLessThanOrEqual(rowBox.x + rowBox.width + 1);
    const clearButton = field.locator('.ui-textfield-clear');
    const clearBox = await rect(clearButton);
    expect(near(filled.editor.width, empty.editor.width)).toBe(true);
    expect(clearBox.y).toBeGreaterThanOrEqual(filled.editor.y + filled.editor.height - 1);
    expect(clearBox.width).toBeGreaterThanOrEqual(40);
    expect(clearBox.height).toBeGreaterThanOrEqual(40);
    await clearButton.click();
    await expect(input).toHaveValue('');
    await expect(field.locator('.ui-textfield-count')).toHaveText('0/300');
    await expect.poll(async () => near(await height(native), 20)).toBe(true);
    const cleared = await geometry(field);
    expectUnclipped(cleared);
    await saveGeometry(testInfo, 'textarea-narrow-form-geometry', { filled, row: rowBox, cleared });
  });
}
