import type { HapticFeedbackProps } from './haptics.js';
import type { ReactElement, ReactNode, RefObject } from '@lynx-js/react';
import type { CSSProperties, ListProps as NativeListProps, ListScrollEvent, ListScrollToUpperEvent, ListScrollToLowerEvent, ListScrollStateChangeEvent, ListLayoutCompleteEvent, MainThread } from '@lynx-js/types';
import type { GestureKind } from '@lynx-js/gesture-runtime';
import { type FeedListRef, type ListProps as OfficialListProps, type ListRef as OfficialListRef } from '@lynx-js/lynx-ui';
import type { PagedListRootState } from "./primitives/PagedList.jsx";
import type { EmptyProps } from "./Empty.jsx";
import type { PagedListItemExposure } from "./PagedListItem.jsx";
export type PagedListRefreshState = 'idle' | 'pulling' | 'ready' | 'refreshing' | 'success' | 'error';
export type PagedListLoadState = 'idle' | 'loading' | 'error' | 'finished';
export type PagedListRefreshOffset = {
    offset: number;
    percent: number;
    headerSize: number;
    isDragging: boolean;
};
export type PagedListSecondFloorOptions = {
    /** Distance in px after damping. Defaults to 100px or 24px above the refresh threshold. */
    threshold?: number;
    readyHeader?: ReactElement;
    render: (actions: {
        close: () => void;
    }) => ReactNode;
    onChange?: (open: boolean) => void;
};
export type PagedListMainThreadScrollEvent = {
    currentTarget: MainThread.Element;
    detail?: ListScrollEvent['detail'];
    params?: ListScrollEvent['detail'];
};
export type PagedListMainThreadLayoutEvent = {
    currentTarget: MainThread.Element;
    detail?: Record<string, unknown>;
    params?: Record<string, unknown>;
};
export type PagedListMainThreadScrollStateEvent = {
    currentTarget?: MainThread.Element;
    detail?: {
        state: number;
    };
    params?: {
        state: number;
    };
};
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
    onScrollToBounces?: (event: {
        direction: 'upper' | 'lower';
        source?: 'drag' | 'fling';
    }) => void;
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
    onScrollToBounces?: (event: {
        direction: 'upper' | 'lower';
        source?: 'drag' | 'fling';
    }) => void;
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
export declare function PagedList(props: PagedListProps): import("@lynx-js/react").JSX.Element;
/** 仅从已公开的属性生成原生配置，调用方无法覆盖内部刷新/分页事件。 */
export declare function pagedListAttributes(state: PagedListRootState): {
    name: string | undefined;
    'list-type': "single" | "flow" | "waterfall";
    'span-count': number;
    'column-count': number;
    'scroll-orientation': "vertical" | "horizontal";
    'enable-scroll': boolean;
    'scroll-bar-enable': boolean | undefined;
    'scrollbar-enable': boolean | undefined;
    'preload-buffer-count': number;
    'list-main-axis-gap': number;
    'list-cross-axis-gap': number;
    sticky: boolean;
    'sticky-offset': number | undefined;
    'initial-scroll-index': number | undefined;
    'upper-threshold': number | undefined;
    'lower-threshold': number | undefined;
    'upper-threshold-item-count': number | undefined;
    'lower-threshold-item-count': number | undefined;
    'scroll-event-throttle': number;
    'need-visible-item-info': boolean | undefined;
    'needs-visible-cells': boolean | undefined;
    'ios-enable-simultaneous-touch': boolean;
    'ios-scrolls-to-top': boolean;
    'item-snap': import("@lynx-js/types").ListItemSnapAlignment | undefined;
    'enable-scroll-monitor': boolean | undefined;
    'scroll-monitor-tag': string | undefined;
    'need-layout-complete-info': boolean;
    'android-enable-overflow': boolean;
    'should-request-state-restore': boolean | undefined;
    'internal-cell-appear-notification': boolean | undefined;
    'internal-cell-disappear-notification': boolean | undefined;
    'internal-cell-prepare-for-reuse-notification': boolean | undefined;
    'force-can-scroll': boolean;
    'ios-block-gesture-class': string;
    'ios-recognized-view-tag': number;
    'enable-nested-scroll': boolean;
    'exposure-scene': string | undefined;
    'exposure-id': string | undefined;
    'experimental-disable-platform-implementation': boolean;
    'custom-list-name': string;
    'ios-fixed-content-offset': boolean;
};
export {};
