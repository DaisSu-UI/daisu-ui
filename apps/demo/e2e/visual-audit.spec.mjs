import { test, expect } from "@playwright/test";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import ts from "typescript";

const catalog = await readFile(
  new URL("../src/features/ui-demo/catalog.ts", import.meta.url),
  "utf8",
);
const code = ts.transpileModule(catalog, {
  compilerOptions: { module: ts.ModuleKind.ESNext },
}).outputText;
const { componentGroups, formExamplePages, sidebarExamplePages } = await import(
  `data:text/javascript;base64,${Buffer.from(code).toString("base64")}`
);
const pages = [
  ...componentGroups.flatMap((group) => group.items),
  ...formExamplePages,
  ...sidebarExamplePages,
  { id: "about", label: "关于我们" },
];
const directory = resolve("artifacts/visual-audit");

// Geometry reports flag candidates for review; intentional overflow and custom
// layouts are assessed from screenshots rather than blanket CSS assumptions.
for (const width of [375, 430])
  for (const theme of ["light", "dark"]) {
    test(`visual audit ${width} ${theme}`, async ({ page }) => {
      test.setTimeout(600000);
      await page.setViewportSize({ width, height: 812 });
      await mkdir(directory, { recursive: true });
      const reports = [],
        images = [],
        errors = [];
      page.on("pageerror", (error) => errors.push(error.message));
      for (const [index, item] of pages.entries()) {
        await page.goto("about:blank");
        await page.goto(`/?theme=${theme}#/ui-demo/${item.id}`);
        await expect(
          page.locator(".ui-demo-navbar-title:visible"),
        ).toBeVisible();
        await page.evaluate(() => document.fonts.ready);
        if (item.id === "resize")
          await expect(page.locator(".demo-resize-target")).toHaveCSS(
            "height",
            "100px",
          );
        if (item.id === "floating-panel")
          await expect(page.locator(".ui-floating-panel")).toBeVisible();
        if (item.id === "swiper")
          await expect(
            page.locator(".ui-swiper .ui-img-success").first(),
          ).toBeAttached();
        if (item.id === "table")
          await expect
            .poll(async () => {
              const table = page.locator(".ui-table").first();
              const outer = await table.boundingBox(),
                cell = await table
                  .locator(".ui-table-header-cell")
                  .first()
                  .boundingBox();
              return Math.abs(cell.width - (outer.width - 2) / 2);
            })
            .toBeLessThanOrEqual(1);
        // Wait for bundled image decode, not just the surrounding page shell.
        await page.locator("x-image img").evaluateAll((elements) =>
          Promise.all(
            elements.map((img) =>
              img.complete
                ? undefined
                : new Promise((resolve) => {
                    img.addEventListener("load", resolve, { once: true });
                    img.addEventListener("error", resolve, { once: true });
                    setTimeout(resolve, 1500);
                  }),
            ),
          ),
        );
        const titles = page.locator(".demo-example-title");
        const count = await titles.count();
        const checkpoints = [
          { name: "top", index: null },
          ...(count > 3
            ? [{ name: "middle", index: Math.floor(count / 2) }]
            : []),
          ...(count ? [{ name: "bottom", index: count - 1 }] : []),
        ];
        for (const checkpoint of checkpoints) {
          if (checkpoint.index !== null)
            await titles
              .nth(checkpoint.index)
              .evaluate((element) =>
                element.scrollIntoView({ block: "center" }),
              );
          const issues = await page
            .locator(
              ".ui-button-label,.ui-button-icon,.ui-button-spinner,.ui-cell-arrow,.ui-navbar-back-circle",
            )
            .evaluateAll((elements) => {
              const visible = (element) => {
                const r = element.getBoundingClientRect(),
                  css = getComputedStyle(element);
                return (
                  r.width > 0 &&
                  r.height > 0 &&
                  r.top >= 44 &&
                  r.bottom <= innerHeight &&
                  css.visibility !== "hidden"
                );
              };
              return elements.filter(visible).flatMap((element) => {
                const owner = element.closest(
                  ".ui-button,.ui-cell-wrapper,.ui-navbar-action",
                );
                if (
                  !owner ||
                  (element.matches(".ui-cell-arrow") &&
                    !owner.closest(".ui-cell-center"))
                )
                  return [];
                const r = element.getBoundingClientRect(),
                  p = owner.getBoundingClientRect();
                const delta = Math.abs(r.y + r.height / 2 - p.y - p.height / 2);
                return delta > 2
                  ? [
                      {
                        className: element.className,
                        text: element.textContent?.slice(0, 40),
                        delta: Math.round(delta * 100) / 100,
                      },
                    ]
                  : [];
              });
            });
          const name = `${width}-${theme}-${item.id}-${checkpoint.name}.png`;
          await page.screenshot({ path: resolve(directory, name) });
          if (checkpoint.name === "top")
            images.push({ name, label: item.label });
          reports.push({ page: item.id, checkpoint: checkpoint.name, issues });
        }
        if (index % 10 === 0)
          console.log(
            `audited ${width} ${theme}: ${index + 1}/${pages.length}`,
          );
      }
      await writeFile(
        resolve(directory, `${width}-${theme}.json`),
        JSON.stringify(
          { width, theme, pages: pages.length, errors, reports },
          null,
          2,
        ),
      );
      for (let start = 0; start < images.length; start += 16) {
        const html = await Promise.all(
          images
            .slice(start, start + 16)
            .map(
              async (entry) =>
                `<figure><figcaption>${entry.label}</figcaption><img src="data:image/png;base64,${(await readFile(resolve(directory, entry.name))).toString("base64")}"></figure>`,
            ),
        );
        await page.setViewportSize({ width: 900, height: 1870 });
        await page.setContent(
          `<style>body{margin:0;background:#ddd;display:grid;grid-template-columns:repeat(4,225px)}figure{margin:0;padding:5px}figcaption{font:14px sans-serif;height:22px}img{width:215px;height:432px;object-fit:contain;object-position:top}</style>${html.join("")}`,
        );
        await page.screenshot({
          path: resolve(
            directory,
            `${width}-${theme}-sheet-${start / 16 + 1}.png`,
          ),
        });
      }
      expect(errors).toEqual([]);
    });
  }
