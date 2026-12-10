import type { HapticFeedbackProps } from './haptics.js';
import { useImperativeHandle, useRef, useState } from '@lynx-js/react';
import type { ReactElement, ReactNode, RefObject } from '@lynx-js/react';
import type { NodesRef, CSSProperties, ListProps as NativeListProps, ListScrollEvent, ListScrollToUpperEvent, ListScrollToLowerEvent, ListScrollStateChangeEvent, ListLayoutCompleteEvent, MainThread } from '@lynx-js/types';
import type { GestureKind } from '@lynx-js/gesture-runtime';
import { FeedList, type FeedListRef, type ListProps as OfficialListProps, type ListRef as OfficialListRef } from '@lynx-js/lynx-ui';
import { usePagedListHandle } from './usePagedListHandle.js';
import { Transition } from './Transition.js';
import { DataListBody, PagedListRoot } from './primitives/PagedList.js';
import type { PagedListRootState } from './primitives/PagedList.js';
import { Loading } from './Loading.js';
import { Loadmore } from './Loadmore.js';
import { Icon } from './Icon.js';
import { Empty } from './Empty.js';
import type { EmptyProps } from './Empty.js';
import { Button } from './Button.js';
import { MtsPagedList } from './PagedListMotion.js';
import { PagedListItemContext } from './PagedListItem.js';
import type { PagedListItemExposure } from './PagedListItem.js';

export type PagedListRefreshState = 'idle' | 'pulling' | 'ready' | 'refreshing' | 'success' | 'error';
export type PagedListLoadState = 'idle' | 'loading' | 'error' | 'finished';
export type PagedListRefreshOffset = { offset: number; percent: number; headerSize: number; isDragging: boolean };
export type PagedListSecondFloorOptions = {
  /** Distance in px after damping. Defaults to 100px or 24px above the refresh threshold. */
  threshold?: number;
  readyHeader?: ReactElement;
  render: (actions: { close: () => void }) => ReactNode;
  onChange?: (open: boolean) => void;
};
export type PagedListMainThreadScrollEvent = { currentTarget: MainThread.Element; detail?: ListScrollEvent['detail']; params?: ListScrollEvent['detail'] };
export type PagedListMainThreadLayoutEvent = { currentTarget: MainThread.Element; detail?: Record<string, unknown>; params?: Record<string, unknown> };
export type PagedListMainThreadScrollStateEvent = { currentTarget?: MainThread.Element; detail?: { state: number }; params?: { state: number } };
export type PagedListBounceOptions = {
  damping?: number;
  maxPullDistance?: number;
  reboundDuration?: number;
  reboundEasing?: 'spring' | 'ease-out' | 'linear';
  singleSidedBounce?: 'upper' | 'lower' | 'both' | 'none';
  enableBounces?: boolean;
  enableBounceEventInFling?: boolean;
  startBounceTriggerDistance?: number;
  endBounceTriggerDistance?: number;
  upperBounceItem?: ReactElement;
  lowerBounceItem?: ReactElement;
  alwaysBouncing?: boolean;
  estimatedHeight?: number;
  estimatedWidth?: number;
  validAnimationVersion?: boolean;
  onScrollToBounces?: (event: { direction: 'upper' | 'lower'; source?: 'drag' | 'fling' }) => void;
};
/** Daisu 原生列表控制器，不依赖 FeedListRef。 */
export type PagedListRef = OfficialListRef & {
  startRefresh: () => void;
  finishRefresh: () => void;
  changeHasMoreStatus: (hasMore: boolean) => void;
  openSecondFloor: () => void;
  closeSecondFloor: () => void;
};
type PagedListCommonProps = HapticFeedbackProps & {
  listId: string;
  refreshing: boolean;
  /** 可返回刷新请求 Promise；reject 时自动展示失败反馈，避免快速失败被状态批处理吞掉。 */
  onRefresh: () => void | Promise<void>;
  onLoadMore: () => void;
  onLayoutComplete?: (event: ListLayoutCompleteEvent) => void;
  onLayoutChange?: NativeListProps['bindlayoutchange'];
  onTap?: NativeListProps['bindtap'];
  onLongPress?: NativeListProps['bindlongpress'];
  catchLongPress?: NativeListProps['catchlongpress'];
  listType?: 'single' | 'flow' | 'waterfall';
  spanCount?: number;
  scrollOrientation?: 'vertical' | 'horizontal';
  preloadBufferCount?: number;
  mainAxisGap?: number;
  crossAxisGap?: number;
  stickyOffset?: number;
  initialScrollIndex?: number;
  enableScroll?: boolean;
  enableScrollBar?: boolean;
  bounces?: boolean;
  itemSnap?: NativeListProps['item-snap'];
  upperThreshold?: number;
  lowerThreshold?: number;
  upperThresholdItemCount?: number;
  lowerThresholdItemCount?: number;
  scrollEventThrottle?: number;
  showVisibleItemInfoInScrollEvent?: boolean;
  onScroll?: (event: ListScrollEvent) => void;
  onScrollEnd?: (event: ListScrollStateChangeEvent) => void;
  onScrollStateChange?: (event: ListScrollStateChangeEvent) => void;
  onScrollToUpper?: (event: ListScrollToUpperEvent) => void;
  onScrollToLower?: (event: ListScrollToLowerEvent) => void;
  onItemAppear?: (item: PagedListItemExposure) => void;
  onItemDisappear?: (item: PagedListItemExposure) => void;
  'main-thread:onScroll'?: (event: PagedListMainThreadScrollEvent) => void;
  'main-thread:onScrollEnd'?: (event: PagedListMainThreadScrollStateEvent) => void;
  'main-thread:onLayoutChange'?: (event: MainThread.LayoutChangeEvent) => void;
  'main-thread:onLayoutComplete'?: (event: PagedListMainThreadLayoutEvent) => void;
  'main-thread:onTouchStart'?: (event: MainThread.TouchEvent) => void;
  'main-thread:onTouchMove'?: (event: MainThread.TouchEvent) => void;
  'main-thread:onTouchEnd'?: (event: MainThread.TouchEvent) => void;
  'main-thread:onTouchCancel'?: (event: MainThread.TouchEvent) => void;
  'main-thread:onRefreshOffsetChange'?: (event: PagedListRefreshOffset) => void;
  /** MTS 模式与内部边缘手势同时识别，不替换内部刷新手势。 */
  'main-thread:gesture'?: GestureKind;
  refreshMode?: 'native' | 'mts';
  bounceOptions?: PagedListBounceOptions;
  onRefreshOffsetChange?: (event: PagedListRefreshOffset) => void;
  refreshOffsetThrottle?: number;
  onHeaderReleased?: (event: PagedListRefreshOffset) => void;
  onScrollToBounces?: (event: { direction: 'upper' | 'lower'; source?: 'drag' | 'fling' }) => void;
  enableRTL?: boolean;
  debugLog?: boolean;
  loading?: boolean;
  hasMore?: boolean;
  loadMoreError?: boolean | string;
  refreshError?: boolean;
  refreshEnabled?: boolean;
  loadMoreEnabled?: boolean;
  autoLoadMore?: boolean;
  refreshThreshold?: number;
  refreshCompleteDelay?: number;
  refreshHeader?: ReactElement | ((state: PagedListRefreshState) => ReactElement);
  /** Enables the second floor on the vertical Daisu backend and selects MTS refresh. */
  secondFloor?: PagedListSecondFloorOptions;
  footer?: ReactElement | null;
  renderFooter?: (state: PagedListLoadState, retry: () => void) => ReactNode;
  loadMoreFooter?: ReactElement;
  noMoreDataFooter?: ReactElement;
  onRetry?: () => void;
  onRefreshStateChange?: (state: PagedListRefreshState) => void;
  pullingText?: string;
  releaseText?: string;
  refreshingText?: string;
  refreshCompleteText?: string;
  refreshErrorText?: string;
  loadMoreText?: string;
  loadingText?: string;
  finishedText?: string;
  errorText?: string;
  /** 成功返回空数组时传 true；请求期间不显示空态，不根据 children 猜测业务数据。 */
  empty?: boolean;
  /** 替换默认空态内容，无需包 list-item；null 显式隐藏内容。 */
  emptyContent?: ReactNode;
  emptyProps?: EmptyProps;
  /** 无数据可展示时的请求错误；已有数据请求失败使用 loadMoreError 保留记录。 */
  error?: boolean | string;
  /** 替换默认整页错误；函数收到受控重试操作，无需包 list-item。 */
  errorContent?: ReactNode | ((retry: () => void) => ReactNode);
  errorProps?: EmptyProps;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
};
/** 默认自有原生列表与 MTS 刷新；feed-list 仅用于显式兼容与对照。 */
export type PagedListProps = PagedListCommonProps & {
  backend?: 'native' | 'feed-list';
  listRef?: RefObject<PagedListRef | null> | RefObject<FeedListRef | null>;
  /** 原生属性扩展；内部身份、尺寸、手势与分页事件由组件统一维护。 */
  listProps?: Omit<NativeListProps, 'id' | 'ref' | 'children' | 'style'>;
} & Omit<Partial<OfficialListProps>, keyof PagedListCommonProps | 'ref' | 'listProps'>;
export function PagedList(props: PagedListProps) {
  return <PagedListRoot {...props} render={state => <PagedListVisual {...state} />} />;
}
function PagedListVisual(state: PagedListRootState) {
  const [viewportHeight, setViewportHeight] = useState(0);
  const showState = !state.loading && !state.refreshing && (state.empty || Boolean(state.error));
  const content = showState ? <list-item key={`${state.listId}-state`} item-key={`${state.listId}-state`} full-span>
    <view className="ui-paged-list-state" style={viewportHeight > 0 ? { minHeight: `${viewportHeight}px` } : undefined}>
      {state.error ? state.errorContent !== undefined
        ? typeof state.errorContent === 'function' ? state.errorContent(state.retry) : state.errorContent
        : <Empty icon="info-circle" tip={typeof state.error === 'string' ? state.error : state.localeText('list.failed')}
          bottom={<Button label={state.localeText('list.retry')} variant="plain" size="small" onTap={state.retry} />} {...state.errorProps} />
        : state.emptyContent !== undefined ? state.emptyContent : <Empty tip={state.localeText('list.empty')} {...state.emptyProps} />}
    </view>
  </list-item> : state.children;
  const visualState = { ...state, children: content };
  const header = state.secondFloorReady ? state.secondFloor?.readyHeader ?? <RefreshHeader state={state} />
    : typeof state.refreshHeader === 'function' ? state.refreshHeader(state.refreshState) : state.refreshHeader ?? <RefreshHeader state={state} />;
  const footer = state.empty || state.error ? null : state.footer !== undefined ? state.footer : state.refreshing || !state.loadMoreEnabled ? null : !state.hasMore && state.noMoreDataFooter ? state.noMoreDataFooter : state.hasMore && state.loadMoreFooter ? state.loadMoreFooter : (
    <list-item key={`${state.listId}-footer`} item-key={`${state.listId}-footer`} full-span estimated-main-axis-size-px={48}>
      {state.renderFooter ? state.renderFooter(state.loadState, state.loadState === 'error' ? state.retry : state.loadMore) : <DefaultFooter state={state} />}
    </list-item>
  );
  return <PagedListItemContext.Provider value={{ scene: state.exposureScene ?? state.listId, onAppear: state.onItemAppear, onDisappear: state.onItemDisappear }}><DataListBody id={`${state.listId}-body`} className={`data-list-body ui-paged-list ${state.className ?? ''}`} flatten={false} style={{ ...(state.listMaxSize ? state.scrollOrientation === 'vertical' ? { flex: 0, height: `${state.listMaxSize}px` } : { width: `${state.listMaxSize}px` } : {}), ...state.style }}
    bindlayoutchange={event => { 'background only'; const height = event.detail?.height ?? event.params?.height; if (Number.isFinite(height) && height > 0) setViewportHeight(height); }}>
    {state.backend === 'native' ? state.refreshMode === 'mts' ? <MtsPagedList state={visualState} header={header} footer={footer} /> : <NativeList state={visualState} header={header} footer={footer} /> : <LegacyPagedList state={visualState} header={header} footer={footer} />}
    {state.secondFloor ? (
      <Transition show={state.secondFloorOpen} name="slide-down" lazyRender className="ui-paged-list-second-floor">
        <SecondFloorContent render={state.secondFloor.render} close={state.closeSecondFloor} />
      </Transition>
    ) : null}
  </DataListBody></PagedListItemContext.Provider>;
}
function SecondFloorContent({ render, close }: Pick<PagedListSecondFloorOptions, 'render'> & { close: () => void }) {
  return <>{render({ close })}</>;
}
function LegacyPagedList({ state, header, footer }: { state: PagedListRootState; header: ReactElement; footer: ReactNode }) {
  const inner = useRef<FeedListRef | null>(null), latest = useRef(state); latest.current = state;
  const browser = typeof SystemInfo !== 'undefined' && ['web', 'web-ssr'].includes(String(SystemInfo.platform).toLowerCase());
  useImperativeHandle(state.listRef as RefObject<PagedListRef | null>, () => ({
    startRefresh: () => { 'background only'; inner.current?.startRefresh(); },
    finishRefresh: () => { 'background only'; inner.current?.finishRefresh(); },
    openSecondFloor: () => { 'background only'; latest.current.openSecondFloor(); },
    closeSecondFloor: () => { 'background only'; latest.current.closeSecondFloor(); },
    scrollTo: (...args) => { 'background only'; inner.current?.scrollTo(...args); },
    // 上游实现的两个ID实参顺序与d.ts相反，这里按公开类型适配。
    scrollIntoID: (animated, alignTo, listItemID, id, index, offset, success, fail) => { 'background only'; inner.current?.scrollIntoID(animated, alignTo, id, listItemID, index, offset, success, fail); },
    autoScroll: (...args) => { 'background only'; inner.current?.autoScroll(...args); },
    getVisibleCells: (...args) => { 'background only'; inner.current?.getVisibleCells(...args); },
    changeHasMoreStatus: value => { 'background only'; latest.current.changeHasMoreStatus(value); inner.current?.changeHasMoreStatus(value); },
  }), []);
  return <FeedList
      listId={state.listId} ref={inner} listType={state.listType} spanCount={state.spanCount}
      scrollOrientation={state.scrollOrientation} useRefactorList={state.useRefactorList} bounces={state.bounces} style={{ ...state.listStyle, zIndex: 0 }}
      {...pagedListPlatformOptions(state)}
      preloadBufferCount={state.preloadBufferCount} mainAxisGap={state.mainAxisGap} crossAxisGap={state.crossAxisGap}
      stickyOffset={state.stickyOffset} initialScrollIndex={state.initialScrollIndex} enableScroll={state.enableScroll}
      enableScrollBar={state.enableScrollBar} lowerThresholdItemCount={state.lowerThresholdItemCount} upperThresholdItemCount={state.upperThresholdItemCount}
      scrollEventThrottle={state.scrollEventThrottle} showVisibleItemInfoInScrollEvent={state.showVisibleItemInfoInScrollEvent}
      listProps={{ ...pagedListAttributes(state), bindscroll: state.scroll, bindscrolltoupper: state.scrollToUpper, bindscrolltolower: state.reachBottom, bindscrollstatechange: state.scrollStateChange, bindlayoutcomplete: state.layoutComplete }}
      onScroll={event => state.scroll(event as ListScrollEvent)} onScrollToUpper={event => state.scrollToUpper(event as ListScrollToUpperEvent)} onScrollStateChange={state.scrollStateChange}
      {...{ 'main-thread:onScroll': state['main-thread:onScroll'], 'main-thread:onScrollEnd': state['main-thread:onScrollEnd'],
        'main-thread:onLayoutChange': state['main-thread:onLayoutChange'], 'main-thread:onLayoutComplete': state['main-thread:onLayoutComplete'],
        'main-thread:onTouchStart': state['main-thread:onTouchStart'], 'main-thread:onTouchMove': state['main-thread:onTouchMove'],
        'main-thread:onTouchEnd': state['main-thread:onTouchEnd'], 'main-thread:onTouchCancel': state['main-thread:onTouchCancel'], 'main-thread:gesture': state['main-thread:gesture'] as OfficialListProps['main-thread:gesture'] }}
      debugLog={state.debugLog} enableRTL={state.enableRTL}
      bounceableOptions={state.refreshMode === 'mts' && !browser ? { ...state.bounceOptions, enableBounces: state.bounces, singleSidedBounce: state.bounceOptions?.singleSidedBounce ?? 'both', onScrollToBounces: state.onScrollToBounces } : false}
      refreshOptions={{ enableRefresh: state.refreshEnabled, mode: state.refreshMode === 'mts' && !browser ? 'hook' : 'native', headerContent: header,
        onStartRefresh: state.startRefresh, onRefreshOffsetChange: event => state.headerOffset(event.offset / (event.headerSize || 1), event.isDragging),
        onHeaderReleased: state.headerReleased,
        onRefreshStateChange: event => state.nativeRefreshState(event.state) }}
      onLayoutComplete={event => state.layoutComplete(event as ListLayoutCompleteEvent)} onScrollToLower={event => state.reachBottom(event as ListScrollToLowerEvent)}>
      {state.children}{footer}
    </FeedList>;
}
/** 仅从已公开的属性生成原生配置，调用方无法覆盖内部刷新/分页事件。 */
export function pagedListAttributes(state: PagedListRootState) {
  const ios = typeof SystemInfo !== 'undefined' && String(SystemInfo.platform).toLowerCase() === 'ios';
  const raw: Record<string, unknown> = {};
  const reserved = new Set(['id', 'ref', 'children', 'style', 'bindscroll', 'bindscrolltolower', 'bindscrolltoupper', 'bindscrollstatechange', 'bindlayoutcomplete']);
  for (const [key, value] of Object.entries(state.listProps ?? {})) if (!reserved.has(key) && !key.startsWith('main-thread:')) raw[key] = value;
  return { ...raw, ...pagedListObserverBindings(state), name: state.name,
    'list-type': state.listType, 'span-count': state.spanCount, 'column-count': state.spanCount,
    'scroll-orientation': state.scrollOrientation, 'enable-scroll': state.enableScroll, 'scroll-bar-enable': state.enableScrollBar, 'scrollbar-enable': state.enableScrollBar,
    'preload-buffer-count': state.preloadBufferCount, 'list-main-axis-gap': state.mainAxisGap, 'list-cross-axis-gap': state.crossAxisGap,
    sticky: true, 'sticky-offset': state.stickyOffset, 'initial-scroll-index': state.initialScrollIndex,
    'upper-threshold': state.upperThreshold, 'lower-threshold': state.lowerThreshold,
    'upper-threshold-item-count': state.upperThresholdItemCount, 'lower-threshold-item-count': state.lowerThresholdItemCount,
    'scroll-event-throttle': state.scrollEventThrottle, 'need-visible-item-info': state.showVisibleItemInfoInScrollEvent,
    'needs-visible-cells': state.showVisibleItemInfoInScrollEvent, 'ios-enable-simultaneous-touch': state.iosEnableSimultaneousTouch ?? true,
    'ios-scrolls-to-top': state.iosScrollsToTop ?? true, 'item-snap': state.itemSnap,
    'enable-scroll-monitor': state.enableScrollMonitor, 'scroll-monitor-tag': state.scrollMonitorTag,
    'need-layout-complete-info': !!(state.needLayoutCompleteInfo || state.listMaxSize), 'android-enable-overflow': state.temporaryAndroidEnableOverflow ?? true,
    'should-request-state-restore': state.shouldRequestStateRestore,
    'internal-cell-appear-notification': state.shouldRequestStateRestore, 'internal-cell-disappear-notification': state.shouldRequestStateRestore,
    'internal-cell-prepare-for-reuse-notification': state.shouldRequestStateRestore,
    'force-can-scroll': state.scrollPropagationBehavior === 'preventPropagate',
    'ios-block-gesture-class': state.scrollPropagationBehavior === 'preventPropagate' ? state.temporaryBlockScrollClass ?? 'BDXLynxViewPager' : '',
    'ios-recognized-view-tag': state.scrollPropagationBehavior === 'preventPropagate' ? state.temporaryBlockScrollTag ?? 0 : 0,
    'enable-nested-scroll': !ios || state.scrollPropagationBehavior === 'propagate',
    'exposure-scene': state.exposureScene, 'exposure-id': state.exposureID,
    'experimental-disable-platform-implementation': state.useRefactorList, 'custom-list-name': state.useRefactorList ? 'list-container' : 'list', 'ios-fixed-content-offset': true,
  };
}
/** 与官方List一致的公共观察事件；不覆盖内部滚动/刷新状态机。 */
function pagedListObserverBindings(state: PagedListRootState) {
  const map = { onTouchStart: 'bindtouchstart', onTouchMove: 'bindtouchmove', onTouchEnd: 'bindtouchend', onTouchCancel: 'bindtouchcancel',
    onTap: 'bindtap', onLongPress: 'bindlongpress', catchTouchStart: 'catchtouchstart', catchTouchMove: 'catchtouchmove',
    catchTouchEnd: 'catchtouchend', catchTouchCancel: 'catchtouchcancel', catchLongPress: 'catchlongpress',
    onUIAppear: 'binduiappear', onUIDisappear: 'binduidisappear', onLayoutChange: 'bindlayoutchange', onWheel: 'bindwheel', onSnapToItem: 'bindsnap' } as const;
  const result: Record<string, (event: unknown) => void> = {};
  for (const [publicName, nativeName] of Object.entries(map)) {
    const callback = state[publicName as keyof typeof map] as ((event: unknown) => void) | undefined;
    const raw = (state.listProps as Record<string, unknown> | undefined)?.[nativeName] as ((event: unknown) => void) | undefined;
    if (callback || raw) result[nativeName] = event => { 'background only'; raw?.(event); callback?.(event); };
  }
  return result;
}
function pagedListPlatformOptions(state: PagedListRootState) {
  return { name: state.name, itemSnap: state.itemSnap, shouldRequestStateRestore: state.shouldRequestStateRestore,
    listMaxSize: state.listMaxSize, enableScrollMonitor: state.enableScrollMonitor, scrollMonitorTag: state.scrollMonitorTag,
    iosEnableSimultaneousTouch: state.iosEnableSimultaneousTouch, iosScrollsToTop: state.iosScrollsToTop,
    needLayoutCompleteInfo: state.needLayoutCompleteInfo, scrollPropagationBehavior: state.scrollPropagationBehavior,
    temporaryBlockScrollClass: state.temporaryBlockScrollClass, temporaryBlockScrollTag: state.temporaryBlockScrollTag,
    temporaryAndroidEnableOverflow: state.temporaryAndroidEnableOverflow, debugLogLevel: state.debugLogLevel,
    onTouchStart: state.onTouchStart, onTouchMove: state.onTouchMove, onTouchEnd: state.onTouchEnd, onTouchCancel: state.onTouchCancel,
    catchTouchStart: state.catchTouchStart, catchTouchMove: state.catchTouchMove,
    catchTouchEnd: state.catchTouchEnd, catchTouchCancel: state.catchTouchCancel,
    onUIAppear: state.onUIAppear, onUIDisappear: state.onUIDisappear,
    onWheel: state.onWheel, onSnapToItem: state.onSnapToItem, exposureScene: state.exposureScene, exposureID: state.exposureID };
}
function NativeList({ state, header, footer }: { state: PagedListRootState; header: ReactElement; footer: ReactNode }) {
  const refresh = useRef<NodesRef | null>(null), list = useRef<NodesRef | null>(null);
  const latest = useRef(state); latest.current = state;
  const programmatic = useRef(false);
  const controls = usePagedListHandle(state, list);
  const mainScroll = state['main-thread:onScroll'], mainOffset = state['main-thread:onRefreshOffsetChange'];
  const mainLayout = state['main-thread:onLayoutComplete'], mainEnd = state['main-thread:onScrollEnd'];
  const mainResize = controls.onLayoutComplete, mainSizeChanged = controls.onLayoutChange, mainLayoutChanged = state['main-thread:onLayoutChange'];
  const headerSize = state.refreshThreshold;
  const invokeRefresh = (method: 'finishRefresh' | 'autoStartRefresh') => {
    'background only';
    refresh.current?.invoke({ method }).exec();
  };
  useImperativeHandle(state.listRef as RefObject<PagedListRef | null> | undefined, () => ({
    ...controls.methods,
    startRefresh: () => {
      'background only';
      const current = latest.current;
      if (!current.refreshEnabled || current.loading || current.refreshing || current.pending.current && current.refreshState !== 'success' && current.refreshState !== 'error') return;
      programmatic.current = true;
      controls.methods.scrollTo(false, 'top', 0, 0);
      current.startRefresh();
      invokeRefresh('autoStartRefresh');
    },
    finishRefresh: () => { 'background only'; invokeRefresh('finishRefresh'); },
    openSecondFloor: () => { 'background only'; latest.current.openSecondFloor(); },
    closeSecondFloor: () => { 'background only'; latest.current.closeSecondFloor(); },
  }), []);
  return <refresh id={`${state.listId}-refresh`} ref={refresh} className={`ui-paged-list-refresh${state.refreshInteracted ? ' ui-paged-list-refresh-interacted' : ''}`}
    enable-refresh={state.refreshEnabled} bindstartrefresh={event => {
      'background only';
      // 手动方法直接启动状态机；原生稍后送达的同一次事件只负责呈现刷新头。
      if (!event.detail.isManual && programmatic.current) { programmatic.current = false; return; }
      programmatic.current = false; latest.current.startRefresh();
    }}
    bindheaderoffset={event => state.headerOffset(event.detail.offsetPercent, event.detail.isDragging)}
    main-thread:bindheaderoffset={(event: { detail?: { offsetPercent: number; isDragging: boolean }; params?: { offsetPercent: number; isDragging: boolean } }) => { 'main thread'; const info = event.detail ?? event.params; if (!info) return;
      mainOffset?.({ offset: info.offsetPercent * headerSize, percent: info.offsetPercent, headerSize, isDragging: info.isDragging }); }}
    {...{ bindheaderreleased: state.headerReleased }}
    bindrefreshstatechange={event => state.nativeRefreshState(event.detail.state)}>
    <refresh-header className="ui-paged-list-refresh-header" style={{ height: `${state.refreshThreshold}px` }}>{header}</refresh-header>
    <list {...pagedListAttributes(state)} id={state.listId} ref={list} className="ui-paged-list-native" style={{ ...state.listStyle, zIndex: 0 }}
      bounces={state.bounces} update-animation="none" main-thread:gesture={state['main-thread:gesture']}
      main-thread:bindscroll={mainScroll} bindscroll={state.scroll} bindscrollstatechange={state.scrollStateChange} bindscrolltoupper={state.scrollToUpper}
      main-thread:bindtouchstart={state['main-thread:onTouchStart']} main-thread:bindtouchmove={state['main-thread:onTouchMove']}
      main-thread:bindtouchend={state['main-thread:onTouchEnd']} main-thread:bindtouchcancel={state['main-thread:onTouchCancel']}
      main-thread:bindlayoutchange={event => { 'main thread'; mainSizeChanged(event); mainLayoutChanged?.(event); }}
      main-thread:bindscrollstatechange={(event: PagedListMainThreadScrollStateEvent) => { 'main thread'; if ((event.detail ?? event.params)?.state === 1) mainEnd?.(event); }}
      main-thread:bindlayoutcomplete={(event: PagedListMainThreadLayoutEvent) => { 'main thread'; mainResize(event); mainLayout?.(event); }}
      bindlayoutcomplete={state.layoutComplete} bindscrolltolower={state.reachBottom}>
      {state.children}{footer}
    </list>
  </refresh>;
}
function RefreshHeader({ state }: { state: PagedListRootState }) {
  const { localeText: t, refreshState: phase } = state;
  const text = state.secondFloorReady ? t('list.releaseSecondFloor') : phase === 'refreshing' ? state.refreshingText ?? t('list.refreshing') : phase === 'success' ? state.refreshCompleteText ?? t('list.refreshComplete')
    : phase === 'error' ? state.refreshErrorText ?? state.refreshFailure ?? t('list.refreshFailed') : phase === 'ready' ? state.releaseText ?? t('list.release') : state.pullingText ?? t('list.pull');
  return <view className="native-refresh-header" style={{ height: `${state.refreshThreshold}px` }}>
    {phase === 'success' || phase === 'error' ? <Icon name={phase === 'success' ? 'check' : 'exclamation-circle'} size={20} color="var(--cso-ui-text-muted)" /> : <Loading
      className="native-refresh-spinner" spinnerClassName={phase === 'refreshing' ? '' : 'native-refresh-idle'} size={24} color="var(--cso-ui-text-muted)" />}
    <text className="native-refresh-label">{text}</text>
  </view>;
}
function DefaultFooter({ state }: { state: PagedListRootState }) {
  const { localeText: t, loadState } = state;
  if (loadState === 'idle') return <view className="ui-paged-list-idle" bindtap={state.loadMore} accessibility-element accessibility-traits="button" accessibility-label={state.loadMoreText ?? t('list.loadMore')}>
    <text className="ui-paged-list-footer-text">{state.loadMoreText ?? t('list.loadMore')}</text>
  </view>;
  return <Loadmore state={loadState} loadingText={state.loadingText ?? t('list.loading')} finishedText={state.finishedText ?? t('list.finished')}
    errorText={state.errorText ?? (typeof state.loadMoreError === 'string' ? state.loadMoreError : t('loadmore.failed'))} onReload={state.retry} />;
}
