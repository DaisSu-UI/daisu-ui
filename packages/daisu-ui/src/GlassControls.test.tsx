import { afterEach, expect, test } from '@rstest/core';
import { cleanup, fireEvent, render } from '@lynx-js/react/testing-library';
import { Button } from './Button.js';
import { ConfigProvider } from './ConfigProvider.js';
import { Navbar } from './Navbar.js';
import { Popup } from './Popup.js';

afterEach(cleanup);

test('glass buttons keep tap semantics through disabled, loading and theme changes', () => {
  let taps = 0;
  const tree = (disabled = false, loading = false, theme: 'light' | 'dark' = 'light') => <ConfigProvider theme={theme}><Button effect="glass" label="操作" disabled={disabled} loading={loading} onTap={() => taps++} /></ConfigProvider>;
  const screen = render(tree());
  const tap = () => fireEvent.tap(screen.container.querySelector('.ui-button')!);
  tap(); expect(taps).toBe(1);
  screen.rerender(tree(true)); tap(); expect(taps).toBe(1);
  expect(screen.container.querySelector('blur-view')!.getAttribute('glass-interactive')).toBe('false');
  screen.rerender(tree(false, true)); tap(); expect(taps).toBe(1);
  expect(screen.container.querySelector('.ui-button-spinner')).toBeTruthy();
  expect(screen.container.querySelector('blur-view')!.getAttribute('glass-interactive')).toBe('false');
  screen.rerender(tree(false, false, 'dark')); tap(); expect(taps).toBe(2);
  expect(screen.container.querySelector('blur-view')!.getAttribute('ios-user-interface-style')).toBe('dark');
  screen.rerender(<Button label="普通按钮" />);
  expect(screen.container.querySelector('blur-view')).toBeNull();
});

test('built-in navbar arrows default to glass while opt-out and custom slots keep precedence', () => {
  let backs = 0;
  const screen = render(<Navbar variant="standard" leftArrow onBack={() => backs++} />);
  expect(screen.container.querySelector('.ui-navbar-back-glass')).toBeTruthy();
  fireEvent.tap(screen.container.querySelector('.ui-navbar-left')!); expect(backs).toBe(1);
  screen.rerender(<Navbar leftDisabled onBack={() => backs++} />);
  expect(screen.container.querySelector('.ui-navbar-back-glass')!.getAttribute('glass-interactive')).toBe('false');
  fireEvent.tap(screen.container.querySelector('.nav-left')!); expect(backs).toBe(1);
  screen.rerender(<Navbar backButtonEffect="default" />);
  expect(screen.container.querySelector('blur-view')).toBeNull();
  expect(screen.container.querySelector('.nav-back-circle .ui-icon')).toBeTruthy();
  screen.rerender(<Navbar left={<text>自定义</text>} />);
  expect(screen.container.querySelector('blur-view')).toBeNull();
  screen.rerender(<Navbar capsule={<text>胶囊</text>} />);
  expect(screen.container.querySelector('blur-view')).toBeNull();
  screen.rerender(<Navbar leftArrow={false} />);
  expect(screen.container.querySelector('.nav-back-circle')).toBeNull();
});

test('popup glass close controls retain controlled close reasons and can opt out', () => {
  const reasons: string[] = [], changes: boolean[] = [];
  const props = { show: true, closable: true, duration: 0, onClose: (reason: 'close' | 'modal') => reasons.push(reason), onChange: (show: boolean) => changes.push(show) };
  const screen = render(<ConfigProvider theme="dark"><Popup {...props} title="标题"><text>内容</text></Popup></ConfigProvider>);
  const close = screen.container.querySelector('.ui-popup-close')!;
  expect(close.querySelector('blur-view')!.getAttribute('ios-user-interface-style')).toBe('dark');
  expect(close.querySelector('.ui-icon')).toBeTruthy();
  fireEvent.tap(close, { eventType: 'catchEvent' });
  expect(reasons).toEqual(['close']); expect(changes).toEqual([false]);
  screen.rerender(<Popup {...props} closeButtonEffect="default" />);
  expect(screen.container.querySelector('.ui-popup-close blur-view')).toBeNull();
  fireEvent.tap(screen.container.querySelector('.ui-popup-close')!, { eventType: 'catchEvent' });
  expect(reasons).toEqual(['close', 'close']);
});
