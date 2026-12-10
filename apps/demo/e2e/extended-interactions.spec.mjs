import { test, expect } from "@playwright/test";

const block = (page, title) =>
  page.locator(".demo-example").filter({
    has: page.locator(`.demo-example-title[data-demotitle="${title}"]`),
  });
const button = (scope, text) =>
  scope.locator(".ui-button").filter({ hasText: new RegExp(`^${text}$`) });
const cell = (page, text) =>
  page
    .locator(".ui-cell:visible")
    .filter({ has: page.getByText(text, { exact: true }) });
async function open(page, id, theme) {
  await page.goto("about:blank");
  await page.goto(`/?theme=${theme}&locale=zh-CN#/ui-demo/${id}`);
  await expect(page.locator(".ui-demo-navbar-title:visible")).toBeVisible();
}
async function draw(page, board) {
  await board.scrollIntoViewIfNeeded();
  const r = await board.boundingBox();
  await page.mouse.move(r.x + 50, r.y + 40);
  await page.mouse.down();
  await page.mouse.move(r.x + 160, r.y + 75, { steps: 15 });
  await page.mouse.up();
}

for (const theme of ["light", "dark"]) {
  test(`${theme}: glass controls accept input and keep themed portal content`, async ({ page }) => {
    await open(page, "search", theme);
    const search = page.locator(".ui-search-glass");
    await expect(search.locator(".ui-glass-backdrop")).toHaveCSS("pointer-events", "none");
    await expect(search.locator(".ui-glass-surface")).toHaveAttribute("ios-user-interface-style", theme);
    await search.locator(".ui-search-cover").click();
    const editor = search.locator(".ui-search-editor input");
    await editor.fill("Daisu");
    await expect(editor).toHaveValue("Daisu");

    await open(page, "toast", theme);
    await button(block(page, "沉浸光感"), "操作成功").click();
    const toast = page.locator(".ui-toast-glass:visible");
    await expect(toast.locator(".ui-toast-msg")).toHaveText("操作成功");
    await expect(toast.locator(".ui-glass-backdrop")).toHaveClass(/ui-glass-backdrop-thick/);
    await expect(toast.locator(".ui-glass-surface")).toHaveAttribute("ios-user-interface-style", theme);
    await expect(toast).toBeHidden();
  });
}

test("glass segmented and switch thumbs follow horizontal mouse drags", async ({ page }) => {
  await open(page, "segmented", "light");
  const segments = page.locator(".ui-segmented-glass .ui-segmented-item");
  await segments.first().scrollIntoViewIfNeeded();
  const first = await segments.nth(0).boundingBox();
  const second = await segments.nth(1).boundingBox();
  await page.mouse.move(first.x + first.width / 2, first.y + first.height / 2);
  await page.mouse.down();
  await page.mouse.move(second.x + second.width / 2, second.y + second.height / 2, { steps: 6 });
  await expect(page.locator(".ui-segmented-slider-dragging")).toBeVisible();
  await page.mouse.up();
  await expect(segments.nth(1)).toHaveClass(/ui-segmented-item-active/);

  await open(page, "switch", "light");
  const control = page.locator(".ui-switch-glass");
  const thumb = control.locator(".ui-switch-action");
  await thumb.scrollIntoViewIfNeeded();
  const box = await thumb.boundingBox();
  const track = await control.boundingBox();
  const fromX = box.x + box.width / 2;
  const fromY = box.y + box.height / 2;
  await page.mouse.move(fromX, fromY);
  await page.mouse.down();
  await page.mouse.move(track.x + track.width - 5, fromY, { steps: 12 });
  await expect(thumb).toHaveClass(/ui-switch-action-dragging/);
  await page.mouse.up();
  await expect(control).toHaveClass(/ui-switch-active/);
});

for (const theme of ["light", "dark"]) {
  test(`${theme}: tour highlights targets, navigates and reopens from a controlled step`, async ({ page }) => {
    await open(page, "tour", theme);
    await button(page, "开始引导").click();
    const tour = page.locator(".ui-tour:visible");
    const info = tour.locator(".ui-tour-info");
    await expect(info).toHaveText("欢迎使用引导组件，这是第一步的说明");
    for (const [index, content] of [[0, "欢迎使用引导组件，这是第一步的说明"], [1, "这是第二步，展示了另一个功能点"], [2, "这是第三步，深入了解功能"], [3, "这是最后一步，感谢使用引导组件"]]) {
      await expect(info).toHaveText(content);
      await expect.poll(async () => {
        const hole = await tour.locator(".ui-tour-highlight").boundingBox();
        const target = await page.locator(`#demo-tour-step-${index}`).boundingBox();
        return !!hole && !!target && Math.abs(hole.x - target.x + 10) < 1 && Math.abs(hole.y - target.y + 10) < 1;
      }).toBeTruthy();
      await expect(tour.locator(".ui-tour-popover")).toBeInViewport();
      await button(tour, index === 3 ? "完成" : `下一步\\(${index + 1}/4\\)`).click();
    }
    await expect(tour).toBeHidden();
    await button(page, "从第三步开始").click();
    await expect(info).toHaveText("这是第三步，深入了解功能");
    await button(tour, "上一步").click();
    await expect(info).toHaveText("这是第二步，展示了另一个功能点");
    await button(tour, "跳过").click();
    await expect(tour).toBeHidden();
    await button(page, "自定义内容和按钮").click();
    await expect(tour.locator(".demo-tour-custom-content .ui-icon-svg")).toHaveAttribute("content", /<path/);
    await expect(tour.locator(".demo-tour-custom-content")).toContainText("自定义引导内容区域");
    await button(tour, "下一步").click();
    await expect(tour.locator(".ui-tour-buttons")).toContainText("上一步");
    await button(tour, "跳过").click();
    await expect(tour).toBeHidden();
  });

  test(`${theme}: sidebar page changes keep the active native list visible`, async ({ page }) => {
    await open(page, "sidebar-page", theme);
    const items = page.locator(".demo-sidebar-linked .ui-sidebar-item");
    for (const [index, title] of [[3, "标题四"], [5, "标题六"], [1, "标题二"]]) {
      await items.nth(index).click();
      await expect(page.locator(".demo-sidebar-content .demo-sidebar-section-title")).toHaveText(title);
      await expect(page.locator(".demo-sidebar-content .demo-sidebar-list")).toBeVisible();
    }
    await items.nth(6).click();
    await expect(page.locator(".demo-sidebar-content .demo-sidebar-section-title")).toHaveText("标题二");
  });
  test(`${theme}: input number step, bounds, disabled and async changes`, async ({
    page,
  }) => {
    await open(page, "input-number", theme);
    const basic = block(page, "基本使用").locator(".ui-input-number").first();
    await expect(basic.locator("input")).toHaveValue("1");
    await basic.locator(".ui-input-number-plus").click();
    await expect(basic.locator("input")).toHaveValue("2");
    await basic.locator(".ui-input-number-minus").click();
    await expect(basic.locator("input")).toHaveValue("1");
    const step = block(page, "设置步长");
    await step.locator(".ui-input-number-plus").click();
    await expect(step.locator("input")).toHaveValue("3");
    const bounds = block(page, "限制最大最小值");
    await bounds.locator("input").fill("100");
    await bounds.locator("input").blur();
    await expect(bounds.locator("input")).toHaveValue("10");
    await expect(block(page, "禁用").locator("input").first()).toBeDisabled();
    const async = block(page, "异步变更");
    await async.locator(".ui-input-number-plus").click();
    await expect(async.locator("input")).toHaveValue("2");
  });

  test(`${theme}: rating supports selection, readonly, disabled and clear`, async ({
    page,
  }) => {
    await open(page, "rate", theme);
    const basic = block(page, "基本用法");
    await basic.locator(".ui-rate-hit").nth(1).click();
    await expect(basic.locator(".ui-rate-fill")).toHaveCount(2);
    for (const title of ["只读状态 readonly", "禁用状态"]) {
      const sample = block(page, title),
        count = await sample.locator(".ui-rate-fill").count();
      await sample.locator(".ui-rate-hit").first().click();
      await expect(sample.locator(".ui-rate-fill")).toHaveCount(count);
    }
    const clear = block(page, "允许清空评分").locator(".ui-rate").first();
    await clear.locator(".ui-rate-hit").first().click();
    await expect(clear.locator(".ui-rate-fill")).toHaveCount(0);
  });

  test(`${theme}: sort cycles and removable tags`, async ({ page }) => {
    await open(page, "sort-button", theme);
    const sort = block(page, "设置 allow-reset 允许重置按钮").locator(
      ".ui-sort-button",
    );
    await sort.click();
    await expect(sort.locator(".ui-sort-button-arrow").first()).toHaveClass(
      /ui-sort-button-arrow-active/,
    );
    await sort.click();
    await expect(sort.locator(".ui-sort-button-arrow").last()).toHaveClass(
      /ui-sort-button-arrow-active/,
    );
    await sort.click();
    await expect(sort).not.toHaveClass(/ui-sort-button-active/);
    await open(page, "tag", theme);
    const tags = block(page, "可关闭");
    await expect(tags.locator(".ui-tag")).toHaveCount(5);
    await tags.locator(".ui-tag-close").first().click();
    await expect(tags.locator(".ui-tag")).toHaveCount(4);
  });

  test(`${theme}: keyboard edits bound value, deletes and closes`, async ({
    page,
  }) => {
    await open(page, "keyboard", theme);
    const row = cell(page, "双向绑定");
    await row.click();
    const keyboard = page.locator(".ui-keyboard:visible");
    for (const digit of ["1", "2", "3"])
      await keyboard
        .locator(".ui-keyboard-key-input")
        .filter({ hasText: new RegExp(`^${digit}$`) })
        .click();
    await expect(row).toContainText("123");
    await keyboard.locator(".ui-keyboard-key-delete").click();
    await expect(row).toContainText("12");
    await keyboard.locator(".ui-keyboard-close").click();
    await expect(keyboard).toBeHidden();
    await row.click();
    await expect(row).toContainText("12");
  });

  test(`${theme}: action sheet selection, disabled actions and cancellation`, async ({
    page,
  }) => {
    await open(page, "action-sheet", theme);
    await button(block(page, "基本用法"), "弹出菜单").click();
    await page.locator(".ui-action-sheet-action:visible").nth(1).click();
    await expect(
      page.getByText("当前选中项: 选项2, 下标: 1", { exact: true }),
    ).toBeVisible();
    await page.locator(".demo-action-sheet-notice").click();
    await button(block(page, "选项状态"), "弹出菜单").click();
    await page.locator(".ui-action-sheet-disabled:visible").click();
    await expect(page.locator(".ui-action-sheet:visible")).toBeVisible();
    await page
      .locator(".ui-overlay:visible")
      .click({ position: { x: 10, y: 10 } });
    await expect(page.locator(".ui-action-sheet:visible")).toHaveCount(0);
    await button(block(page, "取消按钮"), "弹出菜单").click();
    await page.locator(".ui-action-sheet-cancel:visible").click();
    await expect(page.locator(".ui-action-sheet:visible")).toHaveCount(0);
  });

  test(`${theme}: tooltip and popover have backgrounds and dismiss`, async ({
    page,
  }) => {
    await open(page, "tooltip", theme);
    await button(block(page, "基本用法"), "bottom").click();
    const tooltip = page.locator(".ui-tooltip-panel:visible");
    await expect(tooltip).toBeVisible();
    await expect(tooltip).not.toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
    await page.locator(".ui-demo-navbar-title:visible").click();
    await open(page, "popover", theme);
    await button(block(page, "基本用法"), "点击展示").click();
    const popover = page.locator(".ui-popover-panel:visible");
    await expect(popover).toContainText("这是一段内容。");
    await expect(popover).not.toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
    await button(block(page, "列表展示"), "列表").click();
    await page.locator(".ui-popover-menu-item:visible").first().click();
    await expect(page.locator(".ui-toast:visible")).toContainText(
      "全部标记已读",
    );
    const glass = block(page, "Liquid Glass");
    const glassPanel = glass.locator(".ui-bubble-panel-glass");
    await expect(glassPanel).toBeHidden();
    await expect(glass.locator(".ui-glass-surface")).toHaveCount(0);
    await button(glass, "Liquid Glass").click();
    await expect(glassPanel).toBeVisible();
    await expect(glass.locator(".ui-glass-surface")).toBeVisible();
    await glass.locator(".ui-popover-menu-item").first().click();
    await expect(glassPanel).toBeHidden();
  });

  test(`${theme}: signature draws, undoes, restores and clears`, async ({
    page,
  }) => {
    await open(page, "signature", theme);
    const signature = block(page, "历史记录");
    const board = signature.locator(".ui-signature-board");
    await draw(page, board);
    await expect(signature.locator(".ui-signature-stroke")).not.toHaveCount(0);
    await button(signature, "撤销").click();
    await expect(signature.locator(".ui-signature-stroke")).toHaveCount(0);
    await button(signature, "恢复").click();
    await expect(signature.locator(".ui-signature-stroke")).not.toHaveCount(0);
    await button(signature, "清空").click();
    await expect(signature.locator(".ui-signature-stroke")).toHaveCount(0);
  });

  test(`${theme}: calendar today shortcut restores selection after another date`, async ({
    page,
  }) => {
    await open(page, "calendar", theme);
    const row = cell(page, "拓展确定区域");
    await row.click();
    const calendar = page.locator(".ui-calendar:visible");
    const today = new Date();
    const other = today.getDate() === 1 ? "2" : "1";
    const day = calendar
      .locator(".ui-calendar-cell")
      .filter({ has: page.getByText(other, { exact: true }) })
      .first();
    await day.scrollIntoViewIfNeeded();
    await day.click();
    await button(calendar, "选择今天").click();
    await button(calendar, "确定").click();
    await expect(calendar).toBeHidden();
    const value = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
    await expect(row).toContainText(value);
  });

  test(`${theme}: controlled swiper handles next, previous and bounds`, async ({
    page,
  }) => {
    await open(page, "swiper", theme);
    const sample = block(page, "属性控制切换");
    const current = sample
      .locator(".ui-cell")
      .filter({ has: page.getByText("current", { exact: true }) });
    await button(sample, "next").click();
    await expect(current.locator(".ui-cell-value")).toHaveText("1");
    await button(sample, "prev").click();
    await expect(current.locator(".ui-cell-value")).toHaveText("0");
    await button(sample, "prev").click();
    await expect(current.locator(".ui-cell-value")).toHaveText("0");
    await sample.locator(".ui-switch").click();
    await expect(sample.locator(".ui-switch")).toHaveClass(/ui-switch-active/);
    await button(sample, "prev").click();
    await expect(current.locator(".ui-cell-value")).toHaveText("4");
  });
}
