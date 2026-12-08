import { afterEach, beforeEach, expect, rstest, test } from '@rstest/core';
import { act, cleanup, fireEvent, render as renderActual } from '@lynx-js/react/testing-library';
import { createRef } from '@lynx-js/react';
import type { ReactElement } from '@lynx-js/react';
import { PagedList } from './PagedList.js';
import { PagedListItem } from './PagedListItem.js';
import { PagedListRoot } from './primitives/PagedList.js';
import type { PagedListRootState } from './primitives/PagedList.js';
import type { PagedListProps, PagedListRef } from './PagedList.js';
const invokes: string[] = [];
// Native list cells are lazy in the official test environment. Request the
// visible cells through its list API, as a real native viewport would do.
const visibleCells = new WeakMap<object, number[]>();
function materialize(container: ReturnType<typeof renderActual>['container']) {
  const list = container.querySelector('list') as Parameters<typeof elementTree.enterListItemAtIndex>[0] | null;
  if (!list) return;
  const updates = JSON.parse(list.getAttribute('update-list-info') || '[]') as { insertAction?: unknown[]; removeAction?: unknown[] }[];
  const count = updates.reduce((size, update) => size + (update.insertAction?.length ?? 0) - (update.removeAction?.length ?? 0), 0);
  act(() => {
    for (const sign of visibleCells.get(list) ?? []) elementTree.leaveListItem(list, sign);
    const signs: number[] = [];
    for (let index = 0; index < count; index++) signs.push(elementTree.enterListItemAtIndex(list, index) as number);
    visibleCells.set(list, signs);
  });
}
function render(ui: ReactElement) {
  const screen = renderActual(ui), rerender = screen.rerender;
  materialize(screen.container);
  return { ...screen, rerender(next: ReactElement) { rerender(next); materialize(screen.container); } };
}
beforeEach(() => {
  invokes.length = 0;
  // The native engine delivers an event to both MTS and BTS handlers. The
  // JSDOM adapter keeps only the last handler, so retain the other thread's
  // listener when exercising elements that bind both (offset/scroll events).
  const nativeGlobals = lynxTestingEnv.mainThread.globalThis;
  const addEvent = nativeGlobals.__AddEvent;
  const listeners = new WeakMap<object, Map<string, Map<string, EventListener>>>();
  rstest.spyOn(nativeGlobals, '__AddEvent').mockImplementation((...args: Parameters<typeof addEvent>) => {
    const [element, type, name, handler] = args;
    const node = element as unknown as Element & { eventMap: Record<string, EventListener> };
    const key = `${type}:${name}`, thread = typeof handler === 'string' ? 'background' : 'main';
    let events = listeners.get(node);
    if (!events) { events = new Map(); listeners.set(node, events); }
    let handlers = events.get(key);
    if (!handlers) { handlers = new Map(); events.set(key, handlers); }
    const previous = handlers.get(thread);
    if (previous) node.removeEventListener(key, previous);
    addEvent(...args);
    if (handler !== undefined) handlers.set(thread, node.eventMap[key]!);
    else handlers.delete(thread);
    for (const listener of handlers.values()) node.addEventListener(key, listener);
  });
  const bootstrap = render(<view id="native-bootstrap" />);
  const query = lynx.createSelectorQuery().select('#native-bootstrap');
  rstest.spyOn(Object.getPrototypeOf(query), 'invoke').mockImplementation((options: { method: string }) => ({ exec: () => { invokes.push(options.method); } }));
  bootstrap.unmount();
});
afterEach(() => { cleanup(); rstest.restoreAllMocks(); });
const base = () => ({ backend: 'native' as const, refreshMode: 'native' as const, listId: 'own-list', refreshing: false, onRefresh: rstest.fn(), onLoadMore: rstest.fn() });
function event(selector: string, name: string, detail = {}) {
  act(() => { fireEvent(lynx.createSelectorQuery().select(selector) as unknown as Element,
    Object.assign(new Event(`bindEvent:${name}`), { eventType: 'bindEvent', eventName: name, detail })); });
}
function setup(props: PagedListProps) { return render(<PagedList {...props}><list-item key="a" item-key="a"><text>保留原记录</text></list-item></PagedList>); }

test('successful empty responses use the default empty state; requests show children without an empty flash or footer', () => {
  const props = { ...base(), empty: true, loadMoreEnabled: false };
  const screen = render(<PagedList {...props} loading><list-item item-key="loading"><text>加载骨架</text></list-item></PagedList>);
  expect(screen.queryByText('暂无数据')).toBeNull();
  expect(screen.getByText('加载骨架')).toBeTruthy();
  screen.rerender(<PagedList {...props} />);
  expect(screen.getByText('暂无数据')).toBeTruthy();
  expect(screen.queryByText('暂时无法加载')).toBeNull();
  expect(screen.container.querySelector('.ui-paged-list-idle')).toBeNull();
  event('#own-list-body', 'layoutchange', { height: 480 });
  expect((screen.container.querySelector('.ui-paged-list-state') as HTMLElement).style.minHeight).toBe('480px');
});

test('default page errors retry the first request even when pagination is disabled', () => {
  const props = { ...base(), empty: true, error: '请求失败', loadMoreEnabled: false };
  const screen = render(<PagedList {...props} />);
  expect(screen.getByText('请求失败')).toBeTruthy();
  expect(screen.queryByText('暂无数据')).toBeNull();
  fireEvent.tap(screen.getByText('重新加载'));
  expect(props.onRefresh).toHaveBeenCalledTimes(1);
  expect(props.onLoadMore).not.toHaveBeenCalled();
});

test('empty and error slots replace defaults, receive retry and remain full span', () => {
  const props = { ...base(), empty: true, loadMoreEnabled: false, onRetry: rstest.fn() };
  const screen = render(<PagedList {...props} emptyContent={<text>自定义空态</text>} />);
  expect(screen.getByText('自定义空态')).toBeTruthy();
  expect(screen.queryByText('暂无数据')).toBeNull();
  screen.rerender(<PagedList {...props} error errorContent={retry => <view bindtap={retry}><text>自定义重试</text></view>} />);
  fireEvent.tap(screen.getByText('自定义重试').parentElement!);
  expect(props.onRetry).toHaveBeenCalledTimes(1);
  expect(screen.container.querySelector('list-item[item-key="own-list-state"]')!.hasAttribute('full-span')).toBe(true);
  screen.rerender(<PagedList {...props} emptyContent={null} />);
  expect(screen.queryByText('暂无数据')).toBeNull();
});

test('initial controlled request stays silent; real pull enables feedback and keeps rebound animation after completion', () => {
  const props = base(), phases: string[] = [];
  const screen = setup({ ...props, refreshing: true, onRefreshStateChange: phase => phases.push(phase) });
  expect(phases).toEqual([]);
  expect(invokes).toEqual([]);
  expect(screen.container.querySelector('refresh')!.getAttribute('class')).not.toContain('refresh-interacted');
  screen.rerender(<PagedList {...props}><list-item item-key="a"><text>保留原记录</text></list-item></PagedList>);
  expect(invokes).toEqual([]);
  event('#own-list-refresh', 'headeroffset', { offsetPercent: .4, isDragging: true });
  expect(screen.container.querySelector('refresh')!.getAttribute('class')).toContain('refresh-interacted');
  event('#own-list-refresh', 'startrefresh');
  expect(props.onRefresh).toHaveBeenCalledTimes(1);
  screen.rerender(<PagedList {...props} refreshing><list-item item-key="a"><text>保留原记录</text></list-item></PagedList>);
  screen.rerender(<PagedList {...props}><list-item item-key="a"><text>保留原记录</text></list-item></PagedList>);
  expect(invokes).toContain('finishRefresh');
  expect(screen.container.querySelector('refresh')!.getAttribute('class')).toContain('refresh-interacted');
});

test('native backend renders native list and refresh, with own controller and stable items', () => {
  const list = createRef<PagedListRef>();
  const screen = setup({ ...base(), listRef: list });
  expect(screen.container.querySelector('refresh')).toBeTruthy();
  const native = screen.container.querySelector('list')!;
  expect(native.getAttribute('list-type')).toBe('single');
  expect(native.getAttribute('update-animation')).toBe('none');
  act(() => { list.current?.startRefresh(); list.current?.scrollTo(false, 'top', 0, 0); });
  expect(invokes).toContain('autoStartRefresh'); expect(invokes).toContain('scrollToPosition');
});

test('layout, preload, sticky and distance thresholds reach the native list; footer spans all columns', () => {
  const screen = setup({ ...base(), listType: 'waterfall', spanCount: 2, preloadBufferCount: 4, mainAxisGap: 8,
    crossAxisGap: 12, stickyOffset: 56, lowerThreshold: 120 });
  const list = screen.container.querySelector('list')!;
  for (const [key, value] of Object.entries({ 'list-type': 'waterfall', 'span-count': '2', 'preload-buffer-count': '4',
    'list-main-axis-gap': '8', 'list-cross-axis-gap': '12', 'sticky-offset': '56', 'lower-threshold': '120' })) {
    expect(String(list.getAttribute(key))).toBe(value);
  }
  expect(list.hasAttribute('lower-threshold-item-count')).toBe(false);
  expect(screen.container.querySelector('list-item[item-key="own-list-footer"]')!.hasAttribute('full-span')).toBe(true);
});

test('item exposure and native scroll-stop callbacks preserve business identity and keep list handlers active', () => {
  const appear = rstest.fn(), disappear = rstest.fn(), local = rstest.fn(), stopped = rstest.fn(), changed = rstest.fn();
  render(<PagedList {...base()} onItemAppear={appear} onItemDisappear={disappear} onScrollEnd={stopped} onScrollStateChange={changed}>
    <PagedListItem itemKey="medical-123" index={4} className="tracked" onAppear={local} sticky="top"><text>条目</text></PagedListItem>
  </PagedList>);
  event('.tracked > view', 'uiappear'); event('.tracked > view', 'uidisappear');
  expect(appear).toHaveBeenCalledWith({ itemKey: 'medical-123', index: 4 });
  expect(local).toHaveBeenCalledTimes(1); expect(disappear).toHaveBeenCalledTimes(1);
  event('#own-list', 'scrollstatechange', { state: 2 }); expect(stopped).not.toHaveBeenCalled();
  event('#own-list', 'scrollstatechange', { state: 1 }); expect(stopped).toHaveBeenCalledTimes(1); expect(changed).toHaveBeenCalledTimes(2);
});

test('pull/release states come from offsets, refresh is deduplicated and finishes without an external ref', () => {
  const props = base(), phases: string[] = [];
  const screen = setup({ ...props, onRefreshStateChange: phase => phases.push(phase) });
  event('#own-list-refresh', 'headeroffset', { offsetPercent: .4, isDragging: true });
  expect(screen.getByText('下拉刷新')).toBeTruthy();
  event('#own-list-refresh', 'headeroffset', { offsetPercent: 1.1, isDragging: true });
  expect(screen.getByText('松开刷新')).toBeTruthy();
  event('#own-list-refresh', 'startrefresh'); event('#own-list-refresh', 'startrefresh');
  expect(props.onRefresh).toHaveBeenCalledTimes(1);
  screen.rerender(<PagedList {...props} refreshing><list-item item-key="a"><text>保留原记录</text></list-item></PagedList>);
  expect(screen.getByText('正在刷新')).toBeTruthy();
  screen.rerender(<PagedList {...props}><list-item item-key="a"><text>保留原记录</text></list-item></PagedList>);
  expect(invokes).toContain('finishRefresh');
  expect(phases).toContain('ready'); expect(phases).toContain('refreshing');
});

test('immediate rejected refresh shows its reason before rebounding even without a refreshing=true render', async () => {
  rstest.useFakeTimers();
  try {
    const props = { ...base(), onRefresh: () => Promise.reject(new Error('网络连接失败，请检查网络')) };
    const screen = setup(props);
    event('#own-list-refresh', 'startrefresh');
    await act(async () => {});
    expect(screen.container.querySelector('.native-refresh-label')?.textContent).toBe('网络连接失败，请检查网络');
    expect(invokes).not.toContain('finishRefresh');
    act(() => { rstest.advanceTimersByTime(1200); });
    expect(invokes).toContain('finishRefresh');
    expect(screen.getByText('保留原记录')).toBeTruthy();
  } finally { rstest.useRealTimers(); }
});

let controller: PagedListRootState;
function headless(props: PagedListProps) {
  return <PagedListRoot {...props} render={state => { controller = state; return <view><text>保留原记录</text></view>; }} />;
}

test('App defaults preserve native refresh with the own list; MTS, layout and thresholds remain configurable', () => {
  const props = base();
  const screen = render(headless({ ...props, backend: undefined, refreshMode: undefined }));
  expect(controller.backend).toBe('native'); expect(controller.refreshMode).toBe('native');
  screen.rerender(headless({ ...props, refreshMode: 'mts' }));
  expect(controller.refreshMode).toBe('mts');
  screen.rerender(headless({ ...props, listType: 'waterfall', spanCount: 2, lowerThreshold: 120 }));
  expect(controller.spanCount).toBe(2); expect(controller.lowerThresholdItemCount).toBeUndefined();
  screen.rerender(headless({ ...props, scrollOrientation: 'horizontal' }));
  expect(controller.refreshEnabled).toBe(false);
});

for (const platform of ['web', 'web-ssr']) test(`${platform} defaults to MTS and still accepts explicit native refresh`, () => {
  const system = lynxTestingEnv.backgroundThread.globalThis.SystemInfo;
  const originalPlatform = system.platform;
  try {
    system.platform = platform;
    const screen = render(headless({ ...base(), refreshMode: undefined }));
    expect(controller.refreshMode).toBe('mts');
    screen.rerender(headless({ ...base(), refreshMode: 'native' }));
    expect(controller.refreshMode).toBe('native');
  } finally { system.platform = originalPlatform; }
});

test('load more is blocked while loading, refreshing, finished or failed; error requires explicit retry', async () => {
  const props = base(), retry = rstest.fn();
  const screen = render(headless({ ...props, loading: true }));
  act(() => controller.reachBottom()); expect(props.onLoadMore).not.toHaveBeenCalled();
  screen.rerender(headless({ ...props, hasMore: false }));
  act(() => controller.reachBottom()); expect(props.onLoadMore).not.toHaveBeenCalled();
  screen.rerender(headless({ ...props, loadMoreError: true, onRetry: retry }));
  act(() => controller.reachBottom()); expect(props.onLoadMore).not.toHaveBeenCalled();
  act(() => controller.retry()); expect(retry).toHaveBeenCalledTimes(1);
  await act(async () => {});
  screen.rerender(headless({ ...props, autoLoadMore: false }));
  act(() => controller.reachBottom()); expect(props.onLoadMore).not.toHaveBeenCalled();
  act(() => controller.loadMore()); expect(props.onLoadMore).toHaveBeenCalledTimes(1);
});

test('duplicate reach-bottom signals in one turn are coalesced, failed refresh retains records', () => {
  const props = { ...base(), refreshCompleteDelay: 0 }, list = createRef<PagedListRef>();
  list.current = { finishRefresh: () => { invokes.push('finishRefresh'); }, startRefresh() {}, scrollTo() {}, scrollIntoID() {}, autoScroll() {}, getVisibleCells() {}, changeHasMoreStatus() {} };
  const screen = render(headless({ ...props, listRef: list }));
  act(() => { controller.reachBottom(); controller.reachBottom(); });
  expect(props.onLoadMore).toHaveBeenCalledTimes(1);
  act(() => controller.startRefresh());
  screen.rerender(headless({ ...props, listRef: list, refreshing: true }));
  screen.rerender(headless({ ...props, listRef: list, refreshError: true }));
  expect(screen.getByText('保留原记录')).toBeTruthy();
  expect(invokes).toContain('finishRefresh');
});


test('a new refresh interrupts completion feedback without being swallowed or finished by an old timer', () => {
  rstest.useFakeTimers();
  try {
    const props = { ...base(), refreshCompleteDelay: 1000 };
    const screen = render(headless(props));
    act(() => controller.startRefresh());
    screen.rerender(headless({ ...props, refreshing: true }));
    screen.rerender(headless(props));
    expect(controller.refreshState).toBe('success');
    act(() => controller.startRefresh());
    expect(props.onRefresh).toHaveBeenCalledTimes(2);
    expect(controller.refreshState).toBe('refreshing');
    act(() => { rstest.advanceTimersByTime(1000); });
    expect(controller.refreshState).toBe('refreshing');
  } finally { rstest.useRealTimers(); }
});
