import { test, expect } from '@playwright/test';

for (const theme of ['light', 'dark']) {
  test(`MapLocation pans and zooms without changing its fixed marker (${theme})`, async ({ page }, testInfo) => {
    // 自定义地图元素契约夹具；不依赖高德 Key，真实 SDK/真机另行验收。
    await page.addInitScript(() => {
      const fixture = window.mapLocationFixture = { maps: [], locationCalls: 0, queryCalls: 0 };
      Object.defineProperty(navigator, 'geolocation', { value: { getCurrentPosition() { fixture.locationCalls++; } } });
      customElements.define('daisu-map', class extends HTMLElement {
        static get observedAttributes() { return ['map-config']; }
        connectedCallback() { fixture.maps.push(this); }
        disconnectedCallback() { this.destroyed = true; }
        attributeChangedCallback(_name, _old, value) {
          if (!value) return;
          this.config = JSON.parse(value);
          if (this.config.query || this.config.reverseQuery) fixture.queryCalls++;
        }
        emit(detail) { this.dispatchEvent(new CustomEvent('mapevent', { detail, bubbles: true, composed: true })); }
      });
    });
    await page.goto(`demo/?theme=${theme}&locale=zh-CN#/ui-demo/map-location`);
    const map = page.locator('daisu-map:visible');
    await expect(map).toBeVisible();
    await expect.poll(() => page.evaluate(() => window.mapLocationFixture.maps.length)).toBe(1);
    const before = JSON.parse(await map.getAttribute('map-config'));
    expect(before.selectable).toBe(false);
    expect(before.gestures).toBe(true);
    expect(before).toMatchObject({ pitch: 0, bearing: 0 });
    expect(before.markers[0]).toMatchObject({ latitude: 22.2677, longitude: 113.5818, draggable: false });
    const dimension = page.locator('.ui-map-location-dimension .ui-button');
    await expect(dimension).toHaveAttribute('accessibility-label', '切换到 3D 地图');
    await dimension.click();
    await expect.poll(async () => JSON.parse(await map.getAttribute('map-config')).pitch).toBe(48);
    expect(JSON.parse(await map.getAttribute('map-config')).markers).toEqual(before.markers);
    await dimension.click();
    await expect.poll(async () => JSON.parse(await map.getAttribute('map-config')).pitch).toBe(0);
    await page.evaluate(() => {
      const map = window.mapLocationFixture.maps[0];
      map.emit({ type: 'regionchange', source: 'gesture', latitude: 22.3, longitude: 113.6, zoom: 18 });
      for (const type of ['select', 'markerdragend']) map.emit({ type, source: 'gesture', latitude: 23, longitude: 114, zoom: 18 });
    });
    await expect.poll(async () => JSON.parse(await map.getAttribute('map-config')).zoom).toBe(18);
    const after = JSON.parse(await map.getAttribute('map-config'));
    expect(after.center).toEqual({ latitude: 22.3, longitude: 113.6 });
    expect(after.markers).toEqual(before.markers);
    await page.locator('.ui-map-location-recenter .ui-button').click();
    await expect.poll(async () => JSON.parse(await map.getAttribute('map-config')).center).toEqual(before.markers.map(({ latitude, longitude }) => ({ latitude, longitude }))[0]);
    expect(JSON.parse(await map.getAttribute('map-config')).zoom).toBe(18);
    expect(JSON.parse(await map.getAttribute('map-config')).markers).toEqual(before.markers);
    await expect(page.locator('.ui-map-location-coordinate')).toHaveText('22.267700, 113.581800');
    await expect(page.locator('.ui-map-picker, .ui-search, .ui-map-picker-locate')).toHaveCount(0);
    expect(await page.evaluate(() => ({ locationCalls: window.mapLocationFixture.locationCalls, queryCalls: window.mapLocationFixture.queryCalls }))).toEqual({ locationCalls: 0, queryCalls: 0 });
    const box = await page.locator('.ui-map-location-stage').boundingBox();
    expect(box.height).toBeGreaterThan(100);
    const root = await page.locator('.ui-map-location').boundingBox();
    expect(Math.abs(box.height - root.height)).toBeLessThanOrEqual(1);
    expect(Math.abs(box.y - root.y)).toBeLessThanOrEqual(1);
    const address = await page.locator('.ui-map-location-address').boundingBox();
    const recenter = await page.locator('.ui-map-location-recenter').boundingBox();
    expect(recenter.x).toBeGreaterThan(root.x + root.width / 2);
    expect(recenter.y + recenter.height).toBeLessThanOrEqual(address.y - 8);
    expect(Math.abs(address.y - recenter.y - recenter.height - 16)).toBeLessThanOrEqual(1);
    const dimensionBox = await dimension.boundingBox();
    expect(Math.abs(dimensionBox.width - dimensionBox.height)).toBeLessThanOrEqual(1);
    expect(Math.abs(dimensionBox.x - recenter.x)).toBeLessThanOrEqual(1);
    expect(Math.abs(recenter.y - dimensionBox.y - dimensionBox.height - 12)).toBeLessThanOrEqual(1);
    await page.screenshot({ path: testInfo.outputPath(`map-location-${theme}.png`) });
    await page.locator('.ui-map-location-back .ui-button').click();
    await expect(page.locator('.ui-map-location')).toHaveCount(0);
    await expect.poll(() => page.evaluate(() => window.mapLocationFixture.maps[0].destroyed)).toBe(true);
  });
}
