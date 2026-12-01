import { test, expect } from "@playwright/test";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import ts from "typescript";
const source = await readFile(
  new URL("../src/features/ui-demo/catalog.ts", import.meta.url),
  "utf8",
);
const code = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.ESNext },
}).outputText;
const { componentGroups, formExamplePages, sidebarExamplePages } = await import(
  `data:text/javascript;base64,${Buffer.from(code).toString("base64")}`
);
const pages = [
  ...componentGroups.flatMap((group) => group.items),
  ...formExamplePages,
  ...sidebarExamplePages,
  { id: "about" },
];
for (const locale of ["zh-CN", "en-US", "zh-TW"])
  for (const theme of ["light", "dark"])
    for (const width of [360, 430]) {
      test(`locale matrix ${locale} ${theme} ${width}`, async ({
        page,
      }, testInfo) => {
        test.setTimeout(600000);
        page.setDefaultTimeout(10000);
        await page.setViewportSize({ width, height: 812 });
        const errors = [],
          report = [],
          directory = `artifacts/full-audit/${locale}-${theme}-${width}`;
        await mkdir(directory, { recursive: true });
        page.on("pageerror", (error) => errors.push(error.message));
        for (const [index, item] of pages.entries()) {
          await page.goto("about:blank");
          await page.goto(
            `/?locale=${locale}&theme=${theme}#/ui-demo/${item.id}`,
          );
          await expect(
            page.locator(".ui-demo-navbar-title:visible"),
          ).toBeVisible();
          await expect(page.locator("html")).toHaveAttribute("lang", locale);
          const heading = await page
            .locator(".ui-demo-navbar-title:visible")
            .innerText();
          const body = page.locator(".ui-demo-page:visible").first();
          const size = await body.boundingBox();
          expect(size.width, item.id).toBeGreaterThanOrEqual(width - 1);
          expect(
            (await body.innerText()).trim().length,
            item.id,
          ).toBeGreaterThan(heading.length + 3);
          const checkpoints = page.locator(".demo-example-title");
          const count = await checkpoints.count();
          for (const checkpoint of (count
            ? [0, Math.floor(count / 2), count - 1]
            : []
          ).filter((v, i, all) => all.indexOf(v) === i)) {
            await checkpoints
              .nth(checkpoint)
              .evaluate((node) => node.scrollIntoView({ block: "center" }));
            await expect(checkpoints.nth(checkpoint)).toBeVisible();
          }
          await page.screenshot({
            path: `${directory}/${item.id}.png`,
            animations: "disabled",
          });
          report.push({ id: item.id, heading, completed: true });
          await writeFile(
            `${directory}/result.json`,
            JSON.stringify(
              {
                scope: "render-language-scroll-smoke",
                locale,
                theme,
                width,
                browser: testInfo.project.name,
                complete: report.length === pages.length,
                pages: report,
                errors,
              },
              null,
              2,
            ),
          );
          expect(errors, item.id).toEqual([]);
          if (index % 15 === 0)
            console.log(
              `${locale} ${theme} ${width}: ${index + 1}/${pages.length}`,
            );
        }
        await writeFile(
          `${directory}/result.json`,
          JSON.stringify(
            {
              scope: "render-language-scroll-smoke",
              locale,
              theme,
              width,
              browser: testInfo.project.name,
              pages: report,
              errors,
            },
            null,
            2,
          ),
        );
      });
    }
