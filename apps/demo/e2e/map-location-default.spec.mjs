import { test, expect } from '@playwright/test';

test.use({ viewport: { width: 536, height: 1085 } });

for (const theme of ['light', 'dark']) {
  test(`served MapPicker shows three round glass icon controls (${theme})`, async ({ page }, testInfo) => {
    await page.goto(`/?theme=${theme}&locale=zh-CN#/ui-demo/map-picker`);
    const controls = page.locator('.ui-map-picker-topbar .ui-button, .ui-map-picker-locate .ui-button');
    await expect(controls).toHaveCount(3);
    for (const button of await controls.all()) {
      await expect(button).toHaveClass(/ui-button-glass/);
      await expect(button).toHaveClass(/ui-button-round/);
      await expect(button.locator('.ui-button-label')).toHaveCount(0);
      const box = await button.boundingBox();
      expect(Math.abs(box.width - box.height)).toBeLessThanOrEqual(1);
    }
    await page.screenshot({ path: testInfo.outputPath(`map-picker-round-glass-${theme}.png`) });
    await page.locator('.ui-map-picker-cancel .ui-button').click();
    await expect(page.locator('.ui-map-picker')).toHaveCount(0);
  });
  test(`served MapLocation starts in 2D and keeps its visible dimension control (${theme})`, async ({ page }, testInfo) => {
    // Inspect the actual served Demo bundle, without replacing the map element.
    await page.goto(`/?theme=${theme}&locale=zh-CN#/ui-demo/map-location`);
    const map = page.locator('daisu-map:visible');
    const config = async () => JSON.parse(await map.getAttribute('map-config'));
    await expect(map).toBeVisible();
    await expect.poll(async () => ({ pitch: (await config()).pitch, bearing: (await config()).bearing })).toEqual({ pitch: 0, bearing: 0 });
    const markers = (await config()).markers;
    const control = page.locator('.ui-map-location-dimension .ui-button');
    await expect(control).toBeVisible();
    await expect(control).toHaveAttribute('accessibility-label', '切换到 3D 地图');
    await control.click();
    await expect.poll(async () => (await config()).pitch).toBe(48);
    expect((await config()).markers).toEqual(markers);
    await control.click();
    await expect.poll(async () => (await config()).pitch).toBe(0);
    const [dimension, locate] = await Promise.all([control.boundingBox(), page.locator('.ui-map-location-recenter .ui-button').boundingBox()]);
    expect(dimension.y + dimension.height).toBeLessThan(locate.y);
    expect(Math.abs(dimension.width - dimension.height)).toBeLessThanOrEqual(1);
    await page.screenshot({ path: testInfo.outputPath(`map-location-default-2d-${theme}.png`) });
    await control.click();
    await expect.poll(async () => (await config()).pitch).toBe(48);
    await page.locator('.ui-map-location-back .ui-button').click();
    await expect(page.locator('.ui-map-location')).toHaveCount(0);
    await page.evaluate(() => { location.hash = '/ui-demo/map-location'; });
    await expect(map).toBeVisible();
    await expect.poll(async () => (await config()).pitch).toBe(0);
    await expect(control).toHaveAttribute('accessibility-label', '切换到 3D 地图');
    expect((await config()).markers).toEqual(markers);
  });
}
