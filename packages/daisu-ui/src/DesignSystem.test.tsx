import { afterEach, expect, rstest, test } from '@rstest/core';
import { cleanup, fireEvent, render, waitFor } from '@lynx-js/react/testing-library';
import { colorChannels, colorContrast, resolveThemeColor } from './colorModel.js';
import { configThemeTokens } from './configTheme.js';
import { configThemeVars } from './configContext.js';
import { ConfigProvider, useConfigProvider } from './ConfigProvider.js';
import { Navbar } from './Navbar.js';
import { Tabbar } from './Tabbar.js';
import { Dialog } from './Dialog.js';
import { RootPortal, RootPortalHost } from './RootPortal.js';

afterEach(() => { cleanup(); rstest.restoreAllMocks(); rstest.useRealTimers(); });

test('warning surfaces preserve official inverse solid labels and readable toned labels', () => {
  expect(colorContrast([0, 0, 0], [255, 255, 255])).toBe(21);
  for (const [theme, soft, softPressed, on, onPressed] of [
    ['light', '#fde9e9', '#e4d2d2', '#ffffffff', '#ffffffff'],
    ['dark', '#3a2d2f', '#4d4243', '#ffffffff', '#ffffffff'],
  ] as const) {
    const tokens = configThemeTokens(theme);
    expect(tokens['--cso-ui-warning-soft']).toBe(soft);
    expect(tokens['--cso-ui-warning-soft-pressed']).toBe(softPressed);
    expect(tokens['--cso-ui-on-warning']).toBe(on);
    expect(tokens['--cso-ui-on-warning-pressed']).toBe(onPressed);
    const text = colorChannels(tokens['--cso-ui-warning-text']!)!;
    for (const background of ['comp-background-primary', 'warning-soft', 'warning-soft-pressed']) {
      const surface = colorChannels(resolveThemeColor(`var(--cso-ui-${background})`, tokens)!)!;
      expect(colorContrast(text, surface)).toBeGreaterThan(4.5);
    }
  }
});

test('solid buttons use the unmodified semantic background and inverse label', () => {
  for (const theme of ['light', 'dark'] as const) {
    const tokens = configThemeTokens(theme);
    for (const tone of ['primary', 'success', 'warning', 'alert', 'danger'] as const) {
      expect(tokens[`--cso-ui-on-${tone}`]).toBe(tokens['--cso-ui-font-on-primary']);
      expect(tokens[`--cso-ui-on-${tone}-pressed`]).toBe(tokens['--cso-ui-font-on-primary']);
      const resolve = (role: string) => resolveThemeColor(`var(--cso-ui-${role})`, tokens);
      expect(resolve(`button-${tone}-bg`)).toBe(resolve(tone));
    }
    expect(resolveThemeColor('var(--cso-ui-info)', tokens)).toBe(tokens['--cso-ui-font-emphasize']);
    const scoped = configThemeTokens(theme, { '--cso-ui-button-primary-bg': '#010203' });
    expect(scoped['--cso-ui-button-primary-bg']).toBe('#010203');
  }
});

test('colored button variants use Wot state colors and keep scoped overrides', () => {
  const palettes = {
    light: { success: ['#0f956c', '#f3fbf9', '#e7f8f3'], alert: ['#d05706', '#fff6eb', '#ffe8cc'], warning: ['#dc2c2c', '#fff5f5', '#ffe3e3'] },
    dark: { success: ['#88dbc3', '#04251b', '#074a36'], alert: ['#ffc078', '#592503', '#813604'], warning: ['#ffa8a8', '#790909', '#a01515'] },
  };
  for (const theme of ['light', 'dark'] as const) {
    const tokens = configThemeTokens(theme);
    for (const tone of ['primary', 'success', 'warning', 'alert', 'danger'] as const) {
      const resolve = (role: string) => resolveThemeColor(`var(--cso-ui-${role})`, tokens);
      const referenceTone = tone === 'danger' ? 'warning' : tone;
      const pressed = referenceTone === 'primary' ? resolve('primary-pressed') : palettes[theme][referenceTone][0];
      expect(resolve(`button-${tone}-variant-text`)).toBe(resolve(tone));
      expect(resolve(`button-${tone}-variant-pressed-text`)).toBe(pressed);
      expect(resolve(`button-${tone}-outline`)).toBe(resolve(tone));
      expect(resolve(`button-${tone}-subtle-outline`)).toBe(resolve(tone));
      expect(resolve(`button-${tone}-outline-pressed`)).toBe(pressed);
      expect(resolve(`button-${tone}-subtle-outline-pressed`)).toBe(pressed);
      expect(resolve(`button-${tone}-pressed-bg`)).toBe(pressed);
      if (referenceTone !== 'primary') {
        expect(resolve(`button-${tone}-soft-bg`)).toBe(palettes[theme][referenceTone][1]);
        expect(resolve(`button-${tone}-soft-pressed-bg`)).toBe(palettes[theme][referenceTone][2]);
      }
    }
  }

  const scoped = configThemeTokens('light', { '--cso-ui-primary-text': '#0050b3' });
  expect(scoped['--cso-ui-button-primary-variant-text']).toBe('#0050b3');
  expect(scoped['--cso-ui-button-primary-variant-pressed-text']).toBe('#0050b3');
  const customAlert = configThemeTokens('light', { '--cso-ui-alert': '#661122' });
  expect(customAlert['--cso-ui-button-alert-pressed-bg']).toBe('var(--cso-ui-alert-pressed)');
});

test('custom CSS foregrounds outside the color parser preserve explicit theme values without crashing', () => {
  for (const theme of ['light', 'dark'] as const) {
    const tokens = configThemeTokens(theme, {
      '--cso-ui-font-on-primary': 'red',
      '--cso-ui-on-warning': 'rebeccapurple',
      '--cso-ui-button-primary-bg': '#123456',
    });
    expect(tokens['--cso-ui-font-on-primary']).toBe('red');
    expect(tokens['--cso-ui-on-primary']).toBe('red');
    expect(tokens['--cso-ui-on-primary-pressed']).toBe('red');
    expect(tokens['--cso-ui-on-warning']).toBe('rebeccapurple');
    expect(tokens['--cso-ui-button-primary-bg']).toBe('#123456');

    const namedBrand = configThemeTokens(theme, configThemeVars({ brand: 'rebeccapurple' }));
    expect(namedBrand['--cso-ui-brand']).toBe('rebeccapurple');
    expect(resolveThemeColor('var(--cso-ui-primary)', namedBrand)).toBe('rebeccapurple');
    expect(namedBrand['--cso-ui-on-primary']).toBe('#ffffffff');
    expect(namedBrand['--cso-ui-primary-text']).toBe('rebeccapurple');
  }
});

test('brand adaptation preserves original alpha and explicit scoped overrides across a native portal', async () => {
  function Snapshot() { return <text className="theme-snapshot">{JSON.stringify(useConfigProvider().tokens)}</text>; }
  const screen = render(<ConfigProvider theme="dark" themeVars={{ brand: '#123456', '--cso-ui-on-warning': '#aabbcc', '--cso-ui-warning-soft': '#010203' }}>
    <RootPortalHost><ConfigProvider fontScale={1.5}><RootPortal><Snapshot /></RootPortal></ConfigProvider></RootPortalHost>
  </ConfigProvider>);
  await waitFor(() => expect(screen.container.querySelector('.ui-config-portal .theme-snapshot')).toBeTruthy());
  const tokens = JSON.parse(screen.container.querySelector('.theme-snapshot')!.textContent!);
  expect(resolveThemeColor('var(--cso-ui-primary)', tokens)).toBe('#123456');
  expect(tokens['--cso-ui-interactive-select']).toBe('#12345633');
  expect(tokens['--cso-ui-font-emphasize']).toBe('#123456ff');
  expect(tokens['--cso-ui-comp-background-focus']).toBe('#000000ff');
  expect(tokens['--cso-ui-on-warning']).toBe('#aabbcc');
  expect(tokens['--cso-ui-warning-soft']).toBe('#010203');
});

test('navigation and tabbar frames, content and placeholders scale together without scaling safe areas', () => {
  const items = [{ title: '一' }, { title: '二' }, { title: '三' }];
  const screen = render(<ConfigProvider fontScale={1.5} environment={{ viewportWidth: 390 }}>
    <Navbar variant="standard" fixed placeholder safeAreaInsetTop statusBarHeight={24} />
    <Tabbar items={items} fixed placeholder safeAreaInsetBottom bottomSafeAreaHeight={20} />
    <Tabbar items={items} fixed shape="round" />
  </ConfigProvider>);
  expect(screen.container.querySelector('.ui-navbar')!.getAttribute('style')).toContain('height: 108px');
  expect(screen.container.querySelector('.ui-navbar-content')!.getAttribute('style')).toContain('height: 84px');
  expect(screen.container.querySelector('.ui-navbar-placeholder')!.getAttribute('style')).toContain('height: 108px');
  expect(screen.container.querySelector('.ui-tabbar')!.getAttribute('style')).toContain('height: 92px');
  expect(screen.container.querySelector('.ui-tabbar-placeholder')!.getAttribute('style')).toContain('height: 92px');
  expect(screen.container.querySelector('.ui-tabbar-round')!.getAttribute('style')).toContain('width: 248px');
  expect(screen.container.querySelector('.ui-tabbar-round')!.getAttribute('style')).toContain('height: 84px');
});

test('long dialogs remain scrollable inside the usable-height cap, keeping action indices intact', async () => {
  const results: unknown[] = [];
  const screen = render(<ConfigProvider environment={{ viewportHeight: 800, statusBarHeight: 40 }} themeVars={{ '--cso-ui-safe-area-bottom': '20px' }}>
    <Dialog show msg="内容" actions={[{ text: '操作一' }, { text: '操作二' }, { text: '操作三' }]} onResult={result => results.push(result)} />
  </ConfigProvider>);
  fireEvent.layoutchange(screen.container.querySelector('.ui-dialog-container')!, { detail: { width: 358, height: 1200 } });
  expect(screen.container.querySelector('.ui-dialog-scroll')!.getAttribute('style')).toContain('height: 666px');
  expect(screen.container.querySelector('.ui-dialog-actions-vertical')).toBeTruthy();
  fireEvent.tap(screen.getByText('操作三').closest('.ui-button')!);
  await waitFor(() => expect(results).toEqual([expect.objectContaining({ index: 2, action: 'action' })]));
});

test('dialog keeps natural short-content height during zoom and remeasures without replacing its prompt editor', async () => {
  rstest.useFakeTimers();
  const original = lynx.createSelectorQuery.bind(lynx);
  let measures = 0;
  rstest.spyOn(lynx, 'createSelectorQuery').mockImplementation(() => {
    const query = original(), select = query.select.bind(query);
    query.select = selector => {
      const node = select(selector), invoke = node.invoke.bind(node);
      node.invoke = options => options.method === 'boundingClientRect'
        ? { exec() { measures++; options.success?.({ height: 300 }); } } as ReturnType<typeof invoke>
        : invoke(options);
      return node;
    };
    return query;
  });
  const screen = render(<ConfigProvider environment={{ viewportHeight: 800 }}><Dialog show type="prompt" /></ConfigProvider>);
  const editor = screen.container.querySelector('.ui-dialog-input');
  fireEvent.layoutchange(screen.container.querySelector('.ui-dialog-container')!, { detail: { width: 358, height: 240 } });
  expect(screen.container.querySelector('.ui-dialog-scroll')!.getAttribute('style')).toContain('height: auto');
  await rstest.advanceTimersByTimeAsync(400);
  expect(measures).toBe(1);
  expect(screen.container.querySelector('.ui-dialog-scroll')!.getAttribute('style')).toContain('height: auto');
  expect(screen.container.querySelector('.ui-dialog-input')).toBe(editor);
});

test('a new dialog request does not inherit a previous long-content viewport', async () => {
  const draw = (requestKey: number) => <ConfigProvider environment={{ viewportHeight: 800 }}><Dialog show requestKey={requestKey} msg={requestKey === 1 ? '长内容' : '短内容'} /></ConfigProvider>;
  const screen = render(draw(1));
  const container = screen.container.querySelector('.ui-dialog-container')!;
  fireEvent.layoutchange(container, { detail: { width: 358, height: 1200 } });
  expect(screen.container.querySelector('.ui-dialog-scroll')!.getAttribute('style')).toContain('height: 720px');
  screen.rerender(draw(2));
  await waitFor(() => expect(screen.getByText('短内容')).toBeTruthy());
  await waitFor(() => expect(screen.container.querySelector('.ui-dialog-scroll')!.getAttribute('style')).toContain('height: auto'));
  expect(screen.container.querySelector('.ui-dialog-container')).toBe(container);
});
