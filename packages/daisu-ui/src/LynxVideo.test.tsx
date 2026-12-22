import { afterEach, expect, rstest, test } from '@rstest/core';
import { cleanup, fireEvent, render, waitFor } from '@lynx-js/react/testing-library';
import type { ElementMode, NativeElementName } from './nativeElementBackend.js';
import { Video } from './Video.js';

rstest.mock('./useElementBackend.js', () => ({
  useElementBackend: (element: NativeElementName, requested?: ElementMode) => {
    if (requested && requested !== 'auto') return requested;
    return element === 'video' ? 'native' : 'none';
  },
}));

afterEach(cleanup);

test('官方视频能力启用时渲染 video，并保留 Video 的事件接口', async () => {
  const onEvent = rstest.fn();
  const onError = rstest.fn();
  const src = 'https://example.com/demo.mp4';
  const screen = render(<Video src={src} poster="https://example.com/cover.jpg" onEvent={onEvent} onError={onError} />);
  const video = screen.container.querySelector('video')!;
  expect(video.getAttribute('src')).toBe(src);
  expect(screen.container.querySelector('daisu-video')).toBeNull();
  expect(screen.container.querySelector('image')).toBeTruthy();
  expect(screen.container.querySelector('.ui-lynx-video-controls')).toBeTruthy();

  function emit(name: string, detail: object) {
    const node = lynx.createSelectorQuery().select('video') as unknown as Element;
    fireEvent(node, Object.assign(new Event(`bindEvent:${name}`), { eventType: 'bindEvent', eventName: name, detail }));
  }
  emit('firstframe', { duration: 12 });
  emit('timeupdate', { current: 4, duration: 12 });
  emit('error', { errorMsg: 'Playback failed' });

  await waitFor(() => expect(screen.container.querySelector('image')).toBeNull());
  expect(onEvent).toHaveBeenCalledWith(expect.objectContaining({ type: 'ready', duration: 12 }));
  expect(onEvent).toHaveBeenCalledWith(expect.objectContaining({ type: 'timeupdate', currentTime: 4, duration: 12 }));
  expect(onError).toHaveBeenCalledWith(expect.objectContaining({ type: 'error', message: 'Playback failed' }));
});
