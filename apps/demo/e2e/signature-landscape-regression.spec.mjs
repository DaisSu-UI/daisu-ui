import { test, expect } from '@playwright/test';
import { writeFile } from 'node:fs/promises';

test('landscape signature actions are visible and reachable above the page', async ({ page }, testInfo) => {
  await page.goto('/?theme=light&locale=zh-CN#/ui-demo/signature-landscape');
  const actions = page.locator('.demo-signature-landscape-actions');
  await expect(actions.locator('.ui-button')).toHaveCount(4);
  const geometry = [];
  for (const selector of ['.route-scene', '.ui-root-portal-target', '.ui-config-portal', '.demo-signature-landscape-toolbar', '.demo-signature-landscape-actions']) {
    geometry.push({ selector, nodes: await page.locator(selector).evaluateAll(elements => elements.map(element => {
      const rect = element.getBoundingClientRect(), css = getComputedStyle(element);
      return { rect: rect.toJSON(), position: css.position, zIndex: css.zIndex, transform: css.transform, visibility: css.visibility };
    })) });
  }
  await writeFile(testInfo.outputPath('geometry.json'), JSON.stringify(geometry, null, 2));
  await expect(actions.getByText('清除', { exact: true })).toBeVisible();
  await actions.getByText('清除', { exact: true }).click({ timeout: 3000 });
  await expect(page).toHaveURL(/#\/ui-demo\/signature-landscape$/);
});
