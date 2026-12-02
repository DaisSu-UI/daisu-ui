import { expect, test } from "@playwright/test";

const scale = (locator) =>
  locator.evaluate((node) => {
    const transform = getComputedStyle(node).transform;
    return transform === "none" ? 1 : new DOMMatrixReadOnly(transform).a;
  });

for (const theme of ["light", "dark"]) {
  test(`整卡按压覆盖标题、正文和底部留白，按钮操作保留 (${theme})`, async ({
    page,
  }) => {
    const runtimeErrors = [];
    page.on('pageerror', error => runtimeErrors.push(error.message));
    page.on('console', message => {
      if (message.type() === 'error' && /TypeError|ReferenceError|circular|INTERNAL_ERROR/i.test(message.text()))
        runtimeErrors.push(message.text());
    });
    await page.goto(`/?theme=${theme}&locale=zh-CN#/ui-demo/card`);
    const card = page.locator(".ui-card-pressable:visible").first();
    await expect(card).toBeVisible();
    const touch = await page.context().newCDPSession(page);
    const start = async (locator, blank = false) => {
      await locator.scrollIntoViewIfNeeded();
      const rect = await locator.boundingBox();
      expect(rect).toBeTruthy();
      const point = {
        x: rect.x + (blank ? 40 : rect.width / 2),
        y: rect.y + rect.height / 2,
      };
      await touch.send("Input.dispatchTouchEvent", {
        type: "touchStart",
        touchPoints: [point],
      });
      return point;
    };
    const end = () =>
      touch.send("Input.dispatchTouchEvent", {
        type: "touchEnd",
        touchPoints: [],
      });
    const restored = () =>
      expect
        .poll(async () => Math.abs((await scale(card)) - 1))
        .toBeLessThan(0.005);

    // Desktop H5 must respond to an actual mouse press on empty card space.
    const footerBox = await card.locator('.ui-card-footer').boundingBox();
    await page.mouse.move(footerBox.x + 40, footerBox.y + footerBox.height / 2);
    await page.mouse.down();
    await expect.poll(() => scale(card)).toBeLessThan(0.99);
    await page.mouse.up();
    await restored();

    // Footer's empty area is deliberately included: motion belongs to the root.
    for (const [selector, blank] of [
      [".ui-card-header", false],
      [".ui-card-body", false],
      [".ui-card-footer", true],
    ]) {
      await start(card.locator(selector), blank);
      await expect.poll(() => scale(card)).toBeLessThan(0.99);
      await end();
      await restored();
    }
    await expect(page.locator(".ui-dialog")).toHaveCount(0);

    const point = await start(card.locator(".ui-card-body"));
    await expect.poll(() => scale(card)).toBeLessThan(0.99);
    await touch.send("Input.dispatchTouchEvent", {
      type: "touchMove",
      touchPoints: [{ x: point.x, y: point.y + 20 }],
    });
    await restored();
    await touch.send("Input.dispatchTouchEvent", {
      type: "touchCancel",
      touchPoints: [],
    });
    await restored();

    const button = card.locator(".ui-button");
    await start(button);
    await expect.poll(() => scale(card)).toBeLessThan(0.99);
    await expect.poll(() => scale(button)).toBeLessThan(0.99);
    await end();
    await restored();
    await expect(page.locator(".ui-dialog")).toBeVisible();
    await expect(page.locator(".ui-dialog-title")).toHaveText("岳阳楼记");
    expect(runtimeErrors).toEqual([]);
    await touch.detach();
  });
}
