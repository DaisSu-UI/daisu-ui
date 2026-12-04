import { test, expect } from '@playwright/test';

for (const theme of ['light', 'dark']) {
  test(`MapPicker glass controls preserve cancel, confirm and a single location request (${theme})`, async ({ page }, testInfo) => {
    await page.addInitScript(() => {
      const fixture = window.mapPickerFixture = { locationCalls: 0 };
      Object.defineProperty(navigator, 'geolocation', { value: {
        getCurrentPosition(_success, failure) {
          fixture.locationCalls++;
          setTimeout(() => failure({ code: 1 }), 0);
        },
      } });
      customElements.define('daisu-map', class extends HTMLElement {
        static get observedAttributes() { return ['map-config']; }
        connectedCallback() { setTimeout(() => this.emit({ type: 'ready', ...this.config.center, zoom: this.config.zoom }), 10); }
        attributeChangedCallback(_name, _old, value) {
          if (!value) return;
          this.config = JSON.parse(value);
          const query = this.config.query, reverse = this.config.reverseQuery;
          if (query && this.queryId !== query.id) {
            this.queryId = query.id;
            setTimeout(() => this.emit({ type: 'places', requestId: query.id, places: [], hasMore: false }), 0);
          }
          if (reverse && this.reverseId !== reverse.id) {
            this.reverseId = reverse.id;
            setTimeout(() => this.emit({ type: 'address', requestId: reverse.id, center: reverse.center, result: { name: '测试位置', address: '测试地址' } }), 0);
          }
        }
        emit(detail) { this.dispatchEvent(new CustomEvent('mapevent', { detail, bubbles: true, composed: true })); }
      });
    });
    const open = () => page.goto(`demo/?theme=${theme}&locale=zh-CN#/ui-demo/map-picker`);
    await open();
    const confirm = page.locator('.ui-map-picker-send .ui-button');
    await expect(confirm).toHaveClass(/ui-button-disabled/);
    await confirm.click();
    await expect(page.locator('.ui-dialog:visible')).toHaveCount(0);
    await expect.poll(() => page.evaluate(() => window.mapPickerFixture.locationCalls)).toBe(1);
    await expect(page.locator('.ui-map-picker-query-error')).toContainText('定位权限');
    await page.locator('daisu-map').evaluate(map => map.emit({ type: 'select', source: 'tap', latitude: 36.67, longitude: 117.13, zoom: 16 }));
    await expect(confirm).not.toHaveClass(/ui-button-disabled/);
    const controls = page.locator('.ui-map-picker-topbar .ui-button, .ui-map-picker-locate .ui-button');
    await expect(controls).toHaveCount(3);
    for (const button of await controls.all()) {
      await expect(button).toHaveClass(/ui-button-glass/);
      await expect(button).toHaveClass(/ui-button-round/);
      await expect(button.locator('.ui-button-label')).toHaveCount(0);
      const box = await button.boundingBox();
      expect(Math.abs(box.width - box.height)).toBeLessThanOrEqual(1);
      expect(box.width).toBeGreaterThanOrEqual(44);
    }
    await page.screenshot({ path: testInfo.outputPath(`map-picker-glass-${theme}.png`) });
    await confirm.click();
    await expect(page.locator('.ui-dialog:visible')).toContainText('测试位置');
    await page.locator('.ui-dialog:visible .ui-button').filter({ hasText: '完成' }).click();
    const before = await page.evaluate(() => window.mapPickerFixture.locationCalls);
    await page.locator('.ui-map-picker-locate .ui-button').click();
    await expect.poll(() => page.evaluate(() => window.mapPickerFixture.locationCalls)).toBe(before + 1);
    await expect(page.locator('.ui-map-picker-query-error')).toContainText('定位权限');
    expect(await page.evaluate(() => window.mapPickerFixture.locationCalls)).toBe(before + 1);
    await page.locator('.ui-map-picker-cancel .ui-button').click();
    await expect(page.locator('.ui-map-picker')).toHaveCount(0);
  });
}
