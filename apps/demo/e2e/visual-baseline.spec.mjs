import { test, expect } from "@playwright/test";

// These are reviewed H5 baselines. Android evidence remains a separate gate.
for (const theme of ["light", "dark"]) {
  for (const id of [
    "button",
    "cell",
    "divider",
    "form-detail",
    "navbar",
    "input",
    "avatar",
    "steps",
  ]) {
    test(`baseline ${theme} ${id}`, async ({ page }) => {
      await page.setViewportSize({ width: 360, height: 812 });
      await page.goto(`/?theme=${theme}&locale=zh-CN#/ui-demo/${id}`);
      await expect(page.locator(".ui-demo-navbar-title:visible")).toBeVisible();
      await page.evaluate(() => document.fonts.ready);
      await expect(page).toHaveScreenshot(`${id}-${theme}.png`, {
        animations: "disabled",
        maxDiffPixelRatio: 0.001,
      });
    });
  }
}
