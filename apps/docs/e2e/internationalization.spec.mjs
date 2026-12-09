import { test, expect } from '@playwright/test';

const buttonWarningCopy = {
  English: {
    group: 'Warning colors and interaction',
    title: 'Press and hold to preview pressed colors',
    description: 'Press and hold for feedback. Primary warnings use red and secondary alerts use orange; text and light surfaces follow the light or dark theme.',
    labels: ['Primary warning · warning', 'Secondary alert · alert'],
    types: 'Component types',
  },
  '繁體中文': {
    group: '警示色與互動',
    title: '按住查看按壓色',
    description: '按住查看回饋。一級警示使用紅色，二級警示使用橙色；文字和淺底配色跟隨明暗主題。',
    labels: ['一級警示 warning', '二級警示 alert'],
    types: '元件類型',
  },
  '简体中文': {
    group: '警示色与交互',
    title: '按住查看按压色',
    description: '按住查看反馈。一级警示使用红色，二级警示使用橙色；文字和浅底配色跟随明暗主题。',
    labels: ['一级警示 warning', '二级警示 alert'],
    types: '组件类型',
  },
};

async function expectButtonWarningCopy(page, copy) {
  const group = page.locator('.demo-group').filter({ has: page.locator('.demo-group-title[data-demotitle="警示色与交互"]') });
  await expect(group.locator('.demo-group-title')).toHaveText(copy.group);
  await expect(group.locator('.demo-example-title')).toHaveText(copy.title);
  await expect(group.locator('.demo-example-description')).toHaveText(copy.description);
  await expect(group.locator('.demo-warning-trial .ui-button-label')).toHaveText(copy.labels);
  await expect(page.locator('.demo-group-title[data-demotitle="组件类型"]')).toHaveText(copy.types);
}

test('ConfigProvider switches three languages including portaled default copy', async ({ page }, testInfo) => {
  const group = page.locator('.demo-group').filter({ has: page.locator('.demo-group-title', { hasText: /^(国际化|國際化|Internationalization)$/ }) });
  for (const [language, placeholder, finished, confirm, cancel] of [
    ['English', 'Please enter...', 'All loaded', 'Confirm', 'Cancel'],
    ['繁體中文', '請輸入...', '已載入完畢', '確定', '取消'],
    ['简体中文', '请输入...', '已加载完毕', '确定', '取消'],
  ]) {
    await page.goto('demo/#/ui-demo/about');
    await page.getByText(language, { exact: true }).click();
    await expect(page).toHaveTitle(`${language === 'English' ? 'About' : language === '繁體中文' ? '關於我們' : '关于我们'} · Daisu UI`);
    await page.goto('demo/#/ui-demo/config-provider');
    await expect(group.locator('.ui-textfield-native').first()).toHaveAttribute('placeholder', placeholder);
    await expect(group.getByText(finished, { exact: true })).toBeVisible();
    await group.getByText('Dialog', { exact: true }).click();
    const dialog = page.locator('.ui-dialog:visible');
    await expect(dialog.getByText(confirm, { exact: true })).toBeVisible();
    await dialog.getByText(cancel, { exact: true }).click();
    await expect(dialog).toBeHidden();
    await page.goto('demo/#/ui-demo/button');
    await expectButtonWarningCopy(page, buttonWarningCopy[language]);
  }
  await page.goto('demo/#/ui-demo/about');
  await page.getByText('English', { exact: true }).click();
  await expect(page).toHaveTitle('About · Daisu UI');
  await page.goto('demo/#/ui-demo/config-provider');
  await group.getByText('Calendar', { exact: true }).click();
  const calendar = page.locator('.ui-calendar:visible');
  await expect(calendar.getByText('Select date', { exact: true })).toBeVisible();
  await expect(calendar.locator('.ui-calendar-weekdays')).toContainText('Sun');
  await page.screenshot({ path: testInfo.outputPath('internationalization-calendar-en.png') });
});

test('Slider value tooltip exists only during a gesture', async ({ page }, testInfo) => {
  await page.goto('demo/#/ui-demo/slider');
  await expect(page.locator('.ui-slider-tooltip')).toHaveCount(0);
  const slider = page.locator('.ui-slider').first(), rail = slider.locator('.ui-slider-rail');
  const rect = await rail.boundingBox();
  await page.mouse.move(rect.x + rect.width * .3, rect.y + rect.height / 2);
  await page.mouse.down();
  await expect(slider.locator('.ui-slider-tooltip')).toBeVisible();
  await page.mouse.move(rect.x + rect.width * .6, rect.y + rect.height / 2, { steps: 20 });
  await expect(slider.locator('.ui-slider-tooltip x-text').first()).toBeVisible();
  await expect(slider.locator('.ui-slider-tooltip')).toHaveText(/^\d+$/);
  await page.screenshot({ path: testInfo.outputPath('slider-active-value.png') });
  await page.mouse.up();
  await expect(page.locator('.ui-slider-tooltip')).toHaveCount(0);
  await page.screenshot({ path: testInfo.outputPath('slider-idle-no-tooltip.png') });
});


test('About is reachable from home, saves language and updates detail and browser-back titles', async ({ page }) => {
  await page.goto('demo/#/ui-demo/index');
  await page.locator('.ui-demo-tabbar').getByText('关于我们', { exact: true }).click();
  await expect(page).toHaveTitle('关于我们 · Daisu UI');
  await page.getByText('English', { exact: true }).click();
  await expect(page).toHaveTitle('About · Daisu UI');
  await expect(page.getByText('Preferences', { exact: true })).toBeVisible();
  await expect(page.getByText('https://github.com/DaisSu-UI/daisu-ui', { exact: true })).toBeVisible();
  await page.reload();
  await expect(page).toHaveTitle('About · Daisu UI');
  await page.locator('.ui-demo-tabbar:visible [accessibility-label="Demo"]').click();
  await expect(page).toHaveTitle('Component examples · Daisu UI');
  await page.getByText('Basics', { exact: true }).click();
  await page.getByText('Button', { exact: true }).click();
  await expect(page).toHaveTitle('Button · Daisu UI');
  await expectButtonWarningCopy(page, buttonWarningCopy.English);
  await page.goBack();
  await expect(page).toHaveTitle('Component examples · Daisu UI');
});
