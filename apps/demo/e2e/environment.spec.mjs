import { test, expect } from "@playwright/test";

test("About previews apply across the Demo and restore system sizing", async ({ page }) => {
  await page.goto('/?theme=light&locale=zh-CN#/ui-demo/about');
  const preview = page.locator('.demo-about-font-body').first();
  await expect(preview).toBeVisible();
  const fontLabels = page.locator('.demo-about-font-options .ui-choice-label x-text');
  await expect(fontLabels).toHaveText(['跟随系统', '标准 100%', '较大 125%', '大号 150%', '特大 200%']);
  for (const label of await fontLabels.all()) await expect(label).toBeVisible();
  const input = page.locator('.demo-about-font-preview input').first();
  await input.fill('切换字号保留这段文字');
  await page.locator('.demo-about-font-options .ui-choice').filter({hasText:'大号 150%'}).click();
  await expect.poll(() => preview.evaluate(node => parseFloat(getComputedStyle(node).fontSize))).toBe(21);
  await expect(input).toHaveValue('切换字号保留这段文字');
  await expect(page.locator('.demo-about-font-status .ui-cell-value')).toHaveText('150%');
  await page.getByText('预览弹层', {exact:true}).click();
  const popupText = page.getByText('弹层字号也会同步调整。', {exact:true});
  await expect(popupText).toBeVisible();
  await expect.poll(() => popupText.evaluate(node => parseFloat(getComputedStyle(node).fontSize))).toBe(21);
  await page.getByText('关闭预览', {exact:true}).click();
  await page.locator('.demo-about-font-options .ui-choice').filter({hasText:'特大 200%'}).click();
  await expect.poll(() => preview.evaluate(node => parseFloat(getComputedStyle(node).fontSize))).toBe(28);
  await page.screenshot({path:'artifacts/about-font-200.png'});
  await page.locator('.page:visible .ui-demo-tabbar-item').filter({hasText:'Demo'}).click();
  await expect(page).toHaveURL(/#\/ui-demo\/index$/);
  await expect.poll(() => page.locator('.ui-demo-home-description:visible').evaluate(node => parseFloat(getComputedStyle(node).fontSize))).toBe(28);
  await page.locator('.ui-demo-home:visible .ui-demo-tabbar-item').filter({hasText:'关于我们'}).click();
  await page.locator('.demo-about-font-options:visible .ui-choice').filter({hasText:'跟随系统'}).click();
  await expect.poll(() => preview.evaluate(node => parseFloat(getComputedStyle(node).fontSize))).toBe(14);
});

test("window resize and browser font updates preserve the route and input draft", async ({
  page,
}) => {
  await page.goto("/?theme=light&locale=zh-CN#/ui-demo/input");
  const input = page.locator(".ui-textfield-native input").first();
  await expect(input).toBeVisible();
  await input.fill("保留输入草稿");
  const initial = await input.evaluate((node) =>
    Number.parseFloat(getComputedStyle(node).fontSize),
  );
  await page.setViewportSize({ width: 900, height: 800 });
  await expect(input).toHaveValue("保留输入草稿");
  await expect(page).toHaveURL(/#\/ui-demo\/input$/);
  // Exercise the browser host's real ResizeObserver -> GlobalProps path. A
  // manually injected Flutter-style event can race the browser resize snapshot.
  await page.evaluate(() => {
    document.querySelector('body > span').style.fontSize = '24px';
  });
  await expect.poll(() => page.evaluate(() =>
    document.querySelector('lynx-view').globalProps.fontScale,
  )).toBe(1.5);
  await expect
    .poll(() =>
      input.evaluate((node) =>
        Number.parseFloat(getComputedStyle(node).fontSize),
      ),
    )
    .toBeCloseTo(initial * 1.5, 1);
  await expect(input).toHaveValue("保留输入草稿");
  await expect
    .poll(() => input.evaluate((node) => node.getBoundingClientRect().height))
    .toBeGreaterThanOrEqual(29);
  await page.screenshot({ path: "artifacts/environment-expanded-font.png" });
  await page.setViewportSize({ width: 375, height: 800 });
  await expect(input).toHaveValue("保留输入草稿");
});
