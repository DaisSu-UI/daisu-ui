import { afterEach, expect, rstest, test } from '@rstest/core';
import { cleanup, fireEvent, render, waitFor } from '@lynx-js/react/testing-library';
import { ImagePreview } from './ImagePreview.js';
import { ImagePreviewMotion } from './ImagePreviewMotion.js';
import { measureSharedNode } from './motion/sharedMeasure.js';

rstest.mock('./motion/sharedMeasure.js', () => ({ measureSharedNode: rstest.fn() }));
afterEach(() => { cleanup(); rstest.mocked(measureSharedNode).mockReset(); rstest.useRealTimers(); });
const viewport = { left: 0, top: 0, width: 390, height: 844 };
const source = { left: 12, top: 208, width: 88, height: 88 };
function geometry() {
  let count = 0;
  rstest.mocked(measureSharedNode).mockImplementation(async () => ++count % 2 ? source : viewport);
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
  await waitFor(() => expect(getSource).toHaveBeenLastCalledWith(2));
  await waitFor(() => expect(screen.container.querySelector('.ui-image-preview-motion-image image')!.getAttribute('src')).toBe('third.jpg'));
});

test('image return measures the current gallery thumbnail and ignores a stale image load', async () => {
  geometry();
  const getSource = rstest.fn(() => null), left = rstest.fn();
  const tree = (show: boolean, index: number) => <ImagePreviewMotion show={show} index={index}
    src={`${index}.jpg`} options={{ getSource, duration: 0 }} onAfterLeave={left}><text>gallery</text></ImagePreviewMotion>;
  const screen = render(tree(true, 0));
  await waitFor(() => expect(screen.container.querySelector('.ui-image-preview-motion-image image')).toBeTruthy());
  const oldImage = screen.container.querySelector('.ui-image-preview-motion-image image')!;
  loaded(oldImage);
  await waitFor(() => expect(screen.container.querySelector('.ui-image-preview-motion-gallery')!.getAttribute('user-interaction-enabled')).toBe('true'));
  screen.rerender(tree(true, 1));
  expect(getSource).toHaveBeenCalledTimes(1);
  screen.rerender(tree(false, 1));
  await waitFor(() => expect(screen.container.querySelector('.ui-image-preview-motion-image image')!.getAttribute('src')).toBe('1.jpg'));
  expect(getSource).toHaveBeenLastCalledWith(1);
  loaded(oldImage);
  expect(left).not.toHaveBeenCalled();
  loaded(screen.container.querySelector('.ui-image-preview-motion-image image')!);
  await waitFor(() => expect(left).toHaveBeenCalledTimes(1));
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
  await waitFor(() => expect(screen.container.querySelector('.ui-image-preview-motion-gallery')).toBeNull());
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
  await rstest.advanceTimersByTimeAsync(1250);
  expect(screen.container.querySelector('.ui-image-preview-motion-gallery')).toBeNull();
});
