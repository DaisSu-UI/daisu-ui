import { test, expect } from "@playwright/test";

for (const theme of ["light", "dark"])
  test(`arrow-only home cells leave room for their title ${theme}`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 812 });
    await page.goto(`/?theme=${theme}&locale=zh-CN#/`);
    await page.locator('.ui-collapse-header').filter({ hasText: '反馈' }).click();
    const cell = page.locator('.ui-demo-category-components .ui-cell').filter({ hasText: 'FloatingPanel 浮动面板' });
    await cell.scrollIntoViewIfNeeded();
    const title = await cell.locator('.ui-cell-title').boundingBox();
    expect(title.height).toBeLessThanOrEqual(25);
    const main = await cell.locator('.ui-cell-main').boundingBox();
    expect(main.width).toBeGreaterThan(250);
    const arrow = await cell.locator('.ui-cell-arrow').boundingBox();
    expect(title.x + title.width).toBeLessThanOrEqual(arrow.x);
    await cell.click();
    await expect(page.locator('.ui-demo-navbar-title:visible')).toHaveText('FloatingPanel 浮动面板');
  });

for (const theme of ["light", "dark"])
  test(`portal popup copy does not override its button label ${theme}`, async ({ page }) => {
    await page.goto(`/?theme=${theme}&locale=zh-CN#/ui-demo/root-portal`);
    await page.locator('.ui-button').filter({ hasText: '显示基本弹窗' }).click();
    const popup = page.locator('.ui-popup:visible');
    const label = popup.locator('.ui-button-label');
    await expect(label).toHaveCSS('color', 'rgb(255, 255, 255)');
    await expect(label).toHaveCSS('font-size', '16px');
    await expect(label).toHaveCSS('line-height', '40px');
    await expect(popup.locator('.demo-root-portal-modal-text')).toHaveCSS('font-size', '14px');
    await popup.locator('.ui-button').click();
    await expect(popup).toBeHidden();
  });

for (const theme of ["light", "dark"])
  for (const width of [360, 430]) {
    test(`custom drop menu shares the row with sorting ${width} ${theme}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 812 });
      await page.goto(`/?theme=${theme}&locale=zh-CN#/ui-demo/drop-menu`);
      const row = page.locator(".demo-drop-menu-custom");
      await row.scrollIntoViewIfNeeded();
      const frame = await row.boundingBox();
      const menu = row.locator(".ui-drop-menu");
      const box = await menu.boundingBox();
      expect(Math.abs(box.width - frame.width / 2)).toBeLessThanOrEqual(1);
      await expect(menu.locator(".ui-drop-menu-title-text")).toHaveText("全部商品");
      await menu.locator(".ui-drop-menu-item").click();
      await page.locator(".ui-drop-menu-option:visible").filter({ hasText: "新款商品" }).click();
      await expect(menu.locator(".ui-drop-menu-title-text")).toHaveText("新款商品");
      await expect(row.locator(".ui-sort-button")).toBeInViewport();
    });

    test(`switch size examples stay inside the page ${width} ${theme}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 812 });
      await page.goto(`/?theme=${theme}&locale=zh-CN#/ui-demo/switch`);
      const row = page.locator(".demo-switch-row-bottom");
      await row.scrollIntoViewIfNeeded();
      const frame = await row.boundingBox();
      const controls = row.locator(".ui-switch");
      await expect(controls).toHaveCount(4);
      for (const control of await controls.all()) {
        await expect(control).toBeInViewport();
        const box = await control.boundingBox();
        expect(box.x).toBeGreaterThanOrEqual(frame.x - 1);
        expect(box.x + box.width).toBeLessThanOrEqual(frame.x + frame.width + 1);
      }
    });
  }

for (const theme of ["light", "dark"])
  for (const width of [375, 430]) {
    test(`layout regressions ${width} ${theme}`, async ({ page }) => {
      test.setTimeout(60000);
      await page.setViewportSize({ width, height: 812 });
      const open = async (id) => {
        await page.goto("about:blank");
        await page.goto(`/?theme=${theme}#/ui-demo/${id}`);
        await expect(
          page.locator(".ui-demo-navbar-title:visible"),
        ).toBeVisible();
      };
      await open("input-number");
      const input = page.locator(".ui-input-number input").first();
      await expect(input).toHaveValue("1");
      const owner = page.locator(".ui-input-number").first();
      const a = await owner.boundingBox(),
        b = await input.boundingBox();
      expect(
        Math.abs(a.y + a.height / 2 - b.y - b.height / 2),
      ).toBeLessThanOrEqual(1);
      await owner.locator(".ui-input-number-plus").click();
      await expect(input).toHaveValue("2");

      await open("table");
      const table = page.locator(".ui-table").first();
      await expect
        .poll(async () => {
          const frame = await table.boundingBox(),
            cell = await table
              .locator(".ui-table-header-cell")
              .first()
              .boundingBox();
          return Math.abs(cell.width - (frame.width - 2) / 2);
        })
        .toBeLessThanOrEqual(1);

      await open("loading");
      const labels = page.locator(".demo-loading-horizontal .ui-loading-label");
      await labels.first().scrollIntoViewIfNeeded();
      const boxes = await labels.evaluateAll((elements) =>
        elements.map((element) => ({
          rect: element.getBoundingClientRect().toJSON(),
          text: element.textContent,
          lineHeight: parseFloat(getComputedStyle(element).lineHeight),
        })),
      );
      expect(boxes).toHaveLength(4);
      for (const box of boxes) {
        expect(box.rect.width).toBeGreaterThan(40);
        expect(box.rect.height).toBeLessThanOrEqual(box.lineHeight + 1);
      }

      await open("popup");
      await page
        .locator(".ui-cell")
        .filter({ has: page.getByText("长标题", { exact: true }) })
        .click();
      const popup = page.locator(".demo-popup-panel:visible");
      await expect(popup).toBeVisible();
      await expect(page.locator(".ui-popup:visible")).toHaveCSS(
        "transform",
        "matrix(1, 0, 0, 1, 0, 0)",
      );
      const close = popup.locator(".ui-popup-close"),
        title = popup.locator(".ui-popup-title");
      await expect(close).toBeVisible();
      const p = await popup.boundingBox(),
        c = await close.boundingBox(),
        t = await title.boundingBox();
      expect(Math.abs(p.x + p.width - c.x - c.width - 16)).toBeLessThanOrEqual(
        1,
      );
      expect(Math.abs(c.y - p.y - 16)).toBeLessThanOrEqual(1);
      expect(t.x).toBeCloseTo(p.x + 16, 0);
      expect(t.x + t.width).toBeLessThanOrEqual(c.x);
      await close.click();
      await expect(popup).toBeHidden();

      await open("dialog");
      await page
        .locator(".ui-button")
        .filter({ has: page.getByText("带默认值", { exact: true }) })
        .click();
      await expect(page.locator(".ui-dialog-input input")).toHaveValue(
        "默认内容",
      );
      await page.screenshot({
        path: `artifacts/visual-audit/${width}-${theme}-dialog-open.png`,
      });

      await open("tooltip");
      await page
        .locator(".ui-button")
        .filter({ has: page.getByText("bottom", { exact: true }) })
        .click();
      const bubble = page.locator(".ui-tooltip-panel:visible");
      await expect(bubble).toBeVisible();
      await expect(bubble).not.toHaveCSS(
        "background-color",
        "rgba(0, 0, 0, 0)",
      );
      const bb = await bubble.boundingBox();
      expect(bb.x).toBeGreaterThanOrEqual(0);
      expect(bb.x + bb.width).toBeLessThanOrEqual(width);
      await page.screenshot({
        path: `artifacts/visual-audit/${width}-${theme}-tooltip-open.png`,
      });

      await open("notify");
      await page
        .locator(".ui-cell")
        .filter({ has: page.getByText("显示关闭按钮", { exact: true }) })
        .click();
      await expect(page.locator(".ui-notify-close:visible")).toBeVisible();
      await page.screenshot({
        path: `artifacts/visual-audit/${width}-${theme}-notify-open.png`,
      });
      await page.locator(".ui-notify-close:visible").click();
      await expect(page.locator(".ui-notify:visible")).toHaveCount(0);

      await open("fab");
      const trigger = page.locator(".ui-fab-trigger");
      await expect(trigger).toBeVisible();
      await trigger.click();
      const actions = page.locator(".ui-fab-actions-top");
      await expect(actions).toHaveCSS("opacity", "1");
      const tr = await trigger.boundingBox(),
        ar = await actions.boundingBox();
      expect(ar.y + ar.height).toBeLessThanOrEqual(tr.y);
      await page.screenshot({
        path: `artifacts/visual-audit/${width}-${theme}-fab-open.png`,
      });

      for (const [id, selector] of [
        ["steps", ".ui-step-number"],
        ["avatar", ".ui-avatar-group-item"],
        ["swiper", ".ui-swiper-indicator"],
      ]) {
        await open(id);
        const target = page.locator(selector).first();
        await expect(target).toBeVisible();
        const before = await target.boundingBox();
        await page.mouse.move(width / 2, 500);
        await page.mouse.wheel(0, 120);
        await expect
          .poll(async () => before.y - (await target.boundingBox()).y)
          .toBeGreaterThan(60);
      }
    });
  }

test("reduce motion keeps a short fade without translation or scaling", async ({
  page,
}) => {
  await page.goto("/#/ui-demo/button");
  await expect(page.locator(".ui-button-disabled").first()).toHaveCSS(
    "opacity",
    "0.4",
  );
  const toggle = page.locator(".demo-motion-option .ui-switch");
  await toggle.scrollIntoViewIfNeeded();
  await toggle.click();
  await expect(toggle).toHaveClass(/ui-switch-active/);
  const action = page.locator(".demo-motion-button");
  const sample = action.evaluate(
    (element) =>
      new Promise((resolve) => {
        const frames = [],
          start = performance.now();
        const tick = () => {
          const r = element.getBoundingClientRect();
          frames.push({
            x: r.x,
            width: r.width,
            opacity: Number(getComputedStyle(element).opacity),
          });
          if (performance.now() - start < 650) requestAnimationFrame(tick);
          else resolve(frames);
        };
        requestAnimationFrame(tick);
      }),
  );
  await action.click();
  const frames = await sample;
  expect(Math.min(...frames.map((frame) => frame.opacity))).toBeLessThan(0.95);
  expect(
    Math.max(...frames.map((frame) => frame.x)) -
      Math.min(...frames.map((frame) => frame.x)),
  ).toBeLessThanOrEqual(1);
  expect(
    Math.max(...frames.map((frame) => frame.width)) -
      Math.min(...frames.map((frame) => frame.width)),
  ).toBeLessThanOrEqual(1);
  await expect(action).toHaveCSS("opacity", "1");
});
