import { afterEach, expect, test } from '@rstest/core';
import { cleanup, render, waitFor } from '@lynx-js/react/testing-library';
import { Text } from './Text.js';
import { ConfigProvider } from './ConfigProvider.js';
import { RootPortal, RootPortalHost } from './RootPortal.js';
import { designTypography } from './designTokens.js';
import { useConfigProvider } from './configContext.js';

afterEach(cleanup);

test('selectable enables native text selection on an unflattened node and can be turned off', () => {
  const screen = render(<Text text="可复制的文本" selectable />);
  const node = screen.container.querySelector('text.ui-text')!;
  expect(node.getAttribute('text-selection')).toBe('true');
  expect(node.getAttribute('flatten')).toBe('false');

  screen.rerender(<Text text="可复制的文本" selectable={false} />);
  expect(node.hasAttribute('text-selection')).toBe(false);
  expect(node.hasAttribute('flatten')).toBe(false);
});

test('typography roles use natural line metrics and explicit text props take precedence', () => {
  const screen = render(<ConfigProvider fontScale={1.5}>
    <Text text="标题" typography="Title_S" />
    <Text text="覆写" typography="Title_S" size={18} bold={false} lineHeight={26} color="#123456" />
    <Text text="极小说明" typography="Caption_S" />
    <Text text="旧用法" bold />
  </ConfigProvider>);
  const texts = screen.container.querySelectorAll('.ui-text');
  expect(texts[0]!.getAttribute('style')).toContain('--cso-ui-title-s-font-size');
  expect(texts[0]!.getAttribute('style')).toContain('line-height: normal');
  expect(texts[1]!.getAttribute('style')).toContain('font-size: 27px');
  expect(texts[1]!.getAttribute('style')).toContain('font-weight: 400');
  expect(texts[1]!.getAttribute('style')).toContain('line-height: 39px');
  expect(texts[1]!.getAttribute('style')).toContain('color: rgb(18, 52, 86)');
  expect(texts[2]!.getAttribute('style')).toContain('--cso-ui-caption-s-font-size');
  expect(texts[3]!.getAttribute('style')).toContain('font-weight: 700');
  expect(designTypography.Caption_S.fontSize).toBe(8);
});

test('role overrides and system font scaling survive a nested provider and native portal', async () => {
  function Scope() {
    const { tokens } = useConfigProvider();
    return <text className="role-scope">{tokens['--cso-ui-title-s-font-size']}</text>;
  }
  const tree = (scale: number) => <ConfigProvider fontScale={scale} themeVars={{ '--cso-ui-title-s-font-size': '22px' }}>
    <RootPortalHost><ConfigProvider><RootPortal><Scope /><Text typography="Title_S" text="弹层标题" /></RootPortal></ConfigProvider></RootPortalHost>
  </ConfigProvider>;
  const screen = render(tree(1.5));
  await waitFor(() => expect(screen.container.querySelector('.ui-config-portal')).toBeTruthy());
  expect(screen.container.querySelector('.ui-config-portal .role-scope')!.textContent).toBe('33px');
  screen.rerender(tree(2));
  await waitFor(() => expect(screen.container.querySelector('.ui-config-portal .role-scope')!.textContent).toBe('44px'));
});
