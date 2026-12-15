import { test, expect } from "@playwright/test";

const block = (page, title) =>
  page.locator(".demo-example").filter({
    has: page.locator(`.demo-example-title[data-demotitle="${title}"]`),
  });
const button = (page, label) =>
  page
    .locator(".ui-button")
    .filter({ has: page.getByText(label, { exact: true }) });
async function open(page, id, theme) {
  await page.goto("about:blank");
  await page.goto(`/?theme=${theme}&locale=zh-CN#/ui-demo/${id}`);
  await expect(page.locator(".ui-demo-navbar-title:visible")).toBeVisible();
}
for (const theme of ["light", "dark"]) {
  test(`${theme}: input editing, clear, readonly, disabled and multiline`, async ({
    page,
  }) => {
    await open(page, "input", theme);
    const basic = block(page, "基本使用").locator("input");
    await basic.fill("输入审计 Input 123");
    await expect(basic).toHaveValue("输入审计 Input 123");
    await expect(block(page, "禁用状态").locator("input")).toBeDisabled();
    await expect(block(page, "只读状态").locator("input")).toHaveAttribute(
      "readonly",
      "",
    );
    const clear = block(page, "清空按钮");
    await clear.locator("input").fill("clear me");
    await clear.locator(".ui-textfield-clear").click();
    await expect(clear.locator("input")).toHaveValue("");
    await open(page, "textarea", theme);
    const area = page.locator("textarea").first();
    await area.fill("第一行\nsecond line");
    await expect(area).toHaveValue("第一行\nsecond line");
  });

  test(`${theme}: choice groups and switch preserve disabled and readonly state`, async ({
    page,
  }) => {
    for (const id of ["radio", "checkbox"]) {
      await open(page, id, theme);
      const basic = block(page, "基本用法").locator(".ui-choice");
      await basic.nth(1).click();
      await expect(basic.nth(1)).toHaveClass(/ui-choice-checked/);
      const disabled = page.locator(".ui-choice-disabled").first();
      const before = await disabled.getAttribute("class");
      await disabled.click();
      await expect(disabled).toHaveAttribute("class", before);
      const readonly = block(page, "只读状态").locator(".ui-choice").last();
      const original = await readonly.getAttribute("class");
      await readonly.click();
      await expect(readonly).toHaveAttribute("class", original);
    }
    await open(page, "switch", theme);
    const basic = block(page, "基本用法").locator(".ui-switch");
    await expect(basic).toHaveClass(/ui-switch-active/);
    await basic.click();
    await expect(basic).not.toHaveClass(/ui-switch-active/);
    const loading = block(page, "加载状态").locator(".ui-switch").first();
    const before = await loading.getAttribute("class");
    await loading.click();
    await expect(loading).toHaveAttribute("class", before);
  });

  test(`${theme}: pagination, tab panels, segmented and collapse update content`, async ({
    page,
  }) => {
    await open(page, "pagination", theme);
    const pagination = page.locator(".ui-pagination").first();
    await expect(pagination.locator(".ui-pagination-current")).toHaveText("1");
    await pagination.locator(".ui-pagination-nav").last().click();
    await expect(pagination.locator(".ui-pagination-current")).toHaveText("2");
    await pagination.locator(".ui-pagination-nav").first().click();
    await expect(pagination.locator(".ui-pagination-current")).toHaveText("1");
    await open(page, "tabs", theme);
    const tabs = page.locator(".ui-tabs-standard").first();
    await tabs.locator(".ui-tabs-nav-item").nth(1).click();
    await expect(tabs.locator(".ui-tabs-nav-item").nth(1)).toHaveClass(
      /ui-tabs-nav-active/,
    );
    const numeric = block(page, "name匹配 (数字类型)").locator(".ui-tabs-standard");
    await numeric.scrollIntoViewIfNeeded();
    for (const label of await numeric.locator(".ui-tabs-nav-label").all()) {
      await expect(label).toBeVisible();
      expect((await label.boundingBox()).width).toBeGreaterThan(0);
    }
    await numeric.locator(".ui-tabs-nav-item").nth(1).click();
    await expect(numeric.locator(".ui-tabs-nav-item").first()).toHaveClass(/ui-tabs-nav-active/);
    await numeric.locator(".ui-tabs-map-toggle").click();
    await expect(numeric.locator(".ui-tabs-map-title")).toHaveText("全部");
    await expect(numeric.locator(".ui-tabs-map-item")).toHaveCount(5);
    await numeric.locator(".ui-tabs-map-item").nth(3).click();
    await expect(numeric.locator(".ui-tabs-nav-item").nth(3)).toHaveClass(/ui-tabs-nav-active/);
    const map = block(page, "数量大于10时出现导航地图").locator(".ui-tabs-standard");
    await map.locator(".ui-tabs-map-toggle").click();
    await expect(map.locator(".ui-tabs-map-title")).toHaveText("全部标签");
    await map.locator(".ui-tabs-map-item").last().click();
    await expect(map.locator(".ui-tabs-nav-active")).toHaveText("标签12");
    await expect(map.locator(".ui-tabs-map")).toBeHidden();
    await expect(map).not.toHaveClass(/ui-tabs-map-open/);
    await open(page, "segmented", theme);
    const segmented = block(page, "轮廓主题").locator(".ui-segmented-item");
    await segmented.nth(1).click();
    await expect(segmented.nth(1)).toHaveClass(/ui-segmented-item-active/);
    await open(page, "collapse", theme);
    const item = page.locator(".ui-collapse-item:visible").first();
    const expanded = /ui-collapse-item-expanded/.test(
      await item.getAttribute("class"),
    );
    await item.locator(".ui-collapse-header").click();
    if (expanded)
      await expect(item).not.toHaveClass(/ui-collapse-item-expanded/);
    else await expect(item).toHaveClass(/ui-collapse-item-expanded/);
  });

  test(`${theme}: dialog prompt validation, cancel and reopened draft`, async ({
    page,
  }) => {
    await open(page, "dialog", theme);
    await button(page, "带默认值").click();
    const input = page.locator(".ui-dialog-input input");
    await expect(input).toHaveValue("默认内容");
    await input.fill("审计输入");
    await button(page, "取消").click();
    await expect(input).toBeHidden();
    await button(page, "带默认值").click();
    await expect(input).toHaveValue("默认内容");
    await button(page, "取消").click();
    await expect(input).toBeHidden();
    await button(page, "正则校验").click();
    await page.locator(".ui-dialog-input input").fill("invalid");
    await button(page, "确定").click();
    await expect(
      page.getByText("邮箱格式不正确", { exact: true }),
    ).toBeVisible();
    await page.locator(".ui-dialog-input input").fill("audit@example.com");
    await button(page, "确定").click();
    await expect(page.locator(".ui-dialog:visible")).toHaveCount(0);
    await expect(
      page.getByText("输入内容：audit@example.com", { exact: true }),
    ).toBeVisible();
  });

  test(`${theme}: nested popup gives the child its own mask and retains the parent`, async ({
    page,
  }) => {
    await open(page, "popup", theme);
    await page
      .locator(".ui-cell")
      .filter({ has: page.getByText("嵌套弹窗测试", { exact: true }) })
      .click();
    await expect(page.locator(".demo-popup-parent:visible")).toBeVisible();
    await button(page, "打开传送子弹窗").click();
    await expect(
      page.getByText("这个子弹窗会脱离父层级渲染", { exact: true }),
    ).toBeVisible();
    const layers = await page
      .locator(".ui-overlay:visible")
      .evaluateAll((nodes) =>
        nodes.map((node) => ({
          opacity: +getComputedStyle(node).opacity,
          z: +getComputedStyle(node).zIndex,
        })),
      );
    expect(layers).toHaveLength(2);
    await page.locator(".ui-popup-close:visible").click();
    await expect(
      page.getByText("这个子弹窗会脱离父层级渲染", { exact: true }),
    ).toBeHidden();
    await expect(page.locator(".demo-popup-parent:visible")).toBeVisible();
  });

  test(`${theme}: calendar first selection confirms and every deferred panel mounts`, async ({
    page,
  }) => {
    await open(page, "calendar", theme);
    const single = page
      .locator(".ui-cell")
      .filter({ has: page.getByText("单个日期选择", { exact: true }) });
    await single.click();
    const panel = page.locator(".ui-calendar:visible");
    const day = panel
      .locator(".ui-calendar-cell")
      .filter({ has: page.getByText("29", { exact: true }) })
      .first();
    await expect(day).toBeVisible();
    await day.click();
    await panel.locator(".ui-calendar-confirm .ui-button").click();
    await expect(panel).toBeHidden();
    await expect(single).toContainText("-29");
    await open(page, "calendar-view", theme);
    const samples = page.locator(".demo-deferred-panel");
    await expect(samples).toHaveCount(9);
    for (let i = 0; i < (await samples.count()); i++) {
      const sample = samples.nth(i);
      await sample.scrollIntoViewIfNeeded();
      await expect(sample.locator(".ui-calendar-cell").first()).toBeVisible();
    }
  });

  test(`${theme}: range slider moves both handles and disabled value stays put`, async ({
    page,
  }) => {
    await open(page, "slider", theme);
    const range = block(page, "双向滑块").locator(".ui-slider");
    const handles = range.locator(".ui-slider-thumb");
    const before = await handles.evaluateAll((nodes) =>
      nodes.map((node) => node.getBoundingClientRect().x),
    );
    for (let i = 0; i < 2; i++) {
      const box = await handles.nth(i).boundingBox();
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
      await page.mouse.down();
      await page.mouse.move(
        box.x + box.width / 2 + 25,
        box.y + box.height / 2,
        { steps: 12 },
      );
      await page.mouse.up();
      await expect
        .poll(async () => (await handles.nth(i).boundingBox()).x - before[i])
        .toBeGreaterThan(15);
    }
    const after = await handles.evaluateAll((nodes) =>
      nodes.map((node) => node.getBoundingClientRect().x),
    );
    expect(after[0] - before[0]).toBeGreaterThan(15);
    expect(after[1] - before[1]).toBeGreaterThan(15);
    const disabled = block(page, "禁用状态").locator(".ui-slider-thumb");
    const old = await disabled.boundingBox();
    await disabled.click();
    expect((await disabled.boundingBox()).x).toBeCloseTo(old.x, 0);
  });

  test(`${theme}: notify custom content does not block later notifications`, async ({
    page,
  }) => {
    await open(page, "notify", theme);
    await page
      .locator(".ui-cell")
      .filter({ has: page.getByText("使用 Notify 组件", { exact: true }) })
      .click();
    await expect(
      page.locator(".demo-notify-custom-content:visible"),
    ).toBeVisible();
    await expect(page.locator(".demo-notify-custom-content:visible .ui-icon-svg")).toHaveAttribute("content", /<path/);
    await page
      .locator(".ui-cell")
      .filter({ has: page.getByText("显示关闭按钮", { exact: true }) })
      .click();
    await expect(
      page.locator(".demo-notify-custom-content:visible"),
    ).toHaveCount(0);
    await expect(page.locator(".ui-notify:visible")).toContainText("通知内容");
    await page.locator(".ui-notify-close:visible").click();
    await expect(page.locator(".ui-notify:visible")).toHaveCount(0);
  });
}
