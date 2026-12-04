import { afterEach, expect, rstest, test } from '@rstest/core';
import { cleanup, render, waitFor } from '@lynx-js/react/testing-library';
import { createRef } from '@lynx-js/react';
import { VideoPreview } from './VideoPreview.js';
import type { VideoPreviewRef } from './VideoPreview.js';
afterEach(cleanup);

test('VideoPreview 复用 Video，受控关闭后立即移除播放器且回调不重复', async () => {
  const change = rstest.fn(), closed = rstest.fn();
  const ref = createRef<VideoPreviewRef>();
  const screen = render(<VideoPreview ref={ref} show mode="browser" url="https://example.com/a.mp4" onShowChange={change} onClose={closed} duration={0} />);
  await waitFor(() => expect(screen.container.querySelector('daisu-video')).toBeTruthy());
  expect(screen.container.querySelector('daisu-rich-media')).toBeNull();
  expect(screen.container.querySelector('.ui-video-preview-close blur-view')).toBeTruthy();
  const config = JSON.parse(screen.container.querySelector('daisu-video')!.getAttribute('video-config')!);
  expect(config.src).toBe('https://example.com/a.mp4');
  expect(config.paused).toBe(true);
  expect(config.escapeClosable).toBe(true);
  ref.current!.close(); ref.current!.close();
  await waitFor(() => expect(screen.container.querySelector('daisu-video')).toBeNull());
  expect(change).toHaveBeenCalledTimes(1);
  expect(closed).toHaveBeenCalledTimes(1);
});

test('保留旧 browser 别名与相对视频、封面；新请求可以重开已关闭的实例', async () => {
  const ref = createRef<VideoPreviewRef>();
  const screen = render(<VideoPreview ref={ref} mediaMode="browser" duration={0} />);
  expect(ref.current!.open({ url: '/demo.mp4', poster: '/cover.jpg', title: '预览' })).toBe(true);
  await waitFor(() => expect(screen.container.querySelector('daisu-video')).toBeTruthy());
  let config = JSON.parse(screen.container.querySelector('daisu-video')!.getAttribute('video-config')!);
  expect(config.poster).toBe('/cover.jpg');
  expect(config.title).toBe('预览');
  ref.current!.close();
  await waitFor(() => expect(screen.container.querySelector('daisu-video')).toBeNull());
  expect(ref.current!.open({ url: '/other.mp4' })).toBe(true);
  await waitFor(() => {
    config = JSON.parse(screen.container.querySelector('daisu-video')!.getAttribute('video-config')!);
    expect(config.src).toBe('/other.mp4');
    expect(config.poster).toBe('');
  });
});

test('显式关闭后端时拒绝打开，不创建播放器', () => {
  const ref = createRef<VideoPreviewRef>(), error = rstest.fn();
  const screen = render(<VideoPreview ref={ref} mode="none" onError={error} />);
  expect(ref.current!.open({ url: 'https://example.com/a.mp4' })).toBe(false);
  expect(error).toHaveBeenCalledTimes(1);
  expect(screen.container.querySelector('daisu-video')).toBeNull();
});
