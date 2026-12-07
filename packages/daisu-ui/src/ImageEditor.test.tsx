import { afterEach, expect, rstest, test } from '@rstest/core';
import { cleanup, fireEvent, render, waitFor } from '@lynx-js/react/testing-library';
import { ImageEditorRoot } from './primitives/ImageEditor.js';
import { ConfigProvider } from './ConfigProvider.js';
import type { ImageEditorAdapter, ImageEditorResult } from './imageEditorAdapter.js';
import { newImageEditorDraft } from './imageEditorModel.js';
import { ImgCropper } from './ImgCropper.js';
const source = { uri: 'file:///prepared.png', width: 400, height: 300 };
const adapter = (): ImageEditorAdapter => ({ prepare: rstest.fn(async () => source),
  export: rstest.fn(async request => ({ tempFilePath: 'file:///result.png', ...request.output })), release: rstest.fn(async () => {}) });
afterEach(() => { cleanup(); rstest.useRealTimers(); });
const defer = <T,>() => { let resolve!: (value: T) => void; const promise = new Promise<T>(r => { resolve = r; }); return { resolve, promise }; };
test('App inherits adapter, submits once, and reports a real file only after encoding', async () => {
  const host = adapter(), pending = defer<ImageEditorResult>(), confirm = rstest.fn(); host.export = rstest.fn(() => pending.promise);
  const screen = render(<ConfigProvider imageEditorAdapter={host}><ImageEditorRoot mode="app" src="file:///original.jpg" onConfirm={confirm} render={state =>
    <view><text>{state.source ? 'ready' : 'loading'}</text><view className="submit" bindtap={() => { 'background only';
      state.viewport.current = { read: async () => ({ draft: newImageEditorDraft(), viewport: { width: 400, height: 600 } }) };
      state.methods.confirm(); state.methods.confirm();
    }} /></view>} /></ConfigProvider>);
  await waitFor(() => expect(screen.container.textContent).toContain('ready'));
  fireEvent.tap(screen.container.querySelector('.submit')!);
  await waitFor(() => expect(host.export).toHaveBeenCalledTimes(1)); expect(confirm).not.toHaveBeenCalled();
  pending.resolve({ tempFilePath: 'file:///result.png', width: 400, height: 300, fileType: 'png' });
  await waitFor(() => expect(confirm).toHaveBeenCalledTimes(1));
});
test('closing drops a pending export callback and releases the late file', async () => {
  const host = adapter(), pending = defer<ImageEditorResult>(), confirm = rstest.fn(); host.export = () => pending.promise;
  const props = { mode: 'app' as const, src: 'file:///original.jpg', adapter: host, onConfirm: confirm };
  const visual = (state: import('./primitives/ImageEditor.js').ImageEditorRootState) => <view className={state.source ? 'ready' : 'waiting'} bindtap={() => {
    'background only'; state.viewport.current = { read: async () => ({ draft: newImageEditorDraft(), viewport: { width: 400, height: 600 } }) }; state.methods.confirm();
  }} />;
  const screen = render(<ImageEditorRoot {...props} show render={visual} />);
  await waitFor(() => expect(screen.container.querySelector('.ready')).not.toBeNull());
  fireEvent.tap(screen.container.querySelector('.ready')!);
  await Promise.resolve(); await Promise.resolve();
  screen.rerender(<ImageEditorRoot {...props} show={false} render={visual} />);
  pending.resolve({ tempFilePath: 'file:///late.png', width: 400, height: 300, fileType: 'png' });
  await waitFor(() => expect(host.release).toHaveBeenCalledWith('file:///late.png')); expect(confirm).not.toHaveBeenCalled();
});
test('source changes release a stale preparation without publishing its dimensions', async () => {
  const pending = defer<typeof source>(), host = adapter(); host.prepare = () => pending.promise;
  const loaded = rstest.fn();
  const screen = render(<ImageEditorRoot mode="app" adapter={host} src="a" onImgLoaded={loaded} render={() => <view />} />);
  await Promise.resolve();
  screen.rerender(<ImageEditorRoot mode="none" adapter={host} src="b" onImgLoaded={loaded} render={() => <view />} />);
  pending.resolve(source);
  await waitFor(() => expect(host.release).toHaveBeenCalledWith(source.uri)); expect(loaded).not.toHaveBeenCalled();
});
test('native avatar cropper shares the App processor and never creates a browser element', async () => {
  const host = adapter();
  const screen = render(<ImgCropper show mode="native" imgSrc="file:///avatar.jpg" adapter={host} />);
  await waitFor(() => expect(host.prepare).toHaveBeenCalledWith({ uri: 'file:///avatar.jpg' }));
  expect(screen.container.querySelector('daisu-img-cropper')).toBeNull();
  expect(screen.container.querySelector('daisu-image-editor-processor')).toBeNull();
  await waitFor(() => expect(screen.container.querySelector('.ui-image-editor-viewport')).not.toBeNull());
  expect(screen.container.querySelectorAll('.ui-image-editor-corner')).toHaveLength(0);
});
test('history branches after undo and retains the selected image editing state', async () => {
  const host = adapter();
  const screen = render(<ImageEditorRoot mode="app" src="original" adapter={host} render={state => <view>
    <text>{state.source ? 'ready' : 'waiting'}:{state.draft.rotation}:{state.canRedo ? 'redo' : 'none'}</text>
    <view className="edit" bindtap={() => { 'background only'; state.commit({ ...state.draft, rotation: 90 }); }} />
    <view className="undo" bindtap={state.methods.undo} />
    <view className="branch" bindtap={() => { 'background only'; state.commit({ ...state.draft, flipX: true }); }} />
  </view>} />);
  await waitFor(() => expect(screen.container.textContent).toContain('ready'));
  fireEvent.tap(screen.container.querySelector('.edit')!); expect(screen.container.textContent).toContain(':90:none');
  fireEvent.tap(screen.container.querySelector('.undo')!); expect(screen.container.textContent).toContain(':0:redo');
  fireEvent.tap(screen.container.querySelector('.branch')!); expect(screen.container.textContent).toContain(':0:none');
});
