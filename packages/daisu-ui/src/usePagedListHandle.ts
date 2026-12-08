import { useEffect, useMainThreadRef, useRef } from '@lynx-js/react';
import type { RefObject } from '@lynx-js/react';
import type { MainThread, NodesRef } from '@lynx-js/types';
import { createPagedListController } from './pagedListController.js';
import type { PagedListRootState } from './primitives/PagedList.js';

export function usePagedListHandle(state: PagedListRootState, list: RefObject<NodesRef | null>, beforeScroll?: (automatic: boolean) => void) {
  const latest = useRef({ state, beforeScroll }); latest.current = { state, beforeScroll };
  const bridge = useRef<ReturnType<typeof createPagedListController> | null>(null);
  if (!bridge.current) bridge.current = createPagedListController({
    list: () => { 'background only'; return list.current; },
    select: selector => { 'background only'; return lynx.createSelectorQuery().select(selector); },
    options: () => {
      'background only'; const current = latest.current.state;
      return { listId: current.listId, vertical: current.scrollOrientation === 'vertical', refactored: current.useRefactorList,
        debugLogLevel: current.debugLog ? 3 : current.debugLogLevel ?? 0,
        browser: typeof SystemInfo !== 'undefined' && ['web', 'web-ssr'].includes(String(SystemInfo.platform).toLowerCase()),
        changeHasMore: current.changeHasMoreStatus };
    },
    beforeScroll: automatic => { 'background only'; latest.current.beforeScroll?.(automatic); },
  });
  useEffect(() => () => bridge.current?.dispose(), []);
  const maximum = state.listMaxSize, vertical = state.scrollOrientation === 'vertical', listId = state.listId;
  const lastSize = useMainThreadRef({ value: '', maximum, vertical, listId, viewport: maximum ?? 0 });
  const onLayoutChange = (event: MainThread.LayoutChangeEvent) => {
    'main thread'; const info = event.detail ?? event.params;
    lastSize.current.viewport = (vertical ? info?.height : info?.width) ?? lastSize.current.viewport;
  };
  const onLayoutComplete = (event: { currentTarget: MainThread.Element; detail?: Record<string, unknown>; params?: Record<string, unknown> }) => {
    'main thread'; if (!maximum) return;
    const info = event.detail ?? event.params;
    const scrollInfo = info?.scrollInfo as { scrollHeight?: number; scrollWidth?: number } | undefined;
    const cells = (info?.visibleItemAfterUpdate ?? info?.visibleCellsAfterLayout) as Array<{ originY: number; originX: number; height: number; width: number }> | undefined;
    let extent = vertical ? scrollInfo?.scrollHeight : scrollInfo?.scrollWidth;
    if ((extent === undefined || extent <= lastSize.current.viewport + 1) && cells?.length) {
      extent = 0;
      for (const cell of cells) extent = Math.max(extent, vertical ? cell.originY + cell.height : cell.originX + cell.width);
    }
    if (extent === undefined || !Number.isFinite(extent)) return;
    const size = `${Math.max(1, Math.min(maximum, extent))}px`, property = vertical ? 'height' : 'width';
    const previous = lastSize.current;
    if (previous.value === size && previous.maximum === maximum && previous.vertical === vertical && previous.listId === listId) return;
    lastSize.current = { value: size, maximum, vertical, listId, viewport: Number.parseFloat(size) };
    event.currentTarget.setStyleProperty(property, size);
    lynx.querySelector(`#${listId}-body`)?.setStyleProperty(property, size);
  };
  return { ...bridge.current, onLayoutComplete, onLayoutChange };
}
