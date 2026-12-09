import { afterEach, expect, test } from '@rstest/core';
import { cleanup, render } from '@lynx-js/react/testing-library';
import { ConfigProvider } from './ConfigProvider.js';
import { configThemeVars } from './configContext.js';
import { configThemeTokens } from './configTheme.js';
import { Tag } from './Tag.js';
import { Progress } from './Progress.js';
import { Notify } from './Notify.js';
import { resolveThemeColor } from './colorModel.js';
import { NoticeBar } from './NoticeBar.js';
import { uiThemes, uiTokens } from './tokens.js';

afterEach(cleanup);

test('global themes use the approved Wot state palette, preserve brand and keep aliases coherent', () => {
  for (const [theme, confirm, warning, alert, pressed, overlay, brand] of [
    ['light', '#12b886ff', '#f14646ff', '#f57f00ff', '#d93f3f', 0, '#f86100ff'],
    ['dark', '#59cdaaff', '#fb7c7cff', '#ffa94dff', '#fb8989', 255, '#ff812eff'],
  ] as const) {
    const tokens = configThemeTokens(theme);
    expect(tokens['--cso-ui-confirm']).toBe(confirm);
    expect(tokens['--cso-ui-warning']).toBe(warning);
    expect(tokens['--cso-ui-alert']).toBe(alert);
    expect(tokens['--cso-ui-brand']).toBe(brand);
    expect(resolveThemeColor('var(--cso-ui-success)', tokens)).toBe(confirm);
    expect(resolveThemeColor('var(--cso-ui-danger)', tokens)).toBe(warning);
    expect(resolveThemeColor('var(--cso-ui-info)', tokens)).toBe(brand);
    expect(uiThemes[theme]['--cso-ui-confirm']).toBe(confirm);
    expect(resolveThemeColor('var(--cso-ui-success)', uiThemes[theme])).toBe(confirm);
    expect(resolveThemeColor('var(--cso-ui-warning)', uiThemes[theme])).toBe(warning);
    const scoped = configThemeTokens(theme, configThemeVars({ brand: '#123456', warning: '#654321' }));
    expect(resolveThemeColor('var(--cso-ui-primary)', scoped)).toBe('#123456');
    expect(resolveThemeColor('var(--cso-ui-warning)', scoped)).toBe('#654321');
    expect(resolveThemeColor('var(--cso-ui-danger)', scoped)).toBe('#654321');
    expect(resolveThemeColor('var(--cso-ui-success)', scoped)).toBe(confirm);
    expect(scoped['--cso-ui-alert']).toBe(alert);
    const channels = [1, 3, 5].map(index => Number.parseInt(warning.slice(index, index + 2), 16));
    const composite = '#' + channels.map(channel => Math.round(overlay * 25 / 255 + channel * 230 / 255).toString(16).padStart(2, '0')).join('');
    expect(composite).toBe(pressed);
    expect(tokens['--cso-ui-warning-pressed']).toBe(pressed);
  }
  expect(resolveThemeColor(uiTokens.color.success, uiThemes.light)).toBe('#12b886ff');
  expect(uiTokens.color.warning).toBe('#f14646ff');
  expect(uiTokens.color.alert).toBe('#f57f00ff');
});

test('the default Wot warning palette reaches semantic SVG consumers in both themes', () => {
  const tree = (theme: 'light' | 'dark') => <ConfigProvider theme={theme}>
    <Tag type="warning" variant="plain" icon="check">状态</Tag>
    <Progress percentage={50} status="warning" duration={0} hideText />
    <Notify visible type="warning" duration={0} />
    <NoticeBar type="warning" prefix="info-circle" text="提示" scrollable={false} />
  </ConfigProvider>;
  const screen = render(tree('light'));
  for (const [theme, base, readable] of [
    ['light', '#f14646ff', '#aa3131'],
    ['dark', '#fb7c7cff', '#fc9494'],
  ] as const) {
    screen.rerender(tree(theme));
    for (const selector of ['.ui-progress-icon svg', '.ui-notify-prefix svg'])
      expect(screen.container.querySelector(selector)!.getAttribute('content')).toContain(base);
    for (const selector of ['.ui-tag-glyph svg', '.ui-notice-bar-prefix svg'])
      expect(screen.container.querySelector(selector)!.getAttribute('content')).toContain(readable);
  }
});

test('both semantic roles update SVG paints across Tag, Progress, Notify and NoticeBar', () => {
  const tree = (type: 'warning' | 'alert', color: string) => <ConfigProvider theme="dark" themeVars={{ [type]: color }}>
    <Tag type={type} variant="plain" icon="check">状态</Tag>
    <Progress percentage={50} status={type} duration={0} hideText />
    <Notify visible type={type} duration={0} />
    <NoticeBar type={type} prefix="info-circle" text="提示" scrollable={false} />
  </ConfigProvider>;
  const screen = render(tree('warning', '#123456'));
  for (const [type, color] of [['warning', '#123456'], ['alert', '#abcdef']] as const) {
    screen.rerender(tree(type, color));
    for (const selector of ['.ui-tag-glyph svg', '.ui-progress-icon svg', '.ui-notify-prefix svg', '.ui-notice-bar-prefix svg']) {
      const tokens = configThemeTokens('dark', configThemeVars({ [type]: color }));
      const paint = type === 'warning' && (selector.includes('tag') || selector.includes('notice-bar'))
        ? resolveThemeColor('var(--cso-ui-warning-text)', tokens)! : color;
      expect(screen.container.querySelector(selector)!.getAttribute('content')).toContain(paint);
      expect(screen.container.querySelector(selector)!.getAttribute('content')).not.toContain('var(');
    }
  }
});

test('NoticeBar preserves the old orange default through alert and exposes scoped alert aliases', () => {
  const screen = render(<NoticeBar text="提示" scrollable={false} />);
  expect(screen.container.querySelector('.ui-notice-bar-alert')).toBeTruthy();
  expect(configThemeVars({ alert: '#123456', onAlert: '#ffffff' })).toEqual({
    '--cso-ui-alert': '#123456', '--cso-ui-on-alert': '#ffffff',
  });
});
