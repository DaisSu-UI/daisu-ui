import { test, expect } from "@playwright/test";

for (const theme of ["light", "dark"]) {
  test(`icon catalog opens and remains searchable (${theme})`, async ({
    page,
  }) => {
    test.setTimeout(60000);
    await page.goto(`/?theme=${theme}&locale=zh-CN#/ui-demo/icon`, {
      waitUntil: "domcontentloaded",
    });
    await expect(page.locator(".ui-demo-navbar-title:visible")).toContainText(
      "Icon",
    );
    await expect(page.locator(".demo-icon-item:visible").first()).toBeVisible();
    const firstName = await page
      .locator(".demo-icon-name:visible")
      .first()
      .textContent();
    const firstRow = page.locator(".demo-icon-grid-row:visible").first();
    await expect(firstRow.locator(".demo-icon-item")).toHaveCount(4);
    const tiles = await firstRow
      .locator(".demo-icon-item")
      .evaluateAll((nodes) =>
        nodes.map((node) => {
          const rect = node.getBoundingClientRect();
          return { x: rect.x, y: rect.y, right: rect.right, width: rect.width };
        }),
      );
    for (const tile of tiles) {
      expect(tile.width).toBeGreaterThan(0);
      expect(Math.abs(tile.y - tiles[0].y)).toBeLessThan(1);
      expect(tile.x).toBeGreaterThanOrEqual(0);
      expect(tile.right).toBeLessThanOrEqual(430);
    }
    const search = page.locator(".demo-icon-search.ui-search");
    const cover = search.locator(".ui-search-cover");
    const assertPlaceholderCentered = async () => {
      await expect(cover).toBeVisible();
      const [area, glyph, label] = await Promise.all([
        cover.boundingBox(),
        cover.locator(".ui-search-glyph").boundingBox(),
        cover.locator(".ui-search-placeholder").boundingBox(),
      ]);
      expect(area).toBeTruthy();
      expect(glyph).toBeTruthy();
      expect(label).toBeTruthy();
      expect(
        Math.abs(glyph.y + glyph.height / 2 - label.y - label.height / 2),
      ).toBeLessThan(1);
      expect(
        Math.abs(
          (glyph.x + label.x + label.width) / 2 - area.x - area.width / 2,
        ),
      ).toBeLessThan(1);
    };
    await assertPlaceholderCentered();
    await search.screenshot({ path: `artifacts/icon-search-${theme}-aligned.png` });
    await cover.click();
    await expect(cover).toHaveCount(0);
    await page.locator(".demo-icon-search input").fill("bold");
    await expect(page.locator(".demo-icon-name:visible").first()).toContainText(
      "bold",
    );
    await search.locator(".ui-search-clear").click();
    await expect(page.locator(".demo-icon-search input")).toHaveValue("");
    await expect(page.locator(".demo-icon-name:visible").first()).toHaveText(
      firstName,
    );
    await assertPlaceholderCentered();
    await cover.click();
    await page.locator(".demo-icon-search input").fill("zzznotfound");
    await expect(page.locator(".demo-icon-empty")).toBeVisible();
    await search.locator(".ui-search-clear").click();
    await expect(page.locator(".demo-icon-search input")).toHaveValue("");
    await expect(page.locator(".demo-icon-empty")).toHaveCount(0);
    await expect(page.locator(".demo-icon-item:visible").first()).toBeVisible();
    await expect(page.locator(".demo-icon-name:visible").first()).toHaveText(
      firstName,
    );
    await assertPlaceholderCentered();
    await page.locator(".demo-icon-item:visible").first().click();
    await expect(page.locator(".demo-icon-notice")).toContainText(firstName);
    await page.screenshot({ path: `artifacts/icon-search-${theme}.png` });
  });
}
