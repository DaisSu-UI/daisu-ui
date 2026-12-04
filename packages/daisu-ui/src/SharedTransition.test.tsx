import { afterEach, expect, rstest, test } from '@rstest/core';
import { cleanup, fireEvent, render, waitFor } from '@lynx-js/react/testing-library';
import { ConfigProvider } from './ConfigProvider.js';
import { RootPortalHost } from './RootPortal.js';
import { SharedTransition } from './motion/SharedTransition.js';
import { measureSharedNode } from './motion/sharedMeasure.js';
import { sharedFrame, validSharedRect } from './motion/sharedGeometry.js';

rstest.mock('./motion/sharedMeasure.js', () => ({ measureSharedNode: rstest.fn() }));
afterEach(() => { cleanup(); rstest.mocked(measureSharedNode).mockReset(); });
const viewport = { left: 0, top: 0, width: 390, height: 844 };
let source = { left: 16, top: 220, width: 358, height: 320 };
function geometry() {
  let count = 0;
  source = { left: 16, top: 220, width: 358, height: 320 };
  rstest.mocked(measureSharedNode).mockImplementation(async () => ++count % 2 ? source : viewport);
}

test('shared geometry uses relative coordinates and falls back for missing, offscreen or invalid bounds', () => {
  expect(sharedFrame(source, { ...viewport, left: 5, top: 10 }, 20).transform).toBe('translate(11px, 210px)');
  expect(sharedFrame(undefined, viewport, 20).opacity).toBe(0);
  expect(sharedFrame({ ...source, top: 900 }, viewport, 20).opacity).toBe(0);
  expect(sharedFrame({ ...source, top: -10 }, viewport, -1).borderRadius).toBe('0px');
  expect(validSharedRect({ ...source, width: NaN })).toBe(false);
  expect(validSharedRect({ ...source, height: 0 })).toBe(false);
});

test('return remeasures the source and releases the portal and source placeholder after leave', async () => {
  geometry();
  const changed = rstest.fn(), left = rstest.fn();
  const tree = (show: boolean) => <RootPortalHost><SharedTransition show={show} onShowChange={changed}
    duration={30} source={<text>卡片</text>} onAfterLeave={left}>
    {({ entered }) => <text>{entered ? '可阅读' : '转场中'}</text>}
  </SharedTransition></RootPortalHost>;
  const screen = render(tree(false));
  fireEvent.tap(screen.container.querySelector('.ui-shared-source')!);
  expect(changed).toHaveBeenCalledWith(true);
  screen.rerender(tree(true));
  await waitFor(() => expect(screen.getByText('可阅读')).toBeTruthy());
  // The opaque expanding surface contains its source. Retain the decoded source below it
  // so leaving never depends on a second native opacity/decode handoff.
  expect(screen.container.querySelector('.ui-shared-source')!.getAttribute('style')).toContain('opacity: 1');
  source = { ...source, top: 120 };
  screen.rerender(tree(false));
  await waitFor(() => expect(left).toHaveBeenCalledTimes(1));
  expect(rstest.mocked(measureSharedNode).mock.calls.length).toBeGreaterThanOrEqual(4);
  expect(screen.container.querySelector('.ui-shared-viewport')).toBeNull();
  await waitFor(() => expect(screen.container.querySelector('.ui-shared-source')!.getAttribute('style')).toContain('opacity: 1'));
});

test('reopening during leave cancels obsolete completion and disabled motion completes without delay', async () => {
  geometry();
  const left = rstest.fn();
  const tree = (show: boolean, disabled = false) => <ConfigProvider motion={{ enabled: !disabled }}><RootPortalHost>
    <SharedTransition show={show} onShowChange={() => {}} duration={80} source={<text>卡片</text>} onAfterLeave={left}>
      {({ entered }) => <text>{entered ? '展开' : '过渡'}</text>}
    </SharedTransition>
  </RootPortalHost></ConfigProvider>;
  const screen = render(tree(true));
  await waitFor(() => expect(screen.getByText('展开')).toBeTruthy());
  screen.rerender(tree(false));
  await waitFor(() => expect(screen.getByText('过渡')).toBeTruthy());
  screen.rerender(tree(true));
  await waitFor(() => expect(screen.getByText('展开')).toBeTruthy());
  expect(left).not.toHaveBeenCalled();
  screen.rerender(tree(false, true));
  await waitFor(() => expect(screen.container.querySelector('.ui-shared-viewport')).toBeNull());
  expect(left).toHaveBeenCalledTimes(1);
});

test('preparing an image keeps the decoded source visible until load, then leaves without hiding the source', async () => {
  geometry();
  const tree = (show: boolean) => <RootPortalHost>
    <SharedTransition show={show} waitForReady onShowChange={() => {}} duration={20} source={<text>源卡片</text>}>
      {({ entered, onReady }) => <view><image className="hero" src="cover.jpg" bindload={onReady} binderror={onReady} /><text>{entered ? '就绪' : '等待图片'}</text></view>}
    </SharedTransition>
  </RootPortalHost>;
  const screen = render(tree(true));
  await waitFor(() => expect(screen.container.querySelector('.hero')).toBeTruthy());
  expect(screen.container.querySelector('.ui-shared-source')!.getAttribute('style')).toContain('opacity: 1');
  expect(screen.container.querySelector('.ui-shared-surface')!.getAttribute('style')).toContain('opacity: 0');
  fireEvent(screen.container.querySelector('.hero')!, Object.assign(new Event('bindEvent:load'), {
    eventType: 'bindEvent', eventName: 'load', detail: { width: 400, height: 250 },
  }));
  await waitFor(() => expect(screen.getByText('就绪')).toBeTruthy());
  screen.rerender(tree(false));
  await waitFor(() => expect(screen.container.querySelector('.ui-shared-viewport')).toBeNull());
  expect(screen.container.querySelector('.ui-shared-source')!.getAttribute('style')).toContain('opacity: 1');
});
