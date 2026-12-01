import { test, expect } from '@playwright/test';

for (const theme of ['light', 'dark']) {
  test(`${theme}: dynamic tag accepts text, confirms once, cancels and starts a fresh editor`, async ({ page }) => {
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(`/?theme=${theme}&locale=zh-CN#/ui-demo/tag`);
    const sample = page.locator('.demo-example').filter({
      has: page.locator('.demo-example-title[data-demotitle="新增标签"]'),
    });
    const dynamic = sample.locator('.ui-tag-dynamic');
    const tags = sample.locator('.ui-tag:not(.ui-tag-dynamic)');
    const editor = sample.locator('.ui-tag-input input');
    await expect(tags).toHaveCount(2);
    await dynamic.first().click();
    await expect(editor).toBeFocused();
    await expect(editor).toHaveAttribute('maxlength', '2147483647');
    const firstLabel = '验收标签 English 😀';
    await editor.fill(firstLabel);
    await expect(editor).toHaveValue(firstLabel);
    await editor.press('Enter');
    await expect(editor).toHaveCount(0);
    await expect(tags).toHaveCount(3);
    const created = tags.filter({ has: page.getByText(firstLabel, { exact: true }) });
    await expect(created).toHaveCount(1);

    await dynamic.first().click();
    await expect(editor).toBeFocused();
    await expect(editor).toHaveValue('');
    await editor.fill('取消的标签');
    await sample.locator('.demo-example-title').click();
    await expect(editor).toHaveCount(0);
    await expect(tags).toHaveCount(3);
    await expect(tags.filter({ hasText: '取消的标签' })).toHaveCount(0);

    // The custom addition slot uses the same native editing contract.
    await dynamic.last().click();
    await expect(editor).toBeFocused();
    await expect(editor).toHaveValue('');
    await editor.fill('自定义新增');
    await editor.press('Enter');
    await expect(editor).toHaveCount(0);
    await expect(tags).toHaveCount(4);
    await created.locator('.ui-tag-close').click();
    await expect(tags).toHaveCount(3);
    await expect(created).toHaveCount(0);
    expect(errors).toEqual([]);
  });
}
