import { afterEach, expect, rstest, test } from '@rstest/core';
import { act, cleanup, render, waitFor } from '@lynx-js/react/testing-library';
import type { ReactNode } from '@lynx-js/react';
const { leaves } = rstest.hoisted(() => ({ leaves: [] as Array<() => void> }));
rstest.mock('./ImagePreviewMotion.js', () => ({
  ImagePreviewMotion: ({ show, onAfterLeave, children }: { show: boolean; onAfterLeave: () => void; children: ReactNode }) => {
    if (!show) leaves.push(onAfterLeave);
    return <view>{children}</view>;
  },
}));
import { ImagePreview } from './ImagePreview.js';
afterEach(() => { cleanup(); leaves.length = 0; });

test('the shared overlay is visible on its first native frame, before background lifecycle effects', () => {
  const screen = render(<ImagePreview show images={['photo.jpg']} sharedTransition={{ getSource: () => null }} />, {
    enableMainThread: true, enableBackgroundThread: false,
  });
  expect((screen.container.querySelector('.ui-image-preview') as HTMLElement).style.opacity).toBe('1');
});

test('a delayed shared leave completion cannot unmount the next single-click open', async () => {
  const images = ['photo.jpg'];
  const tree = (show: boolean) => <ImagePreview show={show} images={images} sharedTransition={{ getSource: () => null }} />;
  const screen = render(tree(true));
  await waitFor(() => expect(screen.container.querySelector('.ui-image-preview-gestures')).toBeTruthy());
  screen.rerender(tree(false));
  await waitFor(() => expect(leaves.length).toBeGreaterThan(0));
  const previousLeave = leaves[leaves.length - 1]!;
  screen.rerender(tree(true));
  await act(async () => { previousLeave(); });
  expect(screen.container.querySelector('.ui-image-preview-gestures')).toBeTruthy();
});

test('a closing shared preview releases hit testing before delayed leave callbacks', async () => {
  const images = ['photo.jpg'];
  const tree = (show: boolean) => <ImagePreview show={show} images={images} sharedTransition={{ getSource: () => null }} />;
  const screen = render(tree(true));
  await waitFor(() => expect(screen.container.querySelector('.ui-image-preview-gestures')).toBeTruthy());
  screen.rerender(tree(false));
  await waitFor(() => expect(leaves.length).toBeGreaterThan(0));
  // The animation content remains mounted, but the next thumbnail tap must
  // reach the page without waiting for the background leave callback.
  expect(screen.container.querySelector('.ui-image-preview-gestures')).toBeTruthy();
  expect(screen.container.querySelector('.ui-image-preview')!.getAttribute('user-interaction-enabled')).toBe('false');
  await act(async () => { leaves[leaves.length - 1]!(); });
  expect((screen.container.querySelector('.ui-image-preview') as HTMLElement).style.display).toBe('none');
});
