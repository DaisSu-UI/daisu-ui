import { useImperativeHandle, useRef, useState } from '@lynx-js/react';
import { FeedList } from '@lynx-js/lynx-ui';
import { usePagedListHandle } from './usePagedListHandle.js';
import { Transition } from "./Transition.jsx";
import { DataListBody, PagedListRoot } from "./primitives/PagedList.jsx";
import { Loading } from "./Loading.jsx";
import { Loadmore } from "./Loadmore.jsx";
import { Icon } from "./Icon.jsx";
import { Empty } from "./Empty.jsx";
import { Button } from "./Button.jsx";
import { MtsPagedList } from "./PagedListMotion.jsx";
import { PagedListItemContext } from "./PagedListItem.jsx";
export function PagedList(props) {
    return <PagedListRoot {...props} render={state => <PagedListVisual {...state}/>}/>;
}
function PagedListVisual(state) {
    const [viewportHeight, setViewportHeight] = useState(0);
    const showState = !state.loading && !state.refreshing && (state.empty || Boolean(state.error));
    const content = showState ? <list-item key={`${state.listId}-state`} item-key={`${state.listId}-state`} full-span>
    <view className="ui-paged-list-state" style={viewportHeight > 0 ? { minHeight: `${viewportHeight}px` } : undefined}>
      {state.error ? state.errorContent !== undefined
            ? typeof state.errorContent === 'function' ? state.errorContent(state.retry) : state.errorContent
            : <Empty icon="info-circle" tip={typeof state.error === 'string' ? state.error : state.localeText('list.failed')} bottom={<Button label={state.localeText('list.retry')} variant="plain" size="small" onTap={state.retry}/>} {...state.errorProps}/>
            : state.emptyContent !== undefined ? state.emptyContent : <Empty tip={state.localeText('list.empty')} {...state.emptyProps}/>}
    </view>
  </list-item> : state.children;
    const visualState = { ...state, children: content };
    const header = state.secondFloorReady ? state.secondFloor?.readyHeader ?? <RefreshHeader state={state}/>
        : typeof state.refreshHeader === 'function' ? state.refreshHeader(state.refreshState) : state.refreshHeader ?? <RefreshHeader state={state}/>;
    const footer = state.empty || state.error ? null : state.footer !== undefined ? state.footer : state.refreshing || !state.loadMoreEnabled ? null : !state.hasMore && state.noMoreDataFooter ? state.noMoreDataFooter : state.hasMore && state.loadMoreFooter ? state.loadMoreFooter : (<list-item key={`${state.listId}-footer`} item-key={`${state.listId}-footer`} full-span estimated-main-axis-size-px={48}>
      {state.renderFooter ? state.renderFooter(state.loadState, state.loadState === 'error' ? state.retry : state.loadMore) : <DefaultFooter state={state}/>}
    </list-item>);
    return <PagedListItemContext.Provider value={{ scene: state.exposureScene ?? state.listId, onAppear: state.onItemAppear, onDisappear: state.onItemDisappear }}><DataListBody id={`${state.listId}-body`} className={`data-list-body ui-paged-list ${state.className ?? ''}`} flatten={false} style={{ ...(state.listMaxSize ? state.scrollOrientation === 'vertical' ? { flex: 0, height: `${state.listMaxSize}px` } : { width: `${state.listMaxSize}px` } : {}), ...state.style }} bindlayoutchange={event => {
        'background only';
        const height = event.detail?.height ?? event.params?.height;
        if (Number.isFinite(height) && height > 0)
            setViewportHeight(height);
    }}>
    {state.backend === 'native' ? state.refreshMode === 'mts' ? <MtsPagedList state={visualState} header={header} footer={footer}/> : <NativeList state={visualState} header={header} footer={footer}/> : <LegacyPagedList state={visualState} header={header} footer={footer}/>}
    {state.secondFloor ? (<Transition show={state.secondFloorOpen} name="slide-down" lazyRender className="ui-paged-list-second-floor">
        <SecondFloorContent render={state.secondFloor.render} close={state.closeSecondFloor}/>
      </Transition>) : null}
  </DataListBody></PagedListItemContext.Provider>;
}
function SecondFloorContent({ render, close }) {
    return <>{render({ close })}</>;
}
function LegacyPagedList({ state, header, footer }) {
    const inner = useRef(null), latest = useRef(state);
    latest.current = state;
    const browser = typeof SystemInfo !== 'undefined' && ['web', 'web-ssr'].includes(String(SystemInfo.platform).toLowerCase());
    useImperativeHandle(state.listRef, () => ({
        startRefresh: () => {
            'background only';
            inner.current?.startRefresh();
        },
        finishRefresh: () => {
            'background only';
            inner.current?.finishRefresh();
        },
        openSecondFloor: () => {
            'background only';
            latest.current.openSecondFloor();
        },
        closeSecondFloor: () => {
            'background only';
            latest.current.closeSecondFloor();
        },
        scrollTo: (...args) => {
            'background only';
            inner.current?.scrollTo(...args);
        },
        // 上游实现的两个ID实参顺序与d.ts相反，这里按公开类型适配。
        scrollIntoID: (animated, alignTo, listItemID, id, index, offset, success, fail) => {
            'background only';
            inner.current?.scrollIntoID(animated, alignTo, id, listItemID, index, offset, success, fail);
        },
        autoScroll: (...args) => {
            'background only';
            inner.current?.autoScroll(...args);
        },
        getVisibleCells: (...args) => {
            'background only';
            inner.current?.getVisibleCells(...args);
        },
        changeHasMoreStatus: value => {
            'background only';
            latest.current.changeHasMoreStatus(value);
            inner.current?.changeHasMoreStatus(value);
        },
    }), []);
    return <FeedList listId={state.listId} ref={inner} listType={state.listType} spanCount={state.spanCount} scrollOrientation={state.scrollOrientation} useRefactorList={state.useRefactorList} bounces={state.bounces} style={{ ...state.listStyle, zIndex: 0 }} {...pagedListPlatformOptions(state)} preloadBufferCount={state.preloadBufferCount} mainAxisGap={state.mainAxisGap} crossAxisGap={state.crossAxisGap} stickyOffset={state.stickyOffset} initialScrollIndex={state.initialScrollIndex} enableScroll={state.enableScroll} enableScrollBar={state.enableScrollBar} lowerThresholdItemCount={state.lowerThresholdItemCount} upperThresholdItemCount={state.upperThresholdItemCount} scrollEventThrottle={state.scrollEventThrottle} showVisibleItemInfoInScrollEvent={state.showVisibleItemInfoInScrollEvent} listProps={{ ...pagedListAttributes(state), bindscroll: state.scroll, bindscrolltoupper: state.scrollToUpper, bindscrolltolower: state.reachBottom, bindscrollstatechange: state.scrollStateChange, bindlayoutcomplete: state.layoutComplete }} onScroll={event => state.scroll(event)} onScrollToUpper={event => state.scrollToUpper(event)} onScrollStateChange={state.scrollStateChange} {...{ 'main-thread:onScroll': state['main-thread:onScroll'], 'main-thread:onScrollEnd': state['main-thread:onScrollEnd'],
        'main-thread:onLayoutChange': state['main-thread:onLayoutChange'], 'main-thread:onLayoutComplete': state['main-thread:onLayoutComplete'],
        'main-thread:onTouchStart': state['main-thread:onTouchStart'], 'main-thread:onTouchMove': state['main-thread:onTouchMove'],
        'main-thread:onTouchEnd': state['main-thread:onTouchEnd'], 'main-thread:onTouchCancel': state['main-thread:onTouchCancel'], 'main-thread:gesture': state['main-thread:gesture'] }} debugLog={state.debugLog} enableRTL={state.enableRTL} bounceableOptions={state.refreshMode === 'mts' && !browser ? { ...state.bounceOptions, enableBounces: state.bounces, singleSidedBounce: state.bounceOptions?.singleSidedBounce ?? 'both', onScrollToBounces: state.onScrollToBounces } : false} refreshOptions={{ enableRefresh: state.refreshEnabled, mode: state.refreshMode === 'mts' && !browser ? 'hook' : 'native', headerContent: header,
            onStartRefresh: state.startRefresh, onRefreshOffsetChange: event => state.headerOffset(event.offset / (event.headerSize || 1), event.isDragging),
            onHeaderReleased: state.headerReleased,
            onRefreshStateChange: event => state.nativeRefreshState(event.state) }} onLayoutComplete={event => state.layoutComplete(event)} onScrollToLower={event => state.reachBottom(event)}>
      {state.children}{footer}
    </FeedList>;
}
/** 仅从已公开的属性生成原生配置，调用方无法覆盖内部刷新/分页事件。 */
export function pagedListAttributes(state) {
    const ios = typeof SystemInfo !== 'undefined' && String(SystemInfo.platform).toLowerCase() === 'ios';
    const raw = {};
    const reserved = new Set(['id', 'ref', 'children', 'style', 'bindscroll', 'bindscrolltolower', 'bindscrolltoupper', 'bindscrollstatechange', 'bindlayoutcomplete']);
    for (const [key, value] of Object.entries(state.listProps ?? {}))
        if (!reserved.has(key) && !key.startsWith('main-thread:'))
            raw[key] = value;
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
function pagedListObserverBindings(state) {
    const map = { onTouchStart: 'bindtouchstart', onTouchMove: 'bindtouchmove', onTouchEnd: 'bindtouchend', onTouchCancel: 'bindtouchcancel',
        onTap: 'bindtap', onLongPress: 'bindlongpress', catchTouchStart: 'catchtouchstart', catchTouchMove: 'catchtouchmove',
        catchTouchEnd: 'catchtouchend', catchTouchCancel: 'catchtouchcancel', catchLongPress: 'catchlongpress',
        onUIAppear: 'binduiappear', onUIDisappear: 'binduidisappear', onLayoutChange: 'bindlayoutchange', onWheel: 'bindwheel', onSnapToItem: 'bindsnap' };
    const result = {};
    for (const [publicName, nativeName] of Object.entries(map)) {
        const callback = state[publicName];
        const raw = state.listProps?.[nativeName];
        if (callback || raw)
            result[nativeName] = event => {
                'background only';
                raw?.(event);
                callback?.(event);
            };
    }
    return result;
}
function pagedListPlatformOptions(state) {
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
function NativeList({ state, header, footer }) {
    const refresh = useRef(null), list = useRef(null);
    const latest = useRef(state);
    latest.current = state;
    const programmatic = useRef(false);
    const controls = usePagedListHandle(state, list);
    const mainScroll = state['main-thread:onScroll'], mainOffset = state['main-thread:onRefreshOffsetChange'];
    const mainLayout = state['main-thread:onLayoutComplete'], mainEnd = state['main-thread:onScrollEnd'];
    const mainResize = controls.onLayoutComplete, mainSizeChanged = controls.onLayoutChange, mainLayoutChanged = state['main-thread:onLayoutChange'];
    const headerSize = state.refreshThreshold;
    const invokeRefresh = (method) => {
        'background only';
        refresh.current?.invoke({ method }).exec();
    };
    useImperativeHandle(state.listRef, () => ({
        ...controls.methods,
        startRefresh: () => {
            'background only';
            const current = latest.current;
            if (!current.refreshEnabled || current.loading || current.refreshing || current.pending.current && current.refreshState !== 'success' && current.refreshState !== 'error')
                return;
            programmatic.current = true;
            controls.methods.scrollTo(false, 'top', 0, 0);
            current.startRefresh();
            invokeRefresh('autoStartRefresh');
        },
        finishRefresh: () => {
            'background only';
            invokeRefresh('finishRefresh');
        },
        openSecondFloor: () => {
            'background only';
            latest.current.openSecondFloor();
        },
        closeSecondFloor: () => {
            'background only';
            latest.current.closeSecondFloor();
        },
    }), []);
    return <refresh id={`${state.listId}-refresh`} ref={refresh} className={`ui-paged-list-refresh${state.refreshInteracted ? ' ui-paged-list-refresh-interacted' : ''}`} enable-refresh={state.refreshEnabled} bindstartrefresh={event => {
            'background only';
            // 手动方法直接启动状态机；原生稍后送达的同一次事件只负责呈现刷新头。
            if (!event.detail.isManual && programmatic.current) {
                programmatic.current = false;
                return;
            }
            programmatic.current = false;
            latest.current.startRefresh();
        }} bindheaderoffset={event => state.headerOffset(event.detail.offsetPercent, event.detail.isDragging)} main-thread:bindheaderoffset={(event) => {
            'main thread';
            const info = event.detail ?? event.params;
            if (!info)
                return;
            mainOffset?.({ offset: info.offsetPercent * headerSize, percent: info.offsetPercent, headerSize, isDragging: info.isDragging });
        }} {...{ bindheaderreleased: state.headerReleased }} bindrefreshstatechange={event => state.nativeRefreshState(event.detail.state)}>
    <refresh-header className="ui-paged-list-refresh-header" style={{ height: `${state.refreshThreshold}px` }}>{header}</refresh-header>
    <list {...pagedListAttributes(state)} id={state.listId} ref={list} className="ui-paged-list-native" style={{ ...state.listStyle, zIndex: 0 }} bounces={state.bounces} update-animation="none" main-thread:gesture={state['main-thread:gesture']} main-thread:bindscroll={mainScroll} bindscroll={state.scroll} bindscrollstatechange={state.scrollStateChange} bindscrolltoupper={state.scrollToUpper} main-thread:bindtouchstart={state['main-thread:onTouchStart']} main-thread:bindtouchmove={state['main-thread:onTouchMove']} main-thread:bindtouchend={state['main-thread:onTouchEnd']} main-thread:bindtouchcancel={state['main-thread:onTouchCancel']} main-thread:bindlayoutchange={event => {
        'main thread';
        mainSizeChanged(event);
        mainLayoutChanged?.(event);
    }} main-thread:bindscrollstatechange={(event) => {
        'main thread';
        if ((event.detail ?? event.params)?.state === 1)
            mainEnd?.(event);
    }} main-thread:bindlayoutcomplete={(event) => {
        'main thread';
        mainResize(event);
        mainLayout?.(event);
    }} bindlayoutcomplete={state.layoutComplete} bindscrolltolower={state.reachBottom}>
      {state.children}{footer}
    </list>
  </refresh>;
}
function RefreshHeader({ state }) {
    const { localeText: t, refreshState: phase } = state;
    const text = state.secondFloorReady ? t('list.releaseSecondFloor') : phase === 'refreshing' ? state.refreshingText ?? t('list.refreshing') : phase === 'success' ? state.refreshCompleteText ?? t('list.refreshComplete')
        : phase === 'error' ? state.refreshErrorText ?? state.refreshFailure ?? t('list.refreshFailed') : phase === 'ready' ? state.releaseText ?? t('list.release') : state.pullingText ?? t('list.pull');
    return <view className="native-refresh-header" style={{ height: `${state.refreshThreshold}px` }}>
    {phase === 'success' || phase === 'error' ? <Icon name={phase === 'success' ? 'check' : 'exclamation-circle'} size={20} color="var(--cso-ui-text-muted)"/> : <Loading className="native-refresh-spinner" spinnerClassName={phase === 'refreshing' ? '' : 'native-refresh-idle'} size={24} color="var(--cso-ui-text-muted)"/>}
    <text className="native-refresh-label">{text}</text>
  </view>;
}
function DefaultFooter({ state }) {
    const { localeText: t, loadState } = state;
    if (loadState === 'idle')
        return <view className="ui-paged-list-idle" bindtap={state.loadMore} accessibility-element accessibility-traits="button" accessibility-label={state.loadMoreText ?? t('list.loadMore')}>
    <text className="ui-paged-list-footer-text">{state.loadMoreText ?? t('list.loadMore')}</text>
  </view>;
    return <Loadmore state={loadState} loadingText={state.loadingText ?? t('list.loading')} finishedText={state.finishedText ?? t('list.finished')} errorText={state.errorText ?? (typeof state.loadMoreError === 'string' ? state.loadMoreError : t('loadmore.failed'))} onReload={state.retry}/>;
}
