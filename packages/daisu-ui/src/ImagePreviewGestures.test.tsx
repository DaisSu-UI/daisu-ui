import { afterEach, expect, test } from '@rstest/core';
import { cleanup, render, waitFor } from '@lynx-js/react/testing-library';
import { runOnMainThread, useMainThreadRef } from '@lynx-js/react';
import { ImagePreviewGestures } from './ImagePreviewGestures.js';
import type { PreviewGestureBridge } from './ImagePreviewGestures.js';

afterEach(cleanup);

test.each([false, true])('shared entrance keeps backdrop ownership while gestures enabled=%s initialize geometry', async (enabled) => {
  let initialized!: () => Promise<boolean>;
  function Fixture() {
    const bridge: PreviewGestureBridge = useMainThreadRef({ images: [], sizes: {}, rect: null, backdrop: null, opacity: 1 });
    initialized = () => runOnMainThread(() => { 'main thread'; return !!bridge.current.imageTransforms?.[0]; })();
    return <>
      <view className="test-entrance-backdrop" style={{ opacity: 0 }} main-thread:ref={node => { 'main thread'; bridge.current.backdrop = node; }} />
      <ImagePreviewGestures bridge={bridge} index={0} session="opening" imageKey="photo.jpg" previewVisible enabled={enabled}
        zoomable maxScale={3} doubleTapScale={2} swipeToClose plainDismiss={false} dismissDuration={280}
        onClick={() => {}} onLongPress={() => {}} onClose={() => {}} onClaim={() => {}} onPressStart={() => {}}><text>image</text></ImagePreviewGestures>
    </>;
  }
  const screen = render(<Fixture />);
  await waitFor(async () => expect(await initialized()).toBe(true));
  expect((screen.container.querySelector('.test-entrance-backdrop') as HTMLElement).style.opacity).toBe('0');
});
