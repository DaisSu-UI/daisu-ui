import { afterEach, expect, rstest, test } from '@rstest/core';
import { cleanup, fireEvent, render } from '@lynx-js/react/testing-library';
import { useImagePreviewLongPress } from './useImagePreviewLongPress.js';

let restorePlatform = () => {};
afterEach(() => { cleanup(); rstest.useRealTimers(); restorePlatform(); });
const point = { touches: [{ clientX: 10, clientY: 10 }] };
const nativePress = (node: Element) => fireEvent(node, Object.assign(new Event('bindEvent:longpress'), { eventType: 'bindEvent', eventName: 'longpress', detail: {} }));
function Example({ enabled = true, source = 'one.jpg', onLongPress }: { enabled?: boolean; source?: string; onLongPress: () => void }) {
  const bindings = useImagePreviewLongPress(enabled, source, onLongPress);
  return <view className="image-press" {...bindings} />;
}
function setPlatform(platform: string) {
  const systemInfo = SystemInfo, previous = systemInfo.platform;
  Object.assign(systemInfo, { platform });
  restorePlatform = () => { Object.assign(systemInfo, { platform: previous }); };
}
function browser() {
  setPlatform('web');
  rstest.useFakeTimers();
}

test('Web long press works with touch and mouse and deduplicates a synthesized native event', async () => {
  browser();
  const press = rstest.fn(), screen = render(<Example onLongPress={press} />);
  const node = screen.container.querySelector('.image-press')!;
  fireEvent.touchstart(node, point);
  await rstest.advanceTimersByTimeAsync(599);
  expect(press).not.toHaveBeenCalled();
  await rstest.advanceTimersByTimeAsync(1);
  expect(press).toHaveBeenCalledTimes(1);
  nativePress(node);
  expect(press).toHaveBeenCalledTimes(1);
  fireEvent.touchend(node, { touches: [] });
  await rstest.advanceTimersByTimeAsync(600);
  fireEvent.mousedown(node, { clientX: 10, clientY: 10, button: 0 });
  await rstest.advanceTimersByTimeAsync(600);
  fireEvent.mouseup(node, { clientX: 10, clientY: 10, button: 0 });
  expect(press).toHaveBeenCalledTimes(2);
});

test('short taps, swipe movement and touch cancellation cannot open the menu', async () => {
  browser();
  const press = rstest.fn(), screen = render(<Example onLongPress={press} />), node = screen.container.querySelector('.image-press')!;
  fireEvent.touchstart(node, point);
  await rstest.advanceTimersByTimeAsync(100);
  fireEvent.touchend(node, { touches: [] });
  await rstest.advanceTimersByTimeAsync(600);
  fireEvent.touchstart(node, point);
  fireEvent.touchmove(node, { touches: [{ clientX: 30, clientY: 10 }] });
  await rstest.advanceTimersByTimeAsync(600);
  fireEvent.touchend(node, { touches: [] });
  fireEvent.touchstart(node, point);
  fireEvent.touchcancel(node, { touches: [] });
  await rstest.advanceTimersByTimeAsync(600);
  expect(press).not.toHaveBeenCalled();
});

test('a second finger cancels the pending long press even without subsequent movement', async () => {
  browser();
  const press = rstest.fn(), screen = render(<Example onLongPress={press} />), node = screen.container.querySelector('.image-press')!;
  fireEvent.touchstart(node, point);
  fireEvent.touchstart(node, { touches: [point.touches[0], { clientX: 20, clientY: 10 }] });
  await rstest.advanceTimersByTimeAsync(700);
  expect(press).not.toHaveBeenCalled();
});

test('hiding, replacing the source and unmounting clear pending long presses', async () => {
  browser();
  for (const change of [{ enabled: false }, { source: 'two.jpg' }]) {
    const press = rstest.fn(), screen = render(<Example onLongPress={press} />), node = screen.container.querySelector('.image-press')!;
    fireEvent.touchstart(node, point);
    screen.rerender(<Example onLongPress={press} {...change} />);
    await rstest.advanceTimersByTimeAsync(700);
    expect(press).not.toHaveBeenCalled();
    screen.unmount();
  }
  const press = rstest.fn(), screen = render(<Example onLongPress={press} />);
  fireEvent.touchstart(screen.container.querySelector('.image-press')!, point);
  screen.unmount();
  await rstest.advanceTimersByTimeAsync(700);
  expect(press).not.toHaveBeenCalled();
});

test('native keeps the engine longpress event and does not add a competing timer', async () => {
  setPlatform('Android');
  rstest.useFakeTimers();
  const press = rstest.fn(), screen = render(<Example onLongPress={press} />), node = screen.container.querySelector('.image-press')!;
  fireEvent.touchstart(node, point);
  await rstest.advanceTimersByTimeAsync(700);
  expect(press).not.toHaveBeenCalled();
  nativePress(node);
  expect(press).toHaveBeenCalledTimes(1);
});
