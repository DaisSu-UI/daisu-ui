import { test, expect } from "@playwright/test";

test("icon catalog opens and remains searchable", async ({ page }) => {
  test.setTimeout(60000);
  await page.goto("/?theme=light&locale=zh-CN#/ui-demo/icon", {
    waitUntil: "domcontentloaded",
  });
  await expect(page.locator(".ui-demo-navbar-title:visible")).toContainText(
    "Icon",
  );
  await expect(page.locator(".demo-icon-item:visible").first()).toBeVisible();
  const firstName = await page.locator(".demo-icon-name:visible").first().textContent();
  const firstRow = page.locator(".demo-icon-grid-row:visible").first();
  await expect(firstRow.locator(".demo-icon-item")).toHaveCount(4);
  const tiles = await firstRow.locator(".demo-icon-item").evaluateAll(nodes => nodes.map(node => {
    const rect = node.getBoundingClientRect();
    return { x: rect.x, y: rect.y, right: rect.right, width: rect.width };
  }));
  for (const tile of tiles) {
    expect(tile.width).toBeGreaterThan(0);
    expect(Math.abs(tile.y - tiles[0].y)).toBeLessThan(1);
    expect(tile.x).toBeGreaterThanOrEqual(0);
    expect(tile.right).toBeLessThanOrEqual(430);
  }
  await page.locator(".demo-icon-search input").fill("bold");
  await expect(page.locator(".demo-icon-name:visible").first()).toContainText("bold");
  await page.locator(".demo-icon-search .ui-textfield-clear").click();
  await expect(page.locator(".demo-icon-search input")).toHaveValue("");
  await expect(page.locator(".demo-icon-name:visible").first()).toHaveText(firstName);
  await page.locator(".demo-icon-search input").fill("zzznotfound");
  await expect(page.locator(".demo-icon-empty")).toBeVisible();
  await page.locator(".demo-icon-search .ui-textfield-clear").click();
  await expect(page.locator(".demo-icon-search input")).toHaveValue("");
  await expect(page.locator(".demo-icon-empty")).toHaveCount(0);
  await expect(page.locator(".demo-icon-item:visible").first()).toBeVisible();
  await expect(page.locator(".demo-icon-name:visible").first()).toHaveText(firstName);
  await page.locator(".demo-icon-item:visible").first().click();
  await expect(page.locator(".demo-icon-notice")).toContainText(firstName);
  await page.screenshot({ path: "artifacts/icon-search.png" });
});
