import { expect, test } from '@rstest/core';
import { cleanup, fireEvent, render } from '@lynx-js/react/testing-library';
import { useState } from '@lynx-js/react';
import { FloatingPanel } from './FloatingPanel.js';
import { nearestPanelAnchor, panelAnchors, panelHeight } from './floatingPanelModel.js';

test('FloatingPanel normalizes anchors, clamps heights, and chooses the nearest stop', () => {
  expect(panelAnchors([400, NaN, -1, 100, 400, 1000], 800)).toEqual([100, 400, 800]);
  expect(panelAnchors(undefined, 800)).toEqual([100, 480]); expect(panelAnchors([], 60)).toEqual([60]);
  expect(panelHeight(0, [100, 400])).toBe(100); expect(panelHeight(999, [100, 400])).toBe(400);
  expect(nearestPanelAnchor(280, [100, 320, 560])).toBe(320);
});
function touch(node: Element, type: string, x: number, y: number, catchEvent = false) {
  const eventType = catchEvent ? 'catchEvent' : 'bindEvent';
  fireEvent(node, Object.assign(new Event(`${eventType}:${type}`), { eventName: type, eventType, touches: [{ clientX: x, clientY: y }], changedTouches: [{ clientX: x, clientY: y }] }));
}
test('FloatingPanel drags and snaps only on release, cancellation restores height, horizontal content gestures stay inert', () => {
  const values: number[] = [];
  try {
    const screen = render(<FloatingPanel anchors={[100, 320, 560]} onHeightChange={({ height }) => values.push(height)} />);
    const header = screen.container.querySelector('.ui-floating-panel-header')!;
    touch(header, 'touchstart', 100, 700, true); touch(header, 'touchmove', 100, 480, true);
    expect(values).toEqual([]); expect(screen.container.querySelector('.ui-floating-panel')?.getAttribute('style')).toContain('translateY(240px)');
    touch(header, 'touchend', 100, 480, true); expect(values).toEqual([320]);
    touch(header, 'touchstart', 100, 480, true); touch(header, 'touchmove', 100, 200, true); touch(header, 'touchcancel', 100, 200, true);
    expect(values).toEqual([320]); expect(screen.container.querySelector('.ui-floating-panel')?.getAttribute('style')).toContain('translateY(240px)');
    const content = screen.container.querySelector('.ui-floating-panel-content')!;
    touch(content, 'touchstart', 100, 500); touch(content, 'touchmove', 200, 490); touch(content, 'touchend', 200, 490);
    expect(values).toEqual([320]);
  } finally { cleanup(); }
});
test('FloatingPanel controlled height, content disable, and expanded scrolling preserve the owner state', () => {
  const values: number[] = [];
  try {
    const props = { anchors: [100, 400], onHeightChange: ({ height }: { height: number }) => values.push(height) };
    const screen = render(<FloatingPanel {...props} height={100} contentDraggable={false} />);
    const content = screen.container.querySelector('.ui-floating-panel-content')!;
    touch(content, 'touchstart', 100, 700); touch(content, 'touchmove', 100, 300); touch(content, 'touchend', 100, 300);
    expect(values).toEqual([]);
    const header = screen.container.querySelector('.ui-floating-panel-header')!;
    touch(header, 'touchstart', 100, 700, true); touch(header, 'touchmove', 100, 300, true); touch(header, 'touchend', 100, 300, true);
    expect(values).toEqual([400]); expect(screen.container.querySelector('.ui-floating-panel')?.getAttribute('style')).toContain('translateY(300px)');
    screen.rerender(<FloatingPanel {...props} height={400} />);
    const scroller = lynx.createSelectorQuery().select('.ui-floating-panel-scroll') as unknown as Element;
    fireEvent.scroll(scroller, { detail: { scrollTop: 80 } });
    touch(content, 'touchstart', 100, 300); touch(content, 'touchmove', 100, 600); touch(content, 'touchend', 100, 600);
    expect(values).toEqual([400]);
  } finally { cleanup(); }
});

test('拖动途中保留原生滚动权限，反复展开收起后仍能继续拖动', () => {
  const values: number[] = [];
  function PickerPanel() {
    const [height, setHeight] = useState(100);
    return <FloatingPanel anchors={[100, 400]} height={height} onHeightChange={({ height: next }) => {
      values.push(next); setHeight(next);
    }} />;
  }
  try {
    const screen = render(<PickerPanel />);
    const header = screen.container.querySelector('.ui-floating-panel-header')!;
    const scroll = () => screen.container.querySelector('.ui-floating-panel-scroll')!;
    for (let index = 0; index < 3; index++) {
      touch(header, 'touchstart', 100, 700, true);
      touch(header, 'touchmove', 100, 300, true);
      expect(scroll().getAttribute('enable-scroll')).toBe('false');
      touch(header, 'touchend', 100, 300, true);
      expect(scroll().getAttribute('enable-scroll')).toBe('true');
      touch(header, 'touchstart', 100, 300, true);
      touch(header, 'touchmove', 100, 700, true);
      expect(scroll().getAttribute('enable-scroll')).toBe('true');
      touch(header, 'touchend', 100, 700, true);
      expect(scroll().getAttribute('enable-scroll')).toBe('false');
    }
    expect(values).toEqual([400, 100, 400, 100, 400, 100]);
  } finally { cleanup(); }
});

test('系统接管导致触摸结束丢失时，下一次按下可以恢复面板拖动', () => {
  const values: number[] = [];
  try {
    const screen = render(<FloatingPanel anchors={[100, 400]} onHeightChange={({ height }) => values.push(height)} />);
    const header = screen.container.querySelector('.ui-floating-panel-header')!;
    touch(header, 'touchstart', 100, 700, true);
    touch(header, 'touchmove', 100, 500, true);
    // 模拟原生手势中断且未向 JS 投递 end/cancel。
    touch(header, 'touchstart', 100, 700, true);
    touch(header, 'touchmove', 100, 300, true);
    touch(header, 'touchend', 100, 300, true);
    expect(values).toEqual([400]);
  } finally { cleanup(); }
});

test('Android 展开列表仅在顶部接管下拉，向上及已滚动内容交给原生滚动', () => {
  const systemInfo = SystemInfo, platform = systemInfo.platform;
  // 测试环境切换线程时会重新注入原对象，不能只替换当前 global。
  Object.assign(systemInfo, { platform: 'Android' });
  try {
    const screen = render(<FloatingPanel anchors={[100, 400]} height={400} />);
    const content = screen.container.querySelector('.ui-floating-panel-content')!;
    expect(content.getAttribute('consume-slide-event')).toBe('[[45,135]]');
    const scroll = lynx.createSelectorQuery().select('.ui-floating-panel-scroll') as unknown as Element;
    fireEvent.scroll(scroll, { detail: { scrollTop: 80 } });
    expect(content.getAttribute('consume-slide-event')).toBeNull();
    fireEvent.scroll(scroll, { detail: { scrollTop: 0 } });
    expect(content.getAttribute('consume-slide-event')).toBe('[[45,135]]');
  } finally { cleanup(); Object.assign(systemInfo, { platform }); }
});

test('iOS 面板不消费宿主手势，反复展开收起后保留列表点击和顶部下拉', () => {
  const systemInfo = SystemInfo, platform = systemInfo.platform;
  Object.assign(systemInfo, { platform: 'iOS' });
  const heights: number[] = [];
  let selected = 0;
  function PickerPanel() {
    const [height, setHeight] = useState(100);
    return <FloatingPanel anchors={[100, 400]} height={height} onHeightChange={({ height: next }) => {
      heights.push(next); setHeight(next);
    }}><view className="place" bindtap={() => selected++}><text>地点</text></view></FloatingPanel>;
  }
  try {
    const screen = render(<PickerPanel />);
    const header = screen.container.querySelector('.ui-floating-panel-header')!;
    const content = screen.container.querySelector('.ui-floating-panel-content')!;
    const scroll = lynx.createSelectorQuery().select('.ui-floating-panel-scroll') as unknown as Element;
    const swipeContent = (from: number, to: number) => {
      touch(content, 'touchstart', 100, from);
      touch(content, 'touchmove', 100, to);
      touch(content, 'touchend', 100, to);
    };
    expect(screen.container.querySelector('.ui-floating-panel')!.getAttribute('ios-enable-simultaneous-touch')).toBe('true');
    for (let index = 0; index < 3; index++) {
      swipeContent(700, 300);
      expect(screen.container.querySelector('.ui-floating-panel-scroll')!.getAttribute('enable-scroll')).toBe('true');
      // 向上交给列表，列表离开顶部后下拉也不收起面板。
      swipeContent(300, 200);
      fireEvent.scroll(scroll, { detail: { scrollTop: 80 } });
      swipeContent(300, 700);
      expect(heights.length).toBe(index * 2 + 1);
      fireEvent.scroll(scroll, { detail: { scrollTop: 0 } });
      swipeContent(300, 700);
      expect(screen.container.querySelector('.ui-floating-panel-scroll')!.getAttribute('enable-scroll')).toBe('false');
      // 任一停靠点均不安装 consume-slide 的原生手势拦截。
      expect(header.getAttribute('consume-slide-event')).toBeNull();
      expect(content.getAttribute('consume-slide-event')).toBeNull();
      fireEvent.tap(lynx.createSelectorQuery().select('.place') as unknown as Element);
    }
    expect(heights).toEqual([400, 100, 400, 100, 400, 100]);
    expect(selected).toBe(3);
  } finally {
    cleanup();
    Object.assign(systemInfo, { platform });
  }
});
