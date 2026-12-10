import { test, expect } from '@playwright/test';

test('clear and suffix glyphs sit together in a compact form input', async ({ page }) => {
  await page.goto('/?theme=light&locale=zh-CN#/ui-demo/form-complex');
  const row = page.locator('.demo-form-complex .ui-form-item').filter({ hasText: '歪比巴卜' });
  const input = row.locator('input');
  const clear = row.locator('.ui-textfield-clear');
  const suffixGlyph = row.locator('.ui-textfield-suffix .ui-icon');
  await expect(suffixGlyph).toBeVisible();
  const before = await suffixGlyph.boundingBox();
  await input.fill('1231231231231231231231231');
  await expect(clear).toBeVisible();
  const clearGlyph = await clear.locator('.ui-icon').boundingBox();
  const suffix = await suffixGlyph.boundingBox();
  expect(suffix.x - clearGlyph.x - clearGlyph.width).toBeCloseTo(8, 0);
  expect(suffix.x).toBeCloseTo(before.x, 0);
  await clear.click();
  await expect(input).toHaveValue('');
});

test('clearable form rows keep their height while typing and clearing', async ({ page }) => {
  await page.goto('/?theme=light&locale=zh-CN#/ui-demo/form-complex');
  const row = page.locator('.demo-form-complex .ui-form-item').filter({ hasText: '玛卡巴卡' });
  const input = row.locator('input');
  const clear = row.locator('.ui-textfield-clear');
  const height = () => row.evaluate(element => element.getBoundingClientRect().height);
  await expect(input).toBeVisible();
  const emptyHeight = await height();
  expect(emptyHeight).toBe(44);
  await input.fill('13800138000');
  await expect(clear).toBeVisible();
  expect(await height()).toBe(emptyHeight);
  const clearBox = await clear.boundingBox();
  expect(clearBox.height).toBe(20);
  expect(clearBox.width).toBe(18);
  await clear.click();
  await expect(input).toHaveValue('');
  await expect(clear).toHaveCount(0);
  expect(await height()).toBe(emptyHeight);
});

test('controls use compact heights in form rows and the inactive switch draws its track only', async ({ page }) => {
  await page.goto('/?theme=light&locale=zh-CN#/ui-demo/form-complex');
  const row = title => page.locator('.demo-form-complex .ui-form-item').filter({ hasText: title });
  const coupon = row('优惠券名称');
  const help = coupon.locator('.ui-textfield-suffix');
  await expect(help).toBeVisible();
  expect((await help.boundingBox()).width).toBe(18);
  expect((await coupon.boundingBox()).height).toBe(44);
  await coupon.locator('input').fill('夏日活动优惠');
  await expect(coupon.locator('.ui-textfield-count')).toHaveText(/6\s*\/\s*20/);
  expect((await coupon.boundingBox()).height).toBe(44);
  await help.click();
  await expect(page.getByText('优惠券提示信息', { exact: true })).toBeVisible();

  for (const name of ['投放优先级', '投放标签', '活动评分', '预算强度']) {
    expect((await row(name).boundingBox()).height).toBe(48);
  }
  expect((await row('滑块验证').boundingBox()).height).toBe(56);
  const quantity = row('发货数量');
  expect((await quantity.boundingBox()).height).toBe(52);
  const plus = quantity.locator('.ui-input-number-plus');
  await plus.click({ position: { x: 26, y: 14 } });
  await expect(quantity.locator('input')).toHaveValue('2');
  const switchControl = row('表单项布局').locator('.ui-switch');
  await expect(switchControl).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
  expect((await switchControl.locator('.ui-switch-track').boundingBox()).height).toBe(24);
  expect((await switchControl.boundingBox()).height).toBe(24);
});

test('light form uses a half-pixel divider, subdued unchecked icons and a borderless slider thumb', async ({ page }) => {
  await page.goto('/?theme=light&locale=zh-CN#/ui-demo/form-complex');
  const row = title => page.locator('.demo-form-complex .ui-form-item').filter({ hasText: title });
  for (const title of ['投放优先级', '投放标签', '已阅读并同意']) {
    await expect(row(title).locator('.ui-choice-light .ui-icon-svg').first()).toHaveAttribute('content', /#e5e6eb/i);
  }
  const divider = row('投放标签').locator('.ui-cell-border');
  await expect(divider).toHaveCSS('background-color', 'rgb(229, 230, 235)');
  expect((await divider.boundingBox()).height).toBeCloseTo(0.5, 1);
  const slider = row('预算强度').locator('.ui-slider');
  await expect(slider.locator('.ui-slider-handle')).toHaveCSS('border-top-width', '0px');
  await expect(slider.locator('.ui-slider-track')).toHaveCSS('background-color', 'rgb(229, 230, 235)');
});

test('search actions fit the 36px field and clear from the edge', async ({ page }) => {
  await page.goto('/?theme=light&locale=zh-CN#/ui-demo/search');
  const search = page.locator('.ui-search').first();
  const field = search.locator('.ui-search-field');
  const input = search.locator('input');
  await expect(field).toHaveCSS('height', '36px');
  await expect(search.locator('.ui-search-cancel')).toHaveCSS('height', '36px');
  await input.fill('Daisu');
  const clear = search.locator('.ui-search-clear');
  await expect(clear).toBeVisible();
  expect(await clear.boundingBox()).toMatchObject({ width: 20, height: 36 });
  await clear.click({ position: { x: 18, y: 18 } });
  await expect(input).toHaveValue('');
  await expect(field).toHaveCSS('height', '36px');
});

test.describe('compact form with browser touch input at 200% text size', () => {
  test.use({ hasTouch: true, viewport: { width: 320, height: 840 } });

  test('the quantity fits and the space next to the clear icon leaves the value intact', async ({ page }) => {
    await page.goto('/?theme=light&locale=zh-CN#/ui-demo/form-complex');
    const row = title => page.locator('.demo-form-complex .ui-form-item').filter({ hasText: title });
    const quantity = row('发货数量').locator('input');
    await expect(quantity).toBeVisible();
    await page.evaluate(() => { document.querySelector('body > span').style.fontSize = '32px'; });
    await expect(quantity).toHaveCSS('font-size', '28px');
    await quantity.fill('123');
    await quantity.blur();
    await expect(quantity).toHaveValue('123');
    expect((await quantity.boundingBox()).width).toBe(72);

    const inputRow = row('歪比巴卜');
    const input = inputRow.locator('input');
    await input.fill('12345678901234567890');
    await input.blur();
    const clear = inputRow.locator('.ui-textfield-clear');
    const edge = { x: 16, y: 20 };
    await clear.tap({ trial: true, position: edge });
    const clearBox = await clear.boundingBox();
    const suffixBox = await inputRow.locator('.ui-textfield-suffix').boundingBox();
    expect(suffixBox.x - clearBox.x - clearBox.width).toBeCloseTo(8, 0);
    await page.touchscreen.tap((clearBox.x + clearBox.width + suffixBox.x) / 2, clearBox.y + edge.y);
    await expect(input).toHaveValue('12345678901234567890');
    await clear.tap({ position: edge });
    await expect(input).toHaveValue('');
  });
});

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
      const submit = () => page.locator('.demo-form-complex-submit').click();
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
