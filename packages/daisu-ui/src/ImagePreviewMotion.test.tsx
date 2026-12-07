import { afterEach, expect, rstest, test } from '@rstest/core';
import { cleanup, fireEvent, render, waitFor } from '@lynx-js/react/testing-library';
import { ImagePreview } from './ImagePreview.js';
import { runOnBackground, runOnMainThread, useMainThreadRef } from '@lynx-js/react';
import type { PreviewGestureBridge } from './ImagePreviewGestures.js';
import type { NodesRef } from '@lynx-js/types';
import { ImagePreviewMotion } from './ImagePreviewMotion.js';
import { measureSharedNode } from './motion/sharedMeasure.js';

rstest.mock('./motion/sharedMeasure.js', () => ({ measureSharedNode: rstest.fn() }));
afterEach(() => { cleanup(); rstest.mocked(measureSharedNode).mockReset(); rstest.useRealTimers(); });
const viewport = { left: 0, top: 0, width: 390, height: 844 };
const source = { left: 12, top: 208, width: 88, height: 88 };
function geometry() {
  rstest.mocked(measureSharedNode).mockImplementation(async node => node ? viewport : source);
}
function loaded(image: Element) {
  fireEvent(image, Object.assign(new Event('bindEvent:load'), {
    eventType: 'bindEvent', eventName: 'load', detail: { width: 800, height: 400 },
  }));
}

test('opening and reopening a non-first image never prepare the previous session image', async () => {
  geometry();
  const images = ['first.jpg', 'second.jpg', 'third.jpg', 'fourth.jpg'];
  const getSource = rstest.fn(() => null);
  const tree = (show: boolean, startPosition: number) => <ImagePreview show={show} images={images}
    startPosition={startPosition} sharedTransition={{ getSource, duration: 0 }} />;
  const screen = render(tree(false, 0));
  screen.rerender(tree(true, 3));
  await waitFor(() => expect(screen.container.querySelector('.ui-image-preview-motion-image image')).toBeTruthy());
  expect(getSource).toHaveBeenNthCalledWith(1, 3);
  expect(screen.container.querySelector('.ui-image-preview-motion-image image')!.getAttribute('src')).toBe('fourth.jpg');
  loaded(screen.container.querySelector('.ui-image-preview-motion-image image')!);
  await waitFor(() => expect(screen.container.querySelector('.ui-image-preview-motion-gallery')!.getAttribute('user-interaction-enabled')).toBe('true'));
  screen.rerender(tree(false, 3));
  screen.rerender(tree(true, 2));
  await waitFor(() => expect(getSource).toHaveBeenCalledWith(2));
  await waitFor(() => expect(screen.container.querySelector('.ui-image-preview-motion-image image')!.getAttribute('src')).toBe('third.jpg'));
});

test('image return uses the current gallery dimensions without waiting for another native load', async () => {
  geometry();
  const getSource = rstest.fn(() => null), left = rstest.fn();
  function Fixture({ show, index }: { show: boolean; index: number }) {
    const bridge = useMainThreadRef({ images: [], sizes: { 1: { width: 800, height: 400, imageKey: "1.jpg" } },
      rect: null, backdrop: null, opacity: 1 });
    return <ImagePreviewMotion show={show} index={index} src={`${index}.jpg`}
      gestureBridge={bridge} options={{ getSource, duration: 0 }} onAfterLeave={left}><text>gallery</text></ImagePreviewMotion>;
  }
  const tree = (show: boolean, index: number) => <Fixture show={show} index={index} />;
  const screen = render(tree(true, 0));
  await waitFor(() => expect(screen.container.querySelector('.ui-image-preview-motion-image image')).toBeTruthy());
  const oldImage = screen.container.querySelector('.ui-image-preview-motion-image image')!;
  loaded(oldImage);
  await waitFor(() => expect(screen.container.querySelector('.ui-image-preview-motion-gallery')!.getAttribute('user-interaction-enabled')).toBe('true'));
  screen.rerender(tree(true, 1));
  await waitFor(() => expect(getSource).toHaveBeenLastCalledWith(1));
  await waitFor(() => expect(screen.container.querySelector('.ui-image-preview-motion-image image')!.getAttribute('src')).toBe('1.jpg'));
  screen.rerender(tree(false, 1));
  await waitFor(() => expect(screen.container.querySelector('.ui-image-preview-motion-image image')!.getAttribute('src')).toBe('1.jpg'));
  expect(getSource).toHaveBeenLastCalledWith(1);
  await waitFor(() => expect(left).toHaveBeenCalledTimes(1));
  loaded(oldImage);
  expect(left).toHaveBeenCalledTimes(1);
});

test('a reused motion hands off each newly selected image using its current source', async () => {
  geometry();
  const left = rstest.fn();
  function Fixture({ show, index }: { show: boolean; index: number }) {
    const bridge: PreviewGestureBridge = useMainThreadRef({ images: [], sizes: {
      0: { width: 800, height: 400, imageKey: '0.jpg' },
      1: { width: 800, height: 400, imageKey: '1.jpg' },
      3: { width: 800, height: 400, imageKey: '3.jpg' },
    }, rect: null, backdrop: null, opacity: 1 });
    return <ImagePreviewMotion show={show} index={index} src={`${index}.jpg`} gestureBridge={bridge}
      options={{ getSource: () => null, duration: 0 }} onAfterLeave={left}><text>gallery</text></ImagePreviewMotion>;
  }
  const screen = render(<Fixture show index={0} />);
  for (const [round, index] of [0, 1, 3, 1].entries()) {
    screen.rerender(<Fixture show index={index} />);
    await waitFor(() => expect(screen.container.querySelector('.ui-image-preview-motion-image image')!.getAttribute('src')).toBe(`${index}.jpg`));
    loaded(screen.container.querySelector('.ui-image-preview-motion-image image')!);
    await waitFor(() => expect((screen.container.querySelector('.ui-image-preview-motion-gallery') as HTMLElement).style.opacity).toBe('1'));
    await waitFor(() => expect((screen.container.querySelector('.ui-image-preview-motion-image') as HTMLElement).style.opacity).toBe('0'));
    screen.rerender(<Fixture show={false} index={index} />);
    await waitFor(() => expect(left).toHaveBeenCalledTimes(round + 1));
  }
});

test('failed thumbnail lookup fades and releases preview nodes, including on rapid reopen', async () => {
  const getSource = rstest.fn(() => { throw new Error('detached thumbnail'); });
  const tree = (show: boolean) => <ImagePreview show={show} images={['photo.jpg']}
    sharedTransition={{ getSource, duration: 0 }} />;
  const screen = render(tree(true));
  await waitFor(() => expect(screen.container.querySelector('.ui-image-preview-motion-gallery')!.getAttribute('user-interaction-enabled')).toBe('true'));
  screen.rerender(tree(false));
  screen.rerender(tree(true));
  await waitFor(() => expect(screen.container.querySelector('.ui-image-preview-motion-gallery')!.getAttribute('user-interaction-enabled')).toBe('true'));
  screen.rerender(tree(false));
  await waitFor(() => expect(screen.container.querySelector('.ui-image-preview-swiper')).toBeNull());
  expect((screen.container.querySelector('.ui-image-preview') as HTMLElement).style.display).toBe('none');
  expect(screen.container.querySelector('.ui-image-preview-swiper')).toBeNull();
});

test('an image that never finishes loading cannot leave an invisible blocking preview', async () => {
  rstest.useFakeTimers(); geometry();
  const tree = (show: boolean) => <ImagePreview show={show} images={['stalled.jpg']}
    sharedTransition={{ getSource: () => null, duration: 0 }} />;
  const screen = render(tree(true));
  await rstest.advanceTimersByTimeAsync(1250);
  expect(screen.container.querySelector('.ui-image-preview-motion-gallery')!.getAttribute('user-interaction-enabled')).toBe('true');
  screen.rerender(tree(false));
  await rstest.advanceTimersByTimeAsync(3000);
  expect(screen.container.querySelector('.ui-image-preview-swiper')).toBeNull();
  expect((screen.container.querySelector('.ui-image-preview') as HTMLElement).style.display).toBe('none');
});


test('closing a cached image reuses its native image node and never waits for a second load event', async () => {
  geometry();
  const left = rstest.fn();
  const tree = (show: boolean) => <ImagePreviewMotion show={show} index={0} src="cached.jpg"
    options={{ getSource: () => null, duration: 0 }} onAfterLeave={left}><text>gallery</text></ImagePreviewMotion>;
  const screen = render(tree(true));
  await waitFor(() => expect(screen.container.querySelector('.ui-image-preview-motion-image image')).toBeTruthy());
  const image = screen.container.querySelector('.ui-image-preview-motion-image image')!;
  loaded(image);
  await waitFor(() => expect(screen.container.querySelector('.ui-image-preview-motion-gallery')!.getAttribute('user-interaction-enabled')).toBe('true'));
  screen.rerender(tree(false));
  await waitFor(() => expect(left).toHaveBeenCalledTimes(1));
  expect(measureSharedNode).toHaveBeenCalledTimes(2);
  expect(screen.container.querySelector('.ui-image-preview-motion-image image')).toBe(image);
});

test('main-thread dismiss reaches the thumbnail before requesting visibility and never starts a second flight', async () => {
  geometry();
  const requestClose = rstest.fn(), left = rstest.fn();
  let ready: () => Promise<unknown>, dismiss: () => Promise<unknown>;
  function Fixture({ show }: { show: boolean }) {
    const bridge: PreviewGestureBridge = useMainThreadRef({ images: [], sizes: { 0: { width: 800, height: 400, imageKey: "cached.jpg" } }, rect: null, backdrop: null, opacity: 1 });
    ready = () => runOnMainThread(() => { 'main thread'; return typeof bridge.current.dismiss === 'function'; })();
    dismiss = () => runOnMainThread(() => {
      'main thread';
      return bridge.current.dismiss?.(() => { runOnBackground(requestClose)(); }) ?? false;
    })();
    return <ImagePreviewMotion show={show} index={0} src="cached.jpg" gestureBridge={bridge}
      options={{ getSource: () => null, duration: 0 }} onAfterLeave={left}><text>gallery</text></ImagePreviewMotion>;
  }
  const screen = render(<Fixture show />);
  await waitFor(() => expect(screen.container.querySelector('.ui-image-preview-motion-image image')).toBeTruthy());
  loaded(screen.container.querySelector('.ui-image-preview-motion-image image')!);
  await waitFor(async () => expect(await ready()).toBe(true));
  expect(await dismiss()).toBe(true);
  await waitFor(() => expect(requestClose).toHaveBeenCalledTimes(1));
  expect(left).not.toHaveBeenCalled();
  screen.rerender(<Fixture show={false} />);
  await waitFor(() => expect(left).toHaveBeenCalledTimes(1));
  expect(measureSharedNode).toHaveBeenCalledTimes(2);
});

test('paging uses the matching thumbnail prepared at open without measuring refs again', async () => {
  const nodes = [{} as NodesRef, {} as NodesRef];
  rstest.mocked(measureSharedNode).mockImplementation(async node => node === nodes[0] ? source
    : node === nodes[1] ? { ...source, left: 208 } : viewport);
  const left = rstest.fn(), getSource = rstest.fn((index: number) => nodes[index]);
  function Fixture({ show, index }: { show: boolean; index: number }) {
    const bridge: PreviewGestureBridge = useMainThreadRef({ images: [], sizes: { 1: { width: 800, height: 400, imageKey: "1.jpg" } }, rect: null, backdrop: null, opacity: 1 });
    return <ImagePreviewMotion show={show} index={index} src={`${index}.jpg`} imageCount={2}
      gestureBridge={bridge} options={{ getSource, duration: 0 }} onAfterLeave={left}><text>gallery</text></ImagePreviewMotion>;
  }
  const screen = render(<Fixture show index={0} />);
  await waitFor(() => expect(screen.container.querySelector('.ui-image-preview-motion-image image')).toBeTruthy());
  expect(getSource.mock.calls.map(call => call[0])).toEqual([0]);
  expect(measureSharedNode).toHaveBeenCalledTimes(2);
  loaded(screen.container.querySelector('.ui-image-preview-motion-image image')!);
  await waitFor(() => expect(screen.container.querySelector('.ui-image-preview-motion-gallery')!.getAttribute('user-interaction-enabled')).toBe('true'));
  screen.rerender(<Fixture show index={1} />);
  await waitFor(() => expect(screen.container.querySelector('.ui-image-preview-motion-image image')!.getAttribute('src')).toBe('1.jpg'));
  screen.rerender(<Fixture show={false} index={1} />);
  await waitFor(() => expect(left).toHaveBeenCalledTimes(1));
  expect((screen.container.querySelector('.ui-image-preview-motion-image') as HTMLElement).style.transform).toContain('translate(208px, 208px) scale(');
  expect(measureSharedNode).toHaveBeenCalledTimes(3);
  expect(getSource.mock.calls.map(call => call[0])).toEqual([0, 1]);
});

test('opening keeps the decoded flight image visible until the selected gallery image is ready', async () => {
  geometry();
  let galleryLoaded!: () => Promise<unknown>;
  function Fixture() {
    const bridge: PreviewGestureBridge = useMainThreadRef({ images: [], sizes: {}, rect: null, backdrop: null, opacity: 1 });
    galleryLoaded = () => runOnMainThread(() => {
      'main thread';
      bridge.current.sizes[0] = { width: 800, height: 400, imageKey: 'photo.jpg' };
      bridge.current.imageReady?.(0);
    })();
    return <ImagePreviewMotion show index={0} src="photo.jpg" gestureBridge={bridge}
      options={{ getSource: () => null, duration: 0 }} onAfterLeave={() => {}}><text>gallery</text></ImagePreviewMotion>;
  }
  const screen = render(<Fixture />);
  await waitFor(() => expect(screen.container.querySelector('.ui-image-preview-motion-image image')).toBeTruthy());
  loaded(screen.container.querySelector('.ui-image-preview-motion-image image')!);
  await waitFor(() => expect(screen.container.querySelector('.ui-image-preview-motion-gallery')!.getAttribute('user-interaction-enabled')).toBe('true'));
  const image = screen.container.querySelector('.ui-image-preview-motion-image') as HTMLElement;
  const gallery = screen.container.querySelector('.ui-image-preview-motion-gallery') as HTMLElement;
  expect(image.style.opacity).toBe('1');
  expect(gallery.style.opacity).toBe('0');
  await galleryLoaded();
  expect(gallery.style.opacity).toBe('1');
  expect(image.style.opacity).toBe('1');
  await waitFor(() => expect(image.style.opacity).toBe('0'));
});

test('returning a landscape photo to a square thumbnail keeps native bitmap bounds fixed', async () => {
  const thumbnail = {} as NodesRef;
  rstest.mocked(measureSharedNode).mockImplementation(async node => node === thumbnail ? source : viewport);
  const left = rstest.fn();
  function Fixture({ show }: { show: boolean }) {
    const bridge: PreviewGestureBridge = useMainThreadRef({ images: [], sizes: {
      0: { width: 800, height: 400, imageKey: 'landscape.jpg' },
    }, rect: null, backdrop: null, opacity: 1 });
    return <ImagePreviewMotion show={show} index={0} src="landscape.jpg" gestureBridge={bridge}
      options={{ getSource: () => thumbnail, duration: 0 }} onAfterLeave={left}><text>gallery</text></ImagePreviewMotion>;
  }
  const screen = render(<Fixture show />);
  await waitFor(() => expect(screen.container.querySelector('.ui-image-preview-motion-image image')).toBeTruthy());
  const bitmap = screen.container.querySelector('.ui-image-preview-motion-image image') as HTMLElement;
  loaded(bitmap);
  await waitFor(() => expect(screen.container.querySelector('.ui-image-preview-motion-gallery')!.getAttribute('user-interaction-enabled')).toBe('true'));
  const clip = screen.container.querySelector('.ui-image-preview-motion-image') as HTMLElement;
  expect([clip.style.width, clip.style.height, bitmap.style.width, bitmap.style.height]).toEqual(['390px', '195px', '390px', '195px']);
  screen.rerender(<Fixture show={false} />);
  await waitFor(() => expect(left).toHaveBeenCalledTimes(1));
  expect(screen.container.querySelector('.ui-image-preview-motion-image image')).toBe(bitmap);
  expect([clip.style.width, clip.style.height, bitmap.style.width, bitmap.style.height]).toEqual(['390px', '195px', '390px', '195px']);
  expect(clip.style.transform).toContain('translate(12px, 208px) scale(');
  // The bitmap counters the nonuniform clip scale, retaining its aspect ratio.
  expect(bitmap.style.transform).toBe('scale(2, 1)');
});

test('the close button keeps background visibility stable until the native return finishes', async () => {
  geometry();
  const changed = rstest.fn();
  const screen = render(<ImagePreview show images={['photo.jpg']} onShowChange={changed}
    sharedTransition={{ getSource: () => null, duration: { enter: 0, leave: 200 } }} />);
  fireEvent(screen.container.querySelector('.ui-swiper-measure')!, Object.assign(new Event('bindEvent:layoutchange'), {
    eventType: 'bindEvent', eventName: 'layoutchange', detail: { width: 390, height: 844 },
  }));
  await waitFor(() => expect(screen.container.querySelector('.ui-image-preview-item image')).toBeTruthy());
  await waitFor(() => expect(screen.container.querySelector('.ui-image-preview-motion-image image')).toBeTruthy());
  loaded(screen.container.querySelector('.ui-image-preview-item image')!);
  loaded(screen.container.querySelector('.ui-image-preview-motion-image image')!);
  await waitFor(() => expect(screen.container.querySelector('.ui-image-preview-motion-gallery')!.getAttribute('user-interaction-enabled')).toBe('true'));
  fireEvent.tap(screen.container.querySelector('.ui-image-preview-close')!, { eventType: 'catchEvent' });
  await waitFor(() => expect(screen.container.querySelector('.ui-image-preview-motion-gallery')!.getAttribute('user-interaction-enabled')).toBe('false'));
  expect(changed).not.toHaveBeenCalled();
  await waitFor(() => expect(changed).toHaveBeenCalledWith(false));
  expect((screen.container.querySelector('.ui-image-preview') as HTMLElement).style.display).toBe('none');
});
