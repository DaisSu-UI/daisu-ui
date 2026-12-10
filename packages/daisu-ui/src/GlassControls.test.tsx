import { afterEach, expect, test } from '@rstest/core';
import { cleanup, fireEvent, render } from '@lynx-js/react/testing-library';
import { Button } from './Button.js';
import { ConfigProvider } from './ConfigProvider.js';
import { Navbar } from './Navbar.js';
import { Popup } from './Popup.js';
import { InputNumber } from './InputNumber.js';
import { ImagePreview } from './ImagePreview.js';
import { LayerCloseButton } from './LayerCloseButton.js';
import { ButtonRoot } from './primitives/Button.js';
import { Segmented } from './Segmented.js';
import { Switch } from './Switch.js';
import { Toast } from './Toast.js';
import { RootPortalHost } from './RootPortal.js';

afterEach(cleanup);

test('glass backdrop keeps the portal theme and leaves the layer controls interactive', () => {
  let closed = 0;
  const screen = render(<RootPortalHost><ConfigProvider theme="dark">
    <Popup show rootPortal duration={0} effect="glass" glass={{ blurRadius: 11 }} closable onClose={() => closed++} />
    <Toast show duration={0} options={{ msg: '已保存', effect: 'glass', glass: { blurRadius: 9 } }} rootPortal />
  </ConfigProvider></RootPortalHost>);
  const backdrop = screen.container.querySelector('.ui-popup-glass > .ui-glass-backdrop')!;
  expect(backdrop.getAttribute('user-interaction-enabled')).toBe('false');
  expect(backdrop.getAttribute('native-interaction-enabled')).toBe('false');
  expect(backdrop.querySelector('blur-view')!.getAttribute('blur-radius')).toBe('11px');
  expect(backdrop.querySelector('blur-view')!.getAttribute('ios-user-interface-style')).toBe('dark');
  expect(screen.container.querySelector('.ui-toast-glass blur-view')!.getAttribute('blur-radius')).toBe('9px');
  fireEvent.tap(screen.container.querySelector('.ui-popup-close')!, { eventType: 'catchEvent' });
  expect(closed).toBe(1);
});

test('glass segmented selection follows a horizontal drag and commits it only on release', () => {
  const changes: unknown[] = [];
  const screen = render(<Segmented effect="glass" options={['甲', '乙']} onChange={option => changes.push(option.value)} />);
  const track = screen.container.querySelector('.ui-segmented-track')!;
  fireEvent.layoutchange(track, { detail: { width: 160 } });
  const first = track.querySelector('.ui-segmented-item')!;
  fireEvent.touchstart(first, { touches: [{ clientX: 40, clientY: 20 }] });
  fireEvent.touchmove(track, { touches: [{ clientX: 100, clientY: 20 }] });
  expect(track.querySelector('.ui-segmented-slider-dragging')).toBeTruthy();
  expect(changes).toEqual([]);
  fireEvent.touchend(track, { touches: [], changedTouches: [{ clientX: 100, clientY: 20 }] });
  fireEvent.tap(track.querySelectorAll('.ui-segmented-item')[1]!);
  expect(changes).toEqual(['乙']);
});

test('glass switch dragging still uses the async guard and suppresses the following tap', async () => {
  let guards = 0;
  let changes = 0;
  const screen = render(<Switch effect="glass" beforeChange={async () => { guards++; return false; }} onChange={() => changes++} />);
  const control = screen.container.querySelector('.ui-switch')!;
  const thumb = control.querySelector('.ui-switch-action')!;
  fireEvent.layoutchange(control, { detail: { width: 50 } });
  fireEvent.layoutchange(thumb, { detail: { width: 26 } });
  fireEvent.touchstart(control, { touches: [{ clientX: 15, clientY: 20 }] });
  fireEvent.touchmove(control, { touches: [{ clientX: 35, clientY: 20 }] });
  expect(control.querySelector('.ui-switch-action-dragging')).toBeTruthy();
  fireEvent.touchend(control, { touches: [], changedTouches: [{ clientX: 35, clientY: 20 }] });
  await Promise.resolve();
  fireEvent.tap(control);
  expect(guards).toBe(1);
  expect(changes).toBe(0);
});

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
  screen.rerender(<Button label="普通按钮" effect="default" />);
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

test('media close glyphs remain white on their own surface in both themes and accept explicit color overrides', () => {
  const screen = render(<ConfigProvider theme="light"><ImagePreview show duration={0} images={[]} /></ConfigProvider>);
  const glyph = () => screen.container.querySelector('.ui-image-preview-close svg')!.getAttribute('content');
  expect(screen.container.querySelector('.ui-layer-close-media blur-view')).toBeTruthy();
  expect(glyph()).toContain('#fff');
  screen.rerender(<ConfigProvider theme="dark"><ImagePreview show duration={0} images={[]} /></ConfigProvider>);
  expect(glyph()).toContain('#fff');
  screen.rerender(<ImagePreview show duration={0} images={[]} closeIconColor="#123456" buttonGlass={{ backgroundColor: '#eeeeee' }} />);
  expect(glyph()).toContain('#123456');
  expect(screen.container.querySelector('blur-view')!.getAttribute('style')).toContain('rgb(238, 238, 238)');
});

test('popup material parameters and icon colors override scoped defaults while effect can be disabled', () => {
  const tree = (effect: 'default' | 'glass') => <ConfigProvider button={{ effect, glass: { blurRadius: 8, style: 'clear' } }}>
    <Popup show closable duration={0} closeButtonGlass={{ blurRadius: 12 }} closeIconColor="#123456" />
  </ConfigProvider>;
  const screen = render(tree('glass'));
  expect(screen.container.querySelector('.ui-popup-close blur-view')!.getAttribute('blur-radius')).toBe('12px');
  expect(screen.container.querySelector('.ui-popup-close blur-view')!.getAttribute('glass-style')).toBe('clear');
  expect(screen.container.querySelector('.ui-popup-close svg')!.getAttribute('content')).toContain('#123456');
  screen.rerender(tree('default'));
  expect(screen.container.querySelector('blur-view')).toBeNull();
});

test('preview controls default to glass while ordinary buttons and specialized controls keep their original defaults', () => {
  const content = <>
    <Button label="操作" />
    <ImagePreview show images={[]} duration={0} />
    <InputNumber value={1} />
  </>;
  const screen = render(<ConfigProvider>{content}</ConfigProvider>);
  expect(screen.container.querySelector('.ui-image-preview-close blur-view')).toBeTruthy();
  expect(screen.container.querySelector('.ui-button blur-view')).toBeNull();
  expect(screen.container.querySelector('.ui-input-number-action blur-view')).toBeNull();
  screen.rerender(<ConfigProvider button={{ effect: 'default' }}>{content}</ConfigProvider>);
  expect(screen.container.querySelector('blur-view')).toBeNull();
  screen.rerender(<ConfigProvider button={{ effect: 'default' }}>
    <Button label="普通按钮" />
    <ImagePreview show images={[]} buttonEffect="glass" buttonGlass={{ blurRadius: 7, style: 'clear' }} duration={0} />
  </ConfigProvider>);
  expect(screen.container.querySelector('.ui-button blur-view')).toBeNull();
  expect(screen.container.querySelector('.ui-image-preview-close blur-view')!.getAttribute('blur-radius')).toBe('7px');
  expect(screen.container.querySelector('.ui-image-preview-close blur-view')!.getAttribute('glass-style')).toBe('clear');
  screen.rerender(<ImagePreview show images={[]} buttonEffect="default" duration={0} />);
  expect(screen.container.querySelector('blur-view')).toBeNull();
});

test('glass options merge by field across scopes and local overrides without enabling disabled material interaction', () => {
  const screen = render(<ConfigProvider theme="dark" button={{ glass: { blurRadius: 9, backgroundColor: '#112233', borderColor: '#445566', interactive: false } }}>
    <ConfigProvider button={{ glass: { borderWidth: 0 } }}>
      <Button effect="glass" label="局部材质" glass={{ style: 'clear', blurRadius: undefined }} />
      <Popup show closable duration={0} />
    </ConfigProvider>
  </ConfigProvider>);
  const material = screen.container.querySelector('.ui-button blur-view')!;
  expect(material.getAttribute('blur-radius')).toBe('9px');
  expect(material.getAttribute('glass-style')).toBe('clear');
  expect(material.getAttribute('glass-interactive')).toBe('false');
  expect(material.getAttribute('ios-user-interface-style')).toBe('dark');
  expect(material.getAttribute('style')).toContain('border-width: 0px');
  expect(material.getAttribute('style')).toContain('rgb(17, 34, 51)');
  const close = screen.container.querySelector('.ui-popup-close blur-view')!;
  expect(close.getAttribute('blur-radius')).toBe('9px');
  expect(close.getAttribute('glass-style')).toBe('regular');
  screen.rerender(<Button effect="glass" label="非法数值" disabled glass={{ blurRadius: NaN, borderWidth: Infinity, interactive: true }} />);
  expect(screen.container.querySelector('blur-view')!.getAttribute('blur-radius')).toBe('16px');
  expect(screen.container.querySelector('blur-view')!.getAttribute('glass-interactive')).toBe('false');
});

test('instance effects opt out without adding material to unstyled primitives', () => {
  const screen = render(<>
    <Button label="普通操作" effect="default" />
    <Popup show closable closeButtonEffect="default" duration={0} />
    <ButtonRoot><text>无样式交互原语</text></ButtonRoot>
  </>);
  expect(screen.container.querySelector('blur-view')).toBeNull();
});

test('Android backdrop sampling can stop in a scope and resume for a dynamic surface without changing tap behavior', () => {
  let taps = 0;
  const screen = render(<ConfigProvider button={{ glass: { autoUpdate: false, blurRadius: 9 } }}>
    <Button effect="glass" label="固定背景" onTap={() => taps++} />
    <Button effect="glass" label="动态背景" glass={{ autoUpdate: true }} />
    <Popup show closable duration={0} />
  </ConfigProvider>);
  const materials = screen.container.querySelectorAll('.ui-button blur-view');
  expect(materials[0]!.getAttribute('enable-auto-blur')).toBe('false');
  expect(materials[0]!.getAttribute('blur-radius')).toBe('9px');
  expect(materials[1]!.getAttribute('enable-auto-blur')).toBe('true');
  expect(screen.container.querySelector('.ui-popup-close blur-view')!.getAttribute('enable-auto-blur')).toBe('false');
  fireEvent.tap(screen.container.querySelector('.ui-button')!);
  expect(taps).toBe(1);
  screen.rerender(<Button effect="glass" label="默认行为" />);
  expect(screen.container.querySelector('blur-view')!.hasAttribute('enable-auto-blur')).toBe(false);
});


for (const theme of ['light', 'dark'] as const) {
  test(`glass touch highlighting defaults off across navigation, buttons and close controls (${theme})`, () => {
    let backs = 0, adds = 0, closes = 0;
    const controls = <>
      <Navbar onBack={() => backs++} rightContent={<Button effect="glass" label="新增" onTap={() => adds++} />} />
      <LayerCloseButton show onClose={() => closes++} label="关闭" className="test-glass-close" effect="glass" />
    </>;
    const screen = render(<ConfigProvider theme={theme}>{controls}</ConfigProvider>);
    const surfaces = () => screen.container.querySelectorAll('blur-view');
    expect(surfaces().length).toBe(3);
    for (const surface of surfaces()) {
      expect(surface.getAttribute('glass-interactive')).toBe('false');
      expect(surface.getAttribute('blur-effect')).toBe('glass');
    }
    fireEvent.tap(screen.container.querySelector('.nav-left')!);
    fireEvent.tap(screen.container.querySelector('.ui-button')!);
    fireEvent.tap(screen.container.querySelector('.test-glass-close')!, { eventType: 'catchEvent' });
    expect([backs, adds, closes]).toEqual([1, 1, 1]);
    screen.rerender(<ConfigProvider theme={theme} button={{ glass: { interactive: true } }}>{controls}</ConfigProvider>);
    for (const surface of surfaces()) expect(surface.getAttribute('glass-interactive')).toBe('true');
    screen.rerender(<ConfigProvider theme={theme} button={{ glass: { interactive: true } }}>
      <Button effect="glass" label="局部关闭" glass={{ interactive: false }} />
      <Button effect="glass" label="禁用" disabled />
      <Button effect="glass" label="加载" loading />
      <Navbar leftDisabled />
    </ConfigProvider>);
    for (const surface of surfaces()) expect(surface.getAttribute('glass-interactive')).toBe('false');
  });
}
