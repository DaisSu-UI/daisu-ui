import { createViewPart } from "./parts.jsx";
import { useLocale } from '../useLocale.js';
import { useComponentHapticFeedback } from '../useHapticFeedback.js';
import { useEffect, useRef, useState } from '@lynx-js/react';
import { PartStateProvider, controllerPartState } from "./state.jsx";
function usePagedListController(props) {
    const feedback = useComponentHapticFeedback(props, true);
    const readyFeedback = useRef(false);
    const { t: localeText } = useLocale();
    const internalRef = useRef(null);
    const listRef = props.listRef ?? internalRef;
    const { refreshing, loading = false, loadMoreError = false, loadMoreEnabled = true, autoLoadMore = true } = props;
    const [uncontrolledHasMore, setUncontrolledHasMore] = useState(true);
    const hasMore = props.hasMore ?? uncontrolledHasMore;
    const scrollOrientation = props.scrollOrientation ?? 'vertical';
    const refreshEnabled = props.refreshEnabled !== false && scrollOrientation === 'vertical' && props.enableScroll !== false;
    const secondFloor = refreshEnabled && props.backend !== 'feed-list' ? props.secondFloor : undefined;
    const nonnegative = (value, fallback) => Number.isFinite(value) ? Math.max(0, value) : fallback;
    const pending = useRef(false), morePending = useRef(false), timer = useRef();
    const latest = useRef(props);
    latest.current = props;
    const currentPhase = useRef('idle');
    const offset = useRef({ percent: 0, dragging: false, notified: -Infinity });
    const [refreshState, setRefreshState] = useState('idle');
    const [refreshFailure, setRefreshFailure] = useState();
    const refreshTask = useRef(0), awaitingRefresh = useRef(false);
    const [refreshInteracted, setRefreshInteracted] = useState(false);
    const [secondFloorReady, setSecondFloorReady] = useState(false);
    const [secondFloorOpen, setSecondFloorOpen] = useState(false);
    const floorOpen = useRef(false);
    const changePhase = (phase) => {
        'background only';
        if (currentPhase.current === phase)
            return;
        if (phase === 'ready' && !readyFeedback.current && refreshEnabled && !loading) {
            readyFeedback.current = true;
            void feedback();
        }
        if (phase === 'idle' && !offset.current.dragging)
            readyFeedback.current = false;
        if (latest.current.debugLog || (latest.current.debugLogLevel ?? 0) >= 2)
            console.info('[PagedList] refresh', currentPhase.current, phase);
        if (phase !== 'idle')
            setRefreshInteracted(true);
        currentPhase.current = phase;
        setRefreshState(phase);
        latest.current.onRefreshStateChange?.(phase);
    };
    const openSecondFloor = () => {
        'background only';
        if (!secondFloor || floorOpen.current || refreshing || loading || pending.current)
            return;
        floorOpen.current = true;
        setSecondFloorReady(false);
        setSecondFloorOpen(true);
        changePhase('idle');
        secondFloor.onChange?.(true);
    };
    const closeSecondFloor = () => {
        'background only';
        if (!floorOpen.current)
            return;
        floorOpen.current = false;
        setSecondFloorOpen(false);
        latest.current.secondFloor?.onChange?.(false);
    };
    useEffect(() => {
        if (!secondFloor) {
            closeSecondFloor();
            setSecondFloorReady(false);
        }
    }, [Boolean(secondFloor)]);
    const finish = () => {
        'background only';
        if (timer.current !== undefined)
            clearTimeout(timer.current);
        timer.current = undefined;
        pending.current = false;
        refreshTask.current++;
        awaitingRefresh.current = false;
        listRef.current?.finishRefresh();
        changePhase('idle');
    };
    const completeRefresh = (failed, message) => {
        'background only';
        if (!pending.current || currentPhase.current === 'error' || currentPhase.current === 'success')
            return;
        awaitingRefresh.current = false;
        setRefreshFailure(failed ? message : undefined);
        changePhase(failed ? 'error' : 'success');
        // 失败必须有可见反馈；成功沿用立即收起，调用方仍可显式设为 0 或指定时长。
        const configured = latest.current.refreshCompleteDelay;
        const delay = Math.min(5000, Math.max(0, configured === undefined ? failed ? 1200 : 0 : Number(configured) || 0));
        if (delay)
            timer.current = setTimeout(finish, delay);
        else
            finish();
    };
    useEffect(() => {
        // 首次请求或外部数据更新只锁定请求；下拉/命令触发后才展示刷新反馈。
        if (refreshing && pending.current && currentPhase.current !== 'error' && currentPhase.current !== 'success')
            changePhase('refreshing');
        if (!refreshing && pending.current && !awaitingRefresh.current) {
            completeRefresh(Boolean(props.refreshError));
        }
        else if (!refreshing && !pending.current && currentPhase.current === 'refreshing')
            changePhase('idle');
    }, [refreshing, props.refreshError]);
    useEffect(() => { if (!loading)
        morePending.current = false; }, [loading]);
    useEffect(() => { if (!refreshEnabled && pending.current)
        finish(); }, [refreshEnabled]);
    useEffect(() => () => {
        if (timer.current !== undefined)
            clearTimeout(timer.current);
        refreshTask.current++;
        pending.current = false;
        awaitingRefresh.current = false;
    }, []);
    const startRefresh = () => {
        'background only';
        if (floorOpen.current || refreshing || pending.current && currentPhase.current !== 'success' && currentPhase.current !== 'error')
            return;
        if (timer.current !== undefined) {
            clearTimeout(timer.current);
            timer.current = undefined;
            pending.current = false;
        }
        if (!refreshEnabled || loading) {
            listRef.current?.finishRefresh();
            return;
        }
        const task = ++refreshTask.current;
        pending.current = true;
        awaitingRefresh.current = false;
        setRefreshFailure(undefined);
        changePhase('refreshing');
        setSecondFloorReady(false);
        try {
            const result = props.onRefresh();
            if (result && typeof result.then === 'function') {
                awaitingRefresh.current = true;
                void Promise.resolve(result).then(() => {
                    if (task === refreshTask.current)
                        completeRefresh(false);
                }, reason => {
                    if (task !== refreshTask.current)
                        return;
                    const message = reason instanceof Error ? reason.message : typeof reason === 'string' ? reason : undefined;
                    completeRefresh(true, message || undefined);
                });
            }
        }
        catch (error) {
            finish();
            throw error;
        }
    };
    const headerOffset = (percent, dragging, floorReady = false) => {
        'background only';
        if (!Number.isFinite(percent))
            return;
        offset.current.percent = percent;
        offset.current.dragging = dragging;
        if (!dragging)
            readyFeedback.current = false;
        const now = Date.now(), callback = latest.current.onRefreshOffsetChange;
        if (callback && now - offset.current.notified >= Math.max(0, latest.current.refreshOffsetThrottle ?? 100)) {
            offset.current.notified = now;
            callback({ percent, offset: percent * refreshThreshold, headerSize: refreshThreshold, isDragging: dragging });
        }
        if (!refreshEnabled || pending.current || refreshing || floorOpen.current)
            return;
        if (secondFloor)
            setSecondFloorReady(floorReady);
        changePhase(dragging && percent > 0 ? percent >= 1 ? 'ready' : 'pulling' : 'idle');
    };
    const nativeRefreshState = (state) => {
        'background only';
        if (pending.current || refreshing)
            return;
        if (state === 0)
            changePhase('idle');
        else if (state === 1)
            changePhase('ready');
    };
    const loadMore = () => {
        'background only';
        if (floorOpen.current || !loadMoreEnabled || props.empty || props.error || refreshing || pending.current || loading || morePending.current || !hasMore || loadMoreError)
            return;
        morePending.current = true;
        try {
            props.onLoadMore();
        }
        finally {
            // 合并同一次事件循环的触底通知；异步请求由受控 loading 继续锁定。
            void Promise.resolve().then(() => { if (!latest.current.loading)
                morePending.current = false; });
        }
    };
    const reachBottom = (event) => {
        'background only';
        if (event) {
            latest.current.listProps?.bindscrolltolower?.(event);
            latest.current.onScrollToLower?.(event);
        }
        if (autoLoadMore)
            loadMore();
    };
    const retry = () => {
        'background only';
        if (floorOpen.current || (!loadMoreEnabled && !props.error) || refreshing || pending.current || loading || morePending.current)
            return;
        if (!props.onRetry && props.error) {
            startRefresh();
            return;
        }
        morePending.current = true;
        try {
            (props.onRetry ?? (props.error ? props.onRefresh : props.onLoadMore))();
        }
        finally {
            void Promise.resolve().then(() => { if (!latest.current.loading)
                morePending.current = false; });
        }
    };
    const headerReleased = () => {
        'background only';
        latest.current.onHeaderReleased?.({ percent: offset.current.percent, offset: offset.current.percent * refreshThreshold, headerSize: refreshThreshold, isDragging: false });
    };
    const scrollStateChange = (event) => {
        'background only';
        latest.current.listProps?.bindscrollstatechange?.(event);
        latest.current.onScrollStateChange?.(event);
        if (event.detail.state === 1)
            latest.current.onScrollEnd?.(event);
    };
    const scroll = (event) => {
        'background only';
        latest.current.listProps?.bindscroll?.(event);
        latest.current.onScroll?.(event);
    };
    const scrollToUpper = (event) => {
        'background only';
        latest.current.listProps?.bindscrolltoupper?.(event);
        latest.current.onScrollToUpper?.(event);
    };
    const layoutComplete = (event) => {
        'background only';
        latest.current.listProps?.bindlayoutcomplete?.(event);
        latest.current.onLayoutComplete?.(event);
    };
    const changeHasMoreStatus = (value) => {
        'background only';
        setUncontrolledHasMore(Boolean(value));
    };
    const loadState = loading ? 'loading' : loadMoreError ? 'error' : !hasMore ? 'finished' : 'idle';
    const threshold = Number(props.refreshThreshold);
    const refreshThreshold = Number.isFinite(threshold) && threshold >= 24 ? threshold : 50;
    const floorThreshold = secondFloor?.threshold;
    const secondFloorThreshold = !secondFloor ? 0
        : typeof floorThreshold === 'number' && Number.isFinite(floorThreshold) && floorThreshold > refreshThreshold ? floorThreshold
            : Math.max(100, refreshThreshold + 24);
    const mainAxisGap = nonnegative(props.mainAxisGap, 0), crossAxisGap = nonnegative(props.crossAxisGap, 0);
    // Web list使用这些变量；App仍由对应原生属性处理间距。
    const listMaxSize = props.listMaxSize && props.listMaxSize > 0 && Number.isFinite(props.listMaxSize) ? props.listMaxSize : undefined;
    const listStyle = { zIndex: 0, width: scrollOrientation === 'horizontal' && listMaxSize ? `${listMaxSize}px` : '100%',
        height: scrollOrientation === 'vertical' && listMaxSize ? `${listMaxSize}px` : '100%',
        listMainAxisGap: `${mainAxisGap}px`, listCrossAxisGap: `${crossAxisGap}px`,
        '--list-main-axis-gap': `${mainAxisGap}px`, '--list-cross-axis-gap': `${crossAxisGap}px` };
    const platform = typeof SystemInfo !== 'undefined' ? String(SystemInfo.platform).toLowerCase() : '';
    const ios = platform === 'ios';
    // App 保留原生刷新为默认；MTS 经过目标设备性能验收后显式启用。
    return { ...props, backend: props.backend ?? 'native', refreshMode: secondFloor ? 'mts' : props.refreshMode ?? (platform === 'web' || platform === 'web-ssr' ? 'mts' : 'native'),
        listRef: listRef,
        localeText, pending, refreshing, loading, hasMore, loadMoreError, refreshEnabled, loadMoreEnabled, autoLoadMore,
        listType: props.listType ?? 'single', spanCount: props.listType === undefined || props.listType === 'single' ? 1 : Math.max(1, Math.floor(nonnegative(props.spanCount, 1))),
        scrollOrientation, preloadBufferCount: Math.floor(nonnegative(props.preloadBufferCount, 0)),
        mainAxisGap, crossAxisGap, listStyle, listMaxSize,
        useRefactorList: ios && props.scrollPropagationBehavior === 'propagate' ? false : props.useRefactorList !== false,
        onScrollToBounces: props.onScrollToBounces ?? props.bounceOptions?.onScrollToBounces,
        enableScroll: props.enableScroll !== false, bounces: props.bounceOptions?.enableBounces ?? props.bounces !== false,
        scrollEventThrottle: nonnegative(props.scrollEventThrottle, 200),
        lowerThresholdItemCount: props.lowerThresholdItemCount ?? (props.lowerThreshold === undefined ? 1 : undefined),
        refreshState, refreshFailure, refreshInteracted, loadState, refreshThreshold,
        secondFloor, secondFloorThreshold, secondFloorReady: Boolean(secondFloor && secondFloorReady),
        secondFloorOpen: Boolean(secondFloor && secondFloorOpen), openSecondFloor, closeSecondFloor,
        startRefresh, headerOffset, headerReleased, scrollStateChange, scroll, scrollToUpper, layoutComplete, changeHasMoreStatus, nativeRefreshState, loadMore, reachBottom, retry };
}
/** 分页列表状态与交互根；不维护接口、页码或业务记录。 */
export function PagedListRoot({ render, ...props }) {
    const state = usePagedListController(props);
    return <PartStateProvider state={controllerPartState(state)}>{render(state)}</PartStateProvider>;
}
export const DataListBody = createViewPart('DataListBody');
