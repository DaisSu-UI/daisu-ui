import { test, expect } from '@playwright/test';

test.use({ actionTimeout: 10000 });

const block = (page, title) => page.locator('.demo-example').filter({
  has: page.locator(`.demo-example-title[data-demotitle="${title}"]`),
});
const namedRow = (page, form, title) => form.locator('.ui-form-item').filter({
  has: page.locator('.ui-cell-title').filter({ hasText: new RegExp(`^${title}$`) }),
});
const action = (scope, label) => scope.locator('.ui-button').filter({ hasText: new RegExp(`^${label}$`) });
const watchErrors = page => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  return errors;
};

for (const theme of ['light', 'dark']) {
  test(`${theme}: Search callbacks, prefix selection and filter dismissal`, async ({ page }) => {
    const errors = watchErrors(page);
    await page.goto(`/?theme=${theme}&locale=zh-CN#/ui-demo/search`);
    const basic = block(page, '基础用法');
    await basic.locator('.ui-search-cover').click();
    await expect(basic.locator('input')).toBeFocused();
    await basic.locator('input').fill('订单 English 123');
    await basic.locator('input').press('Enter');
    await expect(page.locator('.ui-toast-msg:visible')).toHaveText('搜索订单 English 123');
    await basic.locator('.ui-search-clear').click();
    await expect(basic.locator('input')).toHaveValue('');
    await expect(page.locator('.ui-toast-msg:visible')).toHaveText('清空');
    await basic.locator('.ui-search-cover').click();
    await basic.locator('input').fill('取消仍保留');
    await basic.locator('.ui-search-cancel').click();
    await expect(page.locator('.ui-toast-msg:visible')).toHaveText('取消');
    await expect(basic.locator('input')).toHaveValue('取消仍保留');

    const prefix = block(page, '自定义左侧插槽').locator('.demo-search-type');
    const panels = page.locator('.ui-popover-panel:visible');
    await prefix.click();
    await expect(panels).toHaveCount(1);
    await panels.locator('.ui-popover-menu-item').filter({ hasText: /^订单号$/ }).click();
    await expect(prefix).toHaveText('订单号');
    await expect(panels).toHaveCount(0);

    // Opening the right filter closes the currently open left prefix menu.
    await prefix.click();
    await expect(panels.locator('.ui-popover-menu-item').filter({ hasText: /^退款单号$/ })).toBeVisible();
    const filterSample = block(page, '自定义右侧插槽');
    const filter = filterSample.locator('.demo-search-filter');
    const caret = filter.locator('.ui-icon-svg');
    const closedCaret = await caret.getAttribute('content');
    await filter.click();
    await expect(panels).toHaveCount(1);
    await expect(panels.locator('.ui-popover-menu-item')).toHaveText(['气泡文本', '气泡文本', '气泡文本']);
    await expect(caret).not.toHaveAttribute('content', closedCaret);
    await filter.click();
    await expect(panels).toHaveCount(0);
    await expect(caret).toHaveAttribute('content', closedCaret);
    await filter.click();
    await expect(panels).toHaveCount(1);
    await filterSample.locator('.demo-example-title').click();
    await expect(panels).toHaveCount(0);
    await expect(caret).toHaveAttribute('content', closedCaret);
    await expect(prefix).toHaveText('订单号');
    expect(errors).toEqual([]);
  });

  test(`${theme}: DynamicForm rows retain values, delete to zero and validate with both engines`, async ({ page }) => {
    const errors = watchErrors(page);
    for (const engine of ['zod', 'custom']) {
      await test.step(engine, async () => {
        await page.goto(`/?theme=${theme}&locale=zh-CN#/ui-demo/form-dynamic`);
        const form = page.locator('.demo-form-dynamic .ui-form');
        await expect(form).toBeVisible();
        if (engine === 'custom') {
          const engineSwitch = namedRow(page, form, '校验引擎').locator('.ui-switch');
          await engineSwitch.click();
          await expect(engineSwitch).not.toHaveClass(/ui-switch-active/);
        }
        const name = namedRow(page, form, '歪比巴卜名');
        const phones = form.locator('.ui-form-item').filter({
          has: page.locator('.ui-cell-title').filter({ hasText: /^玛卡巴卡单号\d+$/ }),
        });
        const actions = form.locator('.demo-form-dynamic-actions');
        const submit = () => action(actions, '提交').click();
        await expect(phones).toHaveCount(1);
        await submit();
        await expect(name.locator('.ui-form-item-error')).toHaveText('请输入歪比巴卜');
        await expect(phones.nth(0).locator('.ui-form-item-error')).toHaveText('玛卡巴卡单号0');
        await name.locator('input').fill('验收姓名');
        await phones.nth(0).locator('input').fill('phone-A');
        await action(actions, '添加').click();
        await action(actions, '添加').click();
        await expect(phones).toHaveCount(3);
        await phones.nth(1).locator('input').fill('phone-B');
        await phones.nth(2).locator('input').fill('phone-C');
        await action(actions, '删除').click();
        await expect(phones).toHaveCount(2);
        await expect(phones.nth(0).locator('input')).toHaveValue('phone-A');
        await expect(phones.nth(1).locator('input')).toHaveValue('phone-B');
        await action(actions, '添加').click();
        await expect(phones).toHaveCount(3);
        await expect(phones.nth(2).locator('input')).toHaveValue('');
        await submit();
        await expect(phones.nth(2).locator('.ui-form-item-error')).toHaveText('玛卡巴卡单号2');
        await expect(phones.nth(0).locator('.ui-form-item-error')).toHaveCount(0);
        await expect(phones.nth(1).locator('.ui-form-item-error')).toHaveCount(0);
        await phones.nth(2).locator('input').fill('phone-D');
        await submit();
        await expect(page.locator('.ui-toast-msg:visible')).toHaveText('校验通过');
        await expect(form.locator('.ui-form-item-error')).toHaveCount(0);
        for (let remaining = 2; remaining >= 0; remaining--) {
          await action(actions, '删除').click();
          await expect(phones).toHaveCount(remaining);
        }
        await name.locator('input').fill('');
        await submit();
        await expect(name.locator('.ui-form-item-error')).toHaveText('请输入歪比巴卜');
        await expect(form.locator('.ui-form-item-error')).toHaveCount(1);
        await action(actions, '添加').click();
        await expect(phones).toHaveCount(1);
        await expect(phones.locator('input')).toHaveValue('');
        await name.locator('input').fill('重新添加');
        await submit();
        await expect(phones.locator('.ui-form-item-error')).toHaveText('玛卡巴卡单号0');
        await phones.locator('input').fill('phone-E');
        await submit();
        await expect(page.locator('.ui-toast-msg:visible')).toHaveText('校验通过');
        await expect(form.locator('.ui-form-item-error')).toHaveCount(0);
      });
    }
    expect(errors).toEqual([]);
  });

  test(`${theme}: Grid push preserves history and replace skips the replaced page`, async ({ page }) => {
    const errors = watchErrors(page);
    await page.goto(`/?theme=${theme}&locale=zh-CN#/ui-demo/display`);
    await expect(page.locator('.ui-demo-navbar-title:visible')).toHaveText('数据展示');
    await page.locator('.ui-demo-category-scroll:visible .ui-cell').filter({
      has: page.getByText('Grid 宫格', { exact: true }),
    }).click();
    await expect(page).toHaveURL(/#\/ui-demo\/grid$/);
    await expect(page.locator('.ui-demo-navbar-title:visible')).toHaveText('Grid 宫格');
    const navigation = block(page, '页面导航');
    await navigation.getByText('Navigate to ...', { exact: true }).click();
    await expect(page).toHaveURL(/#\/ui-demo\/button$/);
    await expect(page.locator('.ui-demo-navbar-title:visible')).toHaveText('Button 按钮');
    await page.goBack();
    await expect(page).toHaveURL(/#\/ui-demo\/grid$/);
    await expect(page.locator('.ui-demo-navbar-title:visible')).toHaveText('Grid 宫格');
    await page.goForward();
    await expect(page).toHaveURL(/#\/ui-demo\/button$/);
    await expect(page.locator('.ui-demo-navbar-title:visible')).toHaveText('Button 按钮');
    await page.locator('.ui-demo-navbar-back:visible').click();
    await expect(page).toHaveURL(/#\/ui-demo\/grid$/);
    await expect(page.locator('.ui-demo-navbar-title:visible')).toHaveText('Grid 宫格');
    await navigation.getByText('Redirect to ...', { exact: true }).click();
    await expect(page).toHaveURL(/#\/ui-demo\/button$/);
    await expect(page.locator('.ui-demo-navbar-title:visible')).toHaveText('Button 按钮');
    await page.locator('.ui-demo-navbar-back:visible').click();
    await expect(page).toHaveURL(/#\/ui-demo\/display$/);
    await expect(page.locator('.ui-demo-navbar-title:visible')).toHaveText('数据展示');
    expect(errors).toEqual([]);
  });
}
