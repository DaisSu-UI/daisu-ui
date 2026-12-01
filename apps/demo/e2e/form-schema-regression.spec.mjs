import { test, expect } from '@playwright/test';

// Exercise the public demo inputs and Form.validate(), rather than a duplicate
// schema: the amount row owns both inputs, and hidden fields are unregistered.
for (const theme of ['light', 'dark']) {
  for (const engine of ['zod', 'custom']) {
    test(`${theme}/${engine}: complex form Unicode, amount row and conditional discount`, async ({ page }) => {
      await page.goto(`/?theme=${theme}&locale=zh-CN#/ui-demo/form-complex`);
      const form = page.locator('.demo-form-complex .ui-form');
      await expect(form).toBeVisible();
      const row = (title) => form.locator('.ui-form-item').filter({
        has: page.locator('.ui-cell-title').filter({ hasText: new RegExp(`^${title}$`) }),
      });
      const submit = () => page.locator('.demo-form-complex-footer .ui-button').click();
      const name = row('优惠券名称');
      const engineSwitch = row('校验引擎').locator('.ui-switch');
      await expect(engineSwitch).toHaveClass(/ui-switch-active/);
      if (engine === 'custom') {
        // Exercise the first interaction directly after the MTS frame is visible;
        // Switch must preserve events replayed before its initial passive effect.
        await engineSwitch.click();
        await expect(engineSwitch).not.toHaveClass(/ui-switch-active/);
      }
      await name.locator('input').fill('夏日活动优惠');
      await expect(name.locator('.ui-textfield-count')).toHaveText(/6\s*\/\s*20/);

      await submit();
      // An untouched required field proves the public submit ran validation.
      await expect(row('推广平台').locator('.ui-form-item-error')).toHaveText('请选择推广平台');
      await expect(row('优惠方式').locator('.ui-form-item-error')).toHaveText('请选择优惠方式');
      await expect(name.locator('.ui-form-item-error')).toHaveCount(0);
      await name.locator('input').fill('夏日活动优');
      await submit();
      await expect(name.locator('.ui-form-item-error')).toHaveText('优惠券名称6个字以上');
      await name.locator('input').fill('夏日活动优惠');

      const amount = row('券面额');
      await amount.locator('input').nth(0).fill('100');
      await amount.locator('input').nth(1).fill('');
      await submit();
      await expect(amount.locator('.ui-form-item-error')).toHaveText('请输入满减金额');
      await amount.locator('input').nth(1).fill('10');
      await submit();
      await expect(amount.locator('.ui-form-item-error')).toHaveCount(0);
      await expect(name.locator('.ui-form-item-error')).toHaveCount(0);

      const discount = row('折扣');
      await discount.locator('input').fill('');
      await submit();
      await expect(discount.locator('.ui-form-item-error')).toHaveText('请输入优惠金额');
      const discountSwitch = row('开启折扣').locator('.ui-switch');
      await discountSwitch.click();
      await expect(discount).toHaveCount(0);
      await submit();
      await expect(form.locator('.ui-form-item-error').filter({ hasText: '请输入优惠金额' })).toHaveCount(0);
      // Remounting restores conditional validation without stale error state.
      await discountSwitch.click();
      await expect(discount.locator('input')).toHaveValue('');
      await submit();
      await expect(discount.locator('.ui-form-item-error')).toHaveText('请输入优惠金额');
    });
  }
}
