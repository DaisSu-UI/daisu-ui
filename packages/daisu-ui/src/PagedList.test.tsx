import { afterEach, expect, rstest, test } from '@rstest/core';
import { act, cleanup, fireEvent, render } from '@lynx-js/react/testing-library';
import { createRef } from '@lynx-js/react';
import type { FeedListRef } from '@lynx-js/lynx-ui';
import type { ReactNode } from '@lynx-js/react';
rstest.mock('@lynx-js/lynx-ui', () => ({ FeedList: ({ refreshOptions, children }: { refreshOptions: { headerContent: ReactNode }; children: ReactNode }) => <view>{refreshOptions.headerContent}{children}</view> }));
import { PagedList } from './PagedList.js';
afterEach(cleanup);
test('default refresh header works without remote images and can be replaced', () => {
  const props = { backend: 'feed-list' as const, refreshMode: 'native' as const, listId: 'offline-list', listRef: createRef<FeedListRef>(), refreshing: false, onRefresh() {}, onLoadMore() {}, footer: null };
  const screen = render(<PagedList {...props}><text>row</text></PagedList>);
  expect(screen.container.querySelector('image')).toBeNull();
  expect(screen.container.querySelector('.ui-loading-root')).toBeTruthy();
  expect(screen.container.querySelector('.ui-loading-spinner')!.className).toContain('native-refresh-idle');
  screen.rerender(<PagedList {...props} refreshing><text>row</text></PagedList>);
  // 外部请求状态不应自行展开刷新头或播放刷新动画。
  expect(screen.container.querySelector('.ui-loading-spinner')!.className).toContain('native-refresh-idle');
  screen.rerender(<PagedList {...props}><text>row</text></PagedList>);
  expect(screen.container.querySelector('.ui-loading-spinner')!.className).toContain('native-refresh-idle');
  screen.rerender(<PagedList {...props} refreshHeader={<text>Custom header</text>}><text>row</text></PagedList>);
  expect(screen.getByText('Custom header')).toBeTruthy();
  expect(screen.container.querySelector('.native-refresh-header')).toBeNull();
});

test('standard footer covers idle, loading, error, finished and explicit override', () => {
  const props = { backend: 'feed-list' as const, refreshMode: 'native' as const, listId: 'states-list', listRef: createRef<FeedListRef>(), refreshing: false, onRefresh() {}, onLoadMore() {} };
  const screen = render(<PagedList {...props}><text>row</text></PagedList>);
  expect(screen.getByText('上拉加载更多')).toBeTruthy();
  screen.rerender(<PagedList {...props} loading><text>row</text></PagedList>);
  expect(screen.getByText('加载中')).toBeTruthy();
  screen.rerender(<PagedList {...props} loadMoreError="网络失败"><text>row</text></PagedList>);
  expect(screen.getByText('网络失败')).toBeTruthy();
  screen.rerender(<PagedList {...props} hasMore={false}><text>row</text></PagedList>);
  expect(screen.getByText('没有更多数据')).toBeTruthy();
  screen.rerender(<PagedList {...props} footer={null}><text>row</text></PagedList>);
  expect(screen.container.querySelector('.ui-loadmore')).toBeNull();
  expect(screen.container.querySelector('.ui-paged-list-idle')).toBeNull();
  screen.rerender(<PagedList {...props} renderFooter={state => <text>{`自定义${state}`}</text>}><text>row</text></PagedList>);
  expect(screen.getByText('自定义idle')).toBeTruthy();
  screen.rerender(<PagedList {...props} renderFooter={() => <text>不展示</text>} footer={<list-item item-key="custom"><text>优先底部</text></list-item>}><text>row</text></PagedList>);
  expect(screen.getByText('优先底部')).toBeTruthy();
  expect(screen.queryByText('不展示')).toBeNull();
});


test('custom footer action loads the next page when idle and retries only after failure', async () => {
  const load = rstest.fn(), retry = rstest.fn();
  const props = { backend: 'feed-list' as const, refreshMode: 'native' as const, listId: 'custom-actions', listRef: createRef<FeedListRef>(), refreshing: false, onRefresh() {}, onLoadMore: load, onRetry: retry };
  const footer = (_state: unknown, action: () => void) => <view className="custom-action" bindtap={action}><text>操作</text></view>;
  const screen = render(<PagedList {...props} renderFooter={footer}><text>row</text></PagedList>);
  fireEvent.tap(screen.container.querySelector('.custom-action')!);
  expect(load).toHaveBeenCalledTimes(1); expect(retry).not.toHaveBeenCalled();
  await act(async () => {});
  screen.rerender(<PagedList {...props} loadMoreError renderFooter={footer}><text>row</text></PagedList>);
  fireEvent.tap(screen.container.querySelector('.custom-action')!);
  expect(retry).toHaveBeenCalledTimes(1);
});
