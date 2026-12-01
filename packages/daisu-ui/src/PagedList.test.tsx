import { afterEach, expect, rstest, test } from '@rstest/core';
import { cleanup, render } from '@lynx-js/react/testing-library';
import { createRef } from '@lynx-js/react';
import type { FeedListRef } from '@lynx-js/lynx-ui';
import type { ReactNode } from '@lynx-js/react';
rstest.mock('@lynx-js/lynx-ui', () => ({ FeedList: ({ refreshOptions, children }: { refreshOptions: { headerContent: ReactNode }; children: ReactNode }) => <view>{refreshOptions.headerContent}{children}</view> }));
import { PagedList } from './PagedList.js';
afterEach(cleanup);
test('default refresh header works without remote images and can be replaced', () => {
  const props = { listId: 'offline-list', listRef: createRef<FeedListRef>(), refreshing: false, onRefresh() {}, onLoadMore() {}, footer: null };
  const screen = render(<PagedList {...props}><text>row</text></PagedList>);
  expect(screen.container.querySelector('image')).toBeNull();
  expect(screen.container.querySelector('.ui-loading-root')).toBeTruthy();
  screen.rerender(<PagedList {...props} refreshHeader={<text>Custom header</text>}><text>row</text></PagedList>);
  expect(screen.getByText('Custom header')).toBeTruthy();
  expect(screen.container.querySelector('.native-refresh-header')).toBeNull();
});
