import { test, expect } from "@playwright/test";

for (const theme of ["light", "dark"]) {
  test(`${theme}: deferred QR examples mount and export a visible bitmap in H5`, async ({ page }) => {
    test.setTimeout(60000);
    await page.goto(`/?theme=${theme}#/ui-demo/qr-code`);
    const panels = page.locator(".demo-qr-page .demo-deferred-panel");
    await expect(panels).toHaveCount(11);
    for (const panel of await panels.all()) {
      await panel.scrollIntoViewIfNeeded();
      await expect(panel.locator(".ui-qr-code")).toBeVisible();
    }
    await page.getByText("导出二维码", { exact: true }).click();
    const image = page.locator(".demo-qr-result img");
    await expect(image).toHaveAttribute("src", /^data:image\/png/);
    await expect.poll(() => image.evaluate(node => node.complete && node.naturalWidth > 0)).toBe(true);
  });
  test(`${theme}: tooltip remeasures wrapped content without shrinking its text`, async ({ page }) => {
    await page.goto(`/?theme=${theme}#/ui-demo/tooltip`);
    const sample = page.locator(".demo-example").filter({ has: page.locator('.demo-example-title[data-demotitle="动态内容与位置更新"]') });
    await sample.getByText("动态内容", { exact: true }).click();
    const bubble = sample.locator(".ui-tooltip-panel:visible");
    for (const width of [150, 90, 150, 90]) {
      await bubble.locator(".ui-button").click();
      await expect(bubble).toContainText(`${width}px`);
      await expect.poll(async () => {
        const text = await bubble.locator(".demo-tooltip-width").boundingBox();
        const button = await bubble.locator(".ui-button").boundingBox();
        const panel = await bubble.boundingBox();
        return text && button && panel && text.y + text.height <= button.y + 0.5 && button.y + button.height <= panel.y + panel.height + 0.5;
      }).toBe(true);
    }
  });
  test(`${theme}: popover stays open through repeated content resizing`, async ({ page }) => {
    await page.goto(`/?theme=${theme}#/ui-demo/popover`);
    const sample = page.locator(".demo-example").filter({ has: page.locator('.demo-example-title[data-demotitle="动态内容与位置更新"]') });
    await sample.locator(".ui-button").filter({ has: page.getByText("动态内容", { exact: true }) }).click();
    const bubble = sample.locator(".ui-popover-panel:visible");
    await expect(bubble).toBeVisible();
    for (const width of [250, 150, 250]) {
      await bubble.locator(".ui-button").click();
      await expect(bubble).toBeVisible();
      await expect(bubble).toContainText(`当前宽度：${width}px`);
      const rect = await bubble.boundingBox();
      expect(rect.x).toBeGreaterThanOrEqual(0);
      expect(rect.x + rect.width).toBeLessThanOrEqual(page.viewportSize().width);
    }
  });
  test(`${theme}: every deferred table mounts when visited`, async ({ page }) => {
    test.setTimeout(60000);
    await page.goto(`/?theme=${theme}#/ui-demo/table`);
    const samples = page.locator(".demo-table-page .demo-example");
    await expect(samples).toHaveCount(14);
    for (const sample of await samples.all()) {
      await sample.locator(".demo-deferred-panel").scrollIntoViewIfNeeded();
      await expect(sample.locator(".ui-table")).toBeVisible();
    }
    await expect(page.locator(".demo-table-page .ui-table")).toHaveCount(14);
  });

  test(`${theme}: deferred swipers render and offscreen autoplay pauses`, async ({ page }) => {
    test.setTimeout(60000);
    await page.goto(`/?theme=${theme}#/ui-demo/swiper`);
    const samples = page.locator(".demo-swiper-page .demo-example");
    await expect(samples).toHaveCount(10);
    for (const sample of await samples.all()) {
      await sample.locator(".demo-deferred-panel").scrollIntoViewIfNeeded();
      await expect(sample.locator(".ui-swiper")).toBeVisible();
    }
    await expect(page.locator(".demo-swiper-page .ui-swiper")).toHaveCount(10);
    const first = samples.first().locator(".ui-swiper");
    const active = () => first.locator(".ui-swiper-dot").evaluateAll(nodes => nodes.findIndex(node => node.classList.contains("ui-swiper-dot-active")));
    const before = await active();
    // Longer than the demo's 5-second autoplay interval.
    await page.waitForTimeout(5500);
    expect(await active()).toBe(before);
    await first.scrollIntoViewIfNeeded();
    await expect.poll(active, { timeout: 8000 }).not.toBe(before);
  });
}
