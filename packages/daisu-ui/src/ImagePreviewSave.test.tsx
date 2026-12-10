import { afterEach, expect, rstest, test } from '@rstest/core';
import { cleanup, fireEvent, render, waitFor } from '@lynx-js/react/testing-library';
import { createRef } from '@lynx-js/react';
import type { SwiperProps } from './Swiper.js';
const { observed } = rstest.hoisted(() => ({ observed: { swiper: null as SwiperProps | null } }));
rstest.mock('./Swiper.js', () => ({ Swiper: (props: SwiperProps) => { observed.swiper = props; return <view>{props.list.map((item, index) => <view key={index}>{props.renderItem?.({ item, index })}</view>)}</view>; } }));
import { ImagePreview } from './ImagePreview.js';
import type { ImagePreviewProps, ImagePreviewRef } from './ImagePreview.js';
import { ImagePreviewRoot } from './primitives/ImagePreview.js';
import type { ImagePreviewRootState } from './primitives/ImagePreview.js';
import { ConfigProvider } from './ConfigProvider.js';
import { RootPortalHost } from './RootPortal.js';
import { useImagePreview } from './useImagePreview.js';
import type { ImageSaveAdapter, ImageSaveResult, ImageSaveStatus } from './imageSave.js';

afterEach(cleanup);
const images = ['first.jpg', 'second.jpg'];
const adapter = (status: ImageSaveStatus = 'saved'): ImageSaveAdapter => ({ save: rstest.fn(() => ({ status })) });
const delayed = () => {
  let resolve!: (result: ImageSaveResult) => void;
  const promise = new Promise<ImageSaveResult>(done => { resolve = done; });
  return { adapter: { save: rstest.fn(() => promise) }, resolve };
};
function setup(props: ImagePreviewProps = {}) {
  let state!: ImagePreviewRootState;
  const ref = createRef<ImagePreviewRef>();
  const screen = render(<ImagePreviewRoot ref={ref} show images={images} {...props} render={value => { state = value; return <view />; }} />);
  return { ...screen, ref, state: () => state, update: (next: ImagePreviewProps) => screen.rerender(<ImagePreviewRoot ref={ref} show images={images} {...next} render={value => { state = value; return <view />; }} />) };
}

test('legacy long press remains available without an adapter and opt-out blocks only the default menu', () => {
  const press = rstest.fn(), host = adapter();
  const screen = setup({ onLongPress: press });
  screen.state().openSaveMenu(0);
  expect(press).toHaveBeenCalledWith(0);
  expect(screen.state().saveMenuVisible).toBe(false);
  screen.update({ saveAdapter: host, saveable: false, onLongPress: press });
  screen.state().openSaveMenu(1);
  expect(press).toHaveBeenCalledWith(1);
  expect(host.save).not.toHaveBeenCalled();
  expect(screen.state().saveEnabled).toBe(false);
});

test('long press opens a menu without writing, saving locks the original URL and prevents duplicate writes', async () => {
  const host = delayed(), result = rstest.fn(), menu = rstest.fn();
  const screen = setup({ saveAdapter: host.adapter, onSaveResult: result, onSaveMenuChange: menu });
  screen.state().openSaveMenu(1);
  await waitFor(() => expect(screen.state().saveMenuVisible).toBe(true));
  expect(host.adapter.save).not.toHaveBeenCalled();
  screen.ref.current!.setActive(0);
  const saving = screen.state().saveImage();
  await screen.state().saveImage();
  expect(host.adapter.save).toHaveBeenCalledTimes(1);
  expect(host.adapter.save).toHaveBeenCalledWith({ url: 'second.jpg', index: 1 });
  await waitFor(() => expect(screen.state().saving).toBe(true));
  host.resolve({ status: 'saved' });
  await saving;
  await waitFor(() => expect(screen.state().saveResult).toEqual({ status: 'saved' }));
  expect(menu.mock.calls).toEqual([[true], [false]]);
  expect(result).toHaveBeenCalledWith({ url: 'second.jpg', index: 1, result: { status: 'saved' } });
});

test('closing the menu consumes one back action and leaves the preview open', async () => {
  const close = rstest.fn(), host = adapter();
  const screen = setup({ saveAdapter: host, onShowChange: close });
  expect(screen.ref.current!.closeSaveMenu()).toBe(false);
  screen.state().openSaveMenu(0);
  expect(screen.ref.current!.closeSaveMenu()).toBe(true);
  expect(screen.ref.current!.closeSaveMenu()).toBe(false);
  await screen.state().saveImage();
  expect(host.save).not.toHaveBeenCalled();
  expect(close).not.toHaveBeenCalled();
  screen.ref.current!.close();
  expect(close).toHaveBeenCalledWith(false);
});

for (const status of ['saved', 'download-started', 'permission-denied', 'download-failed', 'save-failed', 'unsupported', 'invalid-source', 'busy'] as const) {
  test(`preserves the explicit host result ${status}`, async () => {
    const screen = setup({ saveAdapter: adapter(status) });
    screen.state().openSaveMenu(0);
    await screen.state().saveImage();
    await waitFor(() => expect(screen.state().saveResult?.status).toBe(status));
  });
}

test('rejects throw, rejection and invalid legacy results without claiming success', async () => {
  for (const save of [() => { throw Error('sync'); }, () => Promise.reject(Error('async')), () => true, () => undefined, () => ({ status: 'ok' })]) {
    const screen = setup({ saveAdapter: { save } as ImageSaveAdapter });
    screen.state().openSaveMenu(0);
    await screen.state().saveImage();
    await waitFor(() => expect(screen.state().saveResult).toEqual({ status: 'save-failed' }));
    screen.unmount();
  }
});

test('closing and reopening invalidates late results while an unfinished write keeps its duplicate lock', async () => {
  const host = delayed(), result = rstest.fn();
  const screen = setup({ saveAdapter: host.adapter, onSaveResult: result });
  screen.state().openSaveMenu(0);
  const saving = screen.state().saveImage();
  screen.ref.current!.close();
  screen.ref.current!.open({ images, saveAdapter: host.adapter, onSaveResult: result });
  await waitFor(() => expect(screen.state().revision).toBe(1));
  screen.state().openSaveMenu(1);
  await screen.state().saveImage();
  expect(host.adapter.save).toHaveBeenCalledTimes(1);
  host.resolve({ status: 'saved' });
  await saving;
  expect(result).not.toHaveBeenCalled();
  expect(screen.state().saveResult).toBeNull();
  await waitFor(() => expect(screen.state().saving).toBe(false));
});

test('external visibility, image replacement, adapter replacement and opt-out invalidate late results', async () => {
  for (const change of [ { show: false }, { images: ['new.jpg'] }, { saveAdapter: adapter() }, { saveable: false }, { requestKey: 2 } ]) {
    const host = delayed(), result = rstest.fn();
    const props = { saveAdapter: host.adapter, onSaveResult: result };
    const screen = setup(props);
    screen.state().openSaveMenu(0);
    const saving = screen.state().saveImage();
    screen.update({ ...props, ...change });
    host.resolve({ status: 'saved' });
    await saving;
    expect(result).not.toHaveBeenCalled();
    expect(screen.state().saveResult).toBeNull();
    screen.unmount();
  }
});

test('unmount suppresses late callbacks', async () => {
  const host = delayed(), result = rstest.fn();
  const screen = setup({ saveAdapter: host.adapter, onSaveResult: result });
  screen.state().openSaveMenu(0);
  const saving = screen.state().saveImage();
  screen.unmount();
  host.resolve({ status: 'saved' });
  await saving;
  expect(result).not.toHaveBeenCalled();
});

test('a long-press callback that closes the preview does not reopen its save menu', async () => {
  const screen = setup({ saveAdapter: adapter(), onLongPress: () => screen.ref.current!.close() });
  screen.state().openSaveMenu(0);
  await waitFor(() => expect(screen.state().saveMenuVisible).toBe(false));
});

test('Provider inheritance, local override and null opt-out share the same contract', async () => {
  const inherited = adapter(), local = adapter('unsupported');
  let state!: ImagePreviewRootState;
  const content = (saveAdapter?: ImageSaveAdapter | null, imageSaveAdapter?: ImageSaveAdapter | null) => <ConfigProvider imageSaveAdapter={inherited}><ConfigProvider theme="dark" imageSaveAdapter={imageSaveAdapter}><ImagePreviewRoot show images={images} saveAdapter={saveAdapter} render={value => { state = value; return <view />; }} /></ConfigProvider></ConfigProvider>;
  const screen = render(content());
  state.openSaveMenu(0); await state.saveImage();
  expect(inherited.save).toHaveBeenCalledTimes(1);
  screen.rerender(content(local));
  state.openSaveMenu(1); await state.saveImage();
  expect(local.save).toHaveBeenCalledWith({ url: 'second.jpg', index: 1 });
  screen.rerender(content(null));
  expect(state.saveEnabled).toBe(false);
  screen.rerender(content(undefined, null));
  expect(state.saveEnabled).toBe(false);
});

for (const [locale, label, message] of [
  ['zh-CN', '保存到相册', '下载已开始，可在浏览器的下载列表中查看'],
  ['en-US', 'Save to photo album', 'Download started. Check your browser’s downloads.'],
  ['zh-TW', '儲存到相簿', '下載已開始，可在瀏覽器的下載清單中查看'],
] as const) {
  test(`styled preview inherits its adapter through RootPortal and translates ${locale}`, async () => {
    const host = adapter('download-started');
    const screen = render(<ConfigProvider locale={locale} imageSaveAdapter={host}><RootPortalHost><ImagePreview show images={images} rootPortal duration={0} /></RootPortalHost></ConfigProvider>);
    await waitFor(() => expect(screen.container.querySelector('.ui-image-preview-item')).toBeTruthy());
    fireEvent(screen.container.querySelector('.ui-image-preview-item')!, Object.assign(new Event('bindEvent:longpress'), { eventType: 'bindEvent', eventName: 'longpress', detail: {} }));
    await waitFor(() => expect(screen.getByText(label)).toBeTruthy());
    expect(host.save).not.toHaveBeenCalled();
    fireEvent.tap(screen.container.querySelector('.ui-action-sheet-action')!);
    await waitFor(() => expect(screen.getByText(message)).toBeTruthy());
    expect(host.save).toHaveBeenCalledTimes(1);
  });
}

test('hook and imperative options pass the same adapter without importing a host module', async () => {
  const host = adapter(), ref = createRef<ImagePreviewRef>();
  let state!: ImagePreviewRootState;
  function Example() {
    const preview = useImagePreview({ saveAdapter: host });
    return <><text bindtap={() => preview.previewImage(images)}>open</text><ImagePreviewRoot {...preview.props} ref={ref} render={value => { state = value; return <view />; }} /></>;
  }
  const screen = render(<Example />);
  fireEvent.tap(screen.getByText('open'));
  await waitFor(() => expect(state.visible).toBe(true));
  state.openSaveMenu(1); await state.saveImage();
  expect(host.save).toHaveBeenCalledTimes(1);
  ref.current!.open({ images, saveAdapter: null });
  await waitFor(() => expect(state.saveEnabled).toBe(false));
});

test('the tap following a long press cannot dismiss the preview before the menu renders', async () => {
  const close = rstest.fn();
  const screen = render(<ImagePreview show images={images} saveAdapter={adapter()} onShowChange={close} duration={0} />);
  const item = screen.container.querySelector('.ui-image-preview-item')!;
  fireEvent(item, Object.assign(new Event('bindEvent:longpress'), { eventType: 'bindEvent', eventName: 'longpress', detail: {} }));
  observed.swiper!.onClick!(0, images[0]!);
  expect(close).not.toHaveBeenCalled();
  await waitFor(() => expect(screen.getByText('保存到相册')).toBeTruthy());
});
