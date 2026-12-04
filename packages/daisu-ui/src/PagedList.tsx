import { DataListBody } from './primitives/PagedList.js';
import { PagedListRoot } from './primitives/PagedList.js';
import type { PagedListRootState } from './primitives/PagedList.js';

import { FeedList, type FeedListRef } from '@lynx-js/lynx-ui';
import { useMemo } from '@lynx-js/react';
import type { ReactElement, ReactNode, RefObject } from '@lynx-js/react';
import { Loading } from './Loading.js';

/** The platform refresh element owns pull distance, threshold, pinning and rebound. */
export type PagedListProps = {
  listId: string;
  listRef: RefObject<FeedListRef | null>;
  refreshing: boolean;
  onRefresh: () => void;
  onLoadMore: () => void;
  onLayoutComplete?: () => void;
  refreshHeader?: ReactElement;
  footer: ReactElement | null;
  children: ReactNode;
};
export function PagedList(props: PagedListProps) {
  return <PagedListRoot {...props} render={(state) => <PagedListVisual {...state} />} />;
}
function PagedListVisual({
  localeText,
  listId,
  listRef,
  refreshHeader,
  pending,
  refreshing,
  onRefresh,
  onLayoutComplete,
  onLoadMore,
  children,
  footer,
}: PagedListRootState) {
  const defaultHeader = useMemo(
    () => (
      <view className="native-refresh-header">
        <Loading className="native-refresh-spinner" spinnerClassName={refreshing ? '' : 'native-refresh-idle'} size={24} color="var(--cso-ui-text-muted)" />
        <text className="native-refresh-label">{localeText('list.refreshing')}</text>
      </view>
    ),
    [localeText, refreshing],
  );
  return (
    <DataListBody className="data-list-body" flatten={false}>
      <FeedList
        listId={listId}
        ref={listRef}
        listType="single"
        spanCount={1}
        scrollOrientation="vertical"
        useRefactorList={true}
        bounces={true}
        style={{ zIndex: 0, width: '100%', height: '100%' }}
        refreshOptions={{
          enableRefresh: true,
          mode: 'native',
          headerContent: refreshHeader ?? defaultHeader,
          onStartRefresh: () => {
            if (pending.current) return;
            pending.current = true;
            if (!refreshing) onRefresh();
          },
        }}
        onLayoutComplete={onLayoutComplete}
        onScrollToLower={onLoadMore}
      >
        {children}
        {footer}
      </FeedList>
    </DataListBody>
  );
}
