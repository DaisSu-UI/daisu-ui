import { createViewPart } from './parts.js';
import { useLocale } from '../useLocale.js';

import { useEffect, useRef } from '@lynx-js/react';
import type { ReactNode } from '@lynx-js/react';

import { PartStateProvider, controllerPartState } from './state.js';

import type { PagedListProps } from '../PagedList.js';
function usePagedListController({
  listId,
  listRef,
  refreshing,
  onRefresh,
  onLoadMore,
  onLayoutComplete,
  refreshHeader,
  footer,
  children,
}: PagedListProps) {
  const { t: localeText } = useLocale();
  const pending = useRef(false);
  useEffect(() => {
    // Initial data loading is not a refresh gesture. Only finish a refresh
    // after onStartRefresh has actually fired, matching the official demo.
    if (!refreshing && pending.current) {
      pending.current = false;
      listRef.current?.finishRefresh();
    }
  }, [refreshing, listRef]);
  return {
    localeText,
    listId,
    listRef: listRef as PagedListProps['listRef'],
    refreshHeader,
    pending,
    refreshing,
    onRefresh,
    onLayoutComplete,
    onLoadMore,
    children,
    footer,
  } as const;
}
export type PagedListRootState = NonNullable<ReturnType<typeof usePagedListController>>;
export type PagedListRootProps = PagedListProps & {
  render: (state: PagedListRootState) => ReactNode;
};
/** Unstyled state/interaction root. The render callback supplies structure and visuals. */
export function PagedListRoot({ render, ...props }: PagedListRootProps) {
  const state = usePagedListController(props);
  return state == null ? null : (
    <PartStateProvider state={controllerPartState(state)}>{render(state)}</PartStateProvider>
  );
}

export const DataListBody = createViewPart('DataListBody');
