import { runOnBackground, runOnMainThread, useEffect, useImperativeHandle, useMainThreadRef, useRef } from '@lynx-js/react';
import { Gesture, NativeGesture, useGesture } from '@lynx-js/gesture-runtime';
import { pagedListAttributes } from "./PagedList.jsx";
import { usePagedListHandle } from './usePagedListHandle.js';
import { pagedListCanClaim, pagedListPullOffset, pagedListReboundProgress, pagedListFlingOffset } from './pagedListMotionModel.js' with { runtime: 'shared' };
/** Daisu 自有 MTS 驱动。只拦截列表边缘同轴拖动，不切换 enable-scroll，不拦截普通点击。 */
export function MtsPagedList({ state, header, footer }) {
    const list = useRef(null), latest = useRef(state);
    latest.current = state;
    const browser = typeof SystemInfo !== 'undefined' && ['web', 'web-ssr'].includes(String(SystemInfo.platform).toLowerCase());
    const finite = (value, fallback, min, max) => Number.isFinite(value) ? Math.max(min, Math.min(max, value)) : fallback;
    const standardMaximum = finite(state.bounceOptions?.maxPullDistance, Math.max(180, state.refreshThreshold * 3), state.refreshThreshold * 1.1, 1000);
    const floorThreshold = state.secondFloorThreshold || 0;
    const config = { vertical: state.scrollOrientation === 'vertical', enabled: state.enableScroll && !state.secondFloorOpen,
        refresh: state.refreshEnabled, busy: state.refreshing || state.loading, bounce: state.bounces && state.scrollPropagationBehavior !== 'propagate',
        rtl: !!state.enableRTL && state.scrollOrientation === 'horizontal', always: state.bounceOptions?.alwaysBouncing ?? state.refreshEnabled,
        fling: state.bounceOptions?.enableBounceEventInFling !== false, useRaf: state.bounceOptions?.validAnimationVersion !== false,
        upperTrigger: finite(state.bounceOptions?.startBounceTriggerDistance, 0, 0, 10000), lowerTrigger: finite(state.bounceOptions?.endBounceTriggerDistance, 0, 0, 10000),
        sides: state.bounceOptions?.singleSidedBounce ?? 'both', threshold: state.refreshThreshold,
        damping: finite(state.bounceOptions?.damping, .55, .1, 1),
        floorThreshold,
        maximum: Math.max(standardMaximum, floorThreshold * 1.5),
        duration: finite(state.bounceOptions?.reboundDuration, 280, 0, 2000),
        easing: state.bounceOptions?.reboundEasing ?? 'spring',
        scrollThrottle: state.scrollEventThrottle, offsetThrottle: finite(state.refreshOffsetThrottle, 100, 0, 5000),
        offsetObserved: !!state.onRefreshOffsetChange, scrollObserved: !!(state.onScroll || state.listProps?.bindscroll) };
    const driver = useMainThreadRef({ config, mounted: true, list: null,
        header: null, lower: null, offset: 0, held: false, owned: false, touching: false,
        startX: 0, startY: 0, previousX: 0, previousY: 0, origin: 0, base: 0,
        position: state.initialScrollIndex ? Infinity : 0, content: 0, viewport: (state.scrollOrientation === 'horizontal' ? state.bounceOptions?.estimatedWidth : state.bounceOptions?.estimatedHeight) ?? 0,
        frame: undefined, frameRaf: true, from: 0, to: 0, started: 0,
        kind: 'rebound', velocity: 0, dragAt: 0, dragVelocity: 0,
        scrollAt: -Infinity, scrollVelocity: 0, scrollState: 0, ignoreFlingUntil: 0, bounceNotified: false, automatic: false,
        phase: -1, offsetNotified: -Infinity, scrollNotified: -Infinity,
        manager: null,
        intercepted: null,
        lastTouch: -Infinity, mouse: false, });
    const onMainOffset = state['main-thread:onRefreshOffsetChange'], onMainScroll = state['main-thread:onScroll'];
    const mainLayout = state['main-thread:onLayoutChange'], mainComplete = state['main-thread:onLayoutComplete'], mainEnd = state['main-thread:onScrollEnd'];
    const mainTouchStart = state['main-thread:onTouchStart'], mainTouchMove = state['main-thread:onTouchMove'], mainTouchEnd = state['main-thread:onTouchEnd'], mainTouchCancel = state['main-thread:onTouchCancel'];
    const reportOffset = (offset, floorReady) => {
        'background only';
        latest.current.headerOffset(offset.percent, offset.isDragging, floorReady);
    };
    const reportScroll = (detail) => {
        'background only';
        latest.current.scroll({ type: 'scroll', detail });
    };
    const bounced = (direction, source) => {
        'background only';
        if (latest.current.debugLog)
            console.info('[PagedList] bounce', direction, source);
        latest.current.onScrollToBounces?.({ direction, source });
    };
    const request = () => {
        'background only';
        latest.current.startRefresh();
        // 手势开始后若后台已进入其他请求，刷新可能被拒绝，不能让头部永久停留。
        if (!latest.current.pending.current)
            runOnMainThread(finishMotion)();
    };
    const released = (info) => {
        'background only';
        latest.current.onHeaderReleased?.(info);
    };
    const enterSecondFloor = () => {
        'background only';
        latest.current.openSecondFloor();
    };
    function stop() {
        'main thread';
        const s = driver.current;
        if (s.frame !== undefined) {
            if (s.frameRaf)
                cancelAnimationFrame(s.frame);
            else
                clearTimeout(s.frame);
        }
        s.frame = undefined;
    }
    function paint(offset, dragging) {
        'main thread';
        const s = driver.current;
        if (!s.mounted)
            return;
        offset = Math.max(-s.config.maximum, Math.min(s.config.maximum, offset));
        s.offset = offset;
        const visual = s.config.rtl ? -offset : offset;
        const transform = s.config.vertical ? `translateY(${visual}px)` : `translateX(${visual}px)`;
        s.list?.setStyleProperty('transform', transform);
        s.header?.setStyleProperty('transform', transform);
        s.lower?.setStyleProperty('transform', transform);
        if (!s.config.vertical)
            return;
        const percent = Math.max(0, offset) / s.config.threshold;
        const info = { offset: Math.max(0, offset), percent, headerSize: s.config.threshold, isDragging: dragging };
        onMainOffset?.(info);
        const floorReady = dragging && s.config.floorThreshold > 0 && offset >= s.config.floorThreshold;
        const phase = floorReady ? 3 : dragging && percent > 0 ? percent >= 1 ? 2 : 1 : 0;
        const now = Date.now();
        if (phase !== s.phase || s.config.offsetObserved && now - s.offsetNotified >= s.config.offsetThrottle) {
            s.phase = phase;
            s.offsetNotified = now;
            runOnBackground(reportOffset)(info, floorReady);
        }
    }
    function notifyBounce(source) {
        'main thread';
        const s = driver.current;
        const trigger = s.offset >= 0 ? s.config.upperTrigger : s.config.lowerTrigger;
        const side = s.offset >= 0 ? 'upper' : 'lower';
        if (s.config.bounce && (s.config.sides === 'both' || s.config.sides === side) && !s.bounceNotified && Math.abs(s.offset) > trigger + .1) {
            s.bounceNotified = true;
            runOnBackground(bounced)(s.offset > 0 ? 'upper' : 'lower', source);
        }
    }
    function schedule() {
        'main thread';
        // 普通局部函数留在 MTS 运行时内，避免 schedule → tick → settle 的跨线程循环捕获。
        // 浏览器 RAF / timer 必须接收实际函数，不能接收序列化的 worklet 引用。
        function tick() {
            const s = driver.current;
            s.frame = undefined;
            if (!s.mounted || s.touching)
                return;
            if (s.kind === 'fling') {
                const elapsed = Date.now() - s.started;
                paint(pagedListFlingOffset(s.from, s.velocity, elapsed, s.config.maximum), false);
                notifyBounce('fling');
                if (elapsed >= 400 || Math.abs(s.velocity * Math.pow(.98, elapsed)) < .02 || Math.abs(s.offset) >= s.config.maximum) {
                    s.kind = 'rebound';
                    s.from = s.offset;
                    s.to = 0;
                    s.started = Date.now();
                }
            }
            if (s.kind === 'rebound') {
                const progress = s.config.duration ? Math.min(1, (Date.now() - s.started) / s.config.duration) : 1;
                paint(s.from + (s.to - s.from) * pagedListReboundProgress(progress, s.config.easing), false);
                if (progress >= 1)
                    return;
            }
            queue();
        }
        function queue() {
            const s = driver.current;
            s.frameRaf = s.config.useRaf;
            s.frame = s.frameRaf ? requestAnimationFrame(tick) : setTimeout(tick, 8);
        }
        queue();
    }
    function settle(target) {
        'main thread';
        const s = driver.current;
        stop();
        s.kind = 'rebound';
        s.from = s.offset;
        s.to = target;
        s.started = Date.now();
        if (!s.config.duration || Math.abs(s.offset - target) < .1)
            paint(target, false);
        else
            schedule();
    }
    function fling(velocity) {
        'main thread';
        const s = driver.current;
        stop();
        s.kind = 'fling';
        s.velocity = Math.max(-4, Math.min(4, velocity));
        s.from = s.offset;
        s.started = Date.now();
        s.bounceNotified = false;
        schedule();
    }
    function metrics(info, scrolling) {
        'main thread';
        const s = driver.current, previous = s.position, now = Date.now();
        const position = s.config.vertical ? info.scrollTop : s.config.rtl ? Math.abs(info.scrollLeft) : info.scrollLeft;
        const delta = position - previous, elapsed = now - s.scrollAt;
        if (scrolling && Number.isFinite(elapsed) && elapsed > 0 && Number.isFinite(delta) && delta !== 0)
            s.scrollVelocity = delta / elapsed;
        s.position = position;
        s.content = s.config.vertical ? info.scrollHeight : info.scrollWidth;
        s.viewport = (s.config.vertical ? info.listHeight : info.listWidth) || s.viewport;
        if (!scrolling)
            return;
        s.scrollAt = now;
        const end = Math.max(0, s.content - s.viewport), sides = s.config.sides;
        const upper = position <= 1 && previous > 1 && s.scrollVelocity < -.05 && (sides === 'upper' || sides === 'both');
        const lower = position >= end - 1 && previous < end - 1 && s.scrollVelocity > .05 && (sides === 'lower' || sides === 'both');
        if ((upper || lower) && !s.touching && !s.held && !s.automatic && s.frame === undefined && s.config.enabled && s.config.bounce && s.config.fling
            && !s.config.busy && s.scrollState !== 2 && s.scrollState !== 4 && now >= s.ignoreFlingUntil)
            fling(-s.scrollVelocity);
    }
    const gesture = useGesture(NativeGesture);
    function beginAt(x, y) {
        'main thread';
        const s = driver.current;
        if (!s.mounted || !s.config.enabled)
            return;
        stop();
        s.touching = true;
        s.owned = false;
        s.intercepted = null;
        s.automatic = false;
        s.startX = s.previousX = x;
        s.startY = s.previousY = y;
        s.base = s.offset;
        s.dragAt = Date.now();
        s.dragVelocity = 0;
        s.bounceNotified = false;
    }
    function updateAt(x, y, manager) {
        'main thread';
        const s = driver.current;
        if (!s.mounted || !s.touching || !s.config.enabled) {
            manager?.interceptGesture(false);
            return;
        }
        s.manager = manager ?? null;
        const factor = s.config.rtl ? -1 : 1;
        const axis = s.config.vertical ? y : x * factor, previous = s.config.vertical ? s.previousY : s.previousX * factor;
        const cross = s.config.vertical ? x - s.startX : y - s.startY;
        const total = axis - (s.config.vertical ? s.startY : s.startX * factor);
        if (!s.owned && !s.config.busy && !s.held && pagedListCanClaim(total, cross, s.position, s.content, s.viewport, s.config.refresh, s.config.bounce, s.config.sides, s.config.always)) {
            s.owned = true;
            s.origin = previous;
            s.base = s.offset;
        }
        s.previousX = x;
        s.previousY = y;
        // 仲裁只在归属变化时通知原生，普通列表滚动不逐帧重复提交。
        if (manager && s.intercepted !== s.owned) {
            manager.interceptGesture(s.owned);
            s.intercepted = s.owned;
        }
        if (!s.owned)
            return;
        const distance = axis - s.origin;
        // 一次拖动只占用起始边缘，不把上边缘拖动变成下边缘拖动。
        const direction = s.base || (s.position <= 1 && total > 0 ? 1 : -1);
        const offset = pagedListPullOffset(distance, s.config.damping, s.config.maximum) + s.base;
        const now = Date.now(), next = direction > 0 ? Math.max(0, offset) : Math.min(0, offset);
        if (now > s.dragAt)
            s.dragVelocity = (next - s.offset) / (now - s.dragAt);
        s.dragAt = now;
        paint(next, true);
    }
    gesture.onBegin(event => {
        'main thread';
        beginAt(event.params.clientX, event.params.clientY);
    });
    gesture.onUpdate((event, manager) => {
        'main thread';
        updateAt(event.params.clientX, event.params.clientY, manager);
    });
    function end(cancelled, manager) {
        'main thread';
        const s = driver.current;
        s.touching = false;
        manager?.interceptGesture(false);
        s.manager = null;
        if (!s.mounted)
            return;
        if (!s.owned) {
            if (s.offset)
                settle(s.held ? s.config.threshold : 0);
            return;
        }
        s.owned = false;
        const info = { offset: Math.max(0, s.offset), percent: Math.max(0, s.offset) / s.config.threshold, headerSize: s.config.threshold, isDragging: false };
        if (!cancelled && s.config.refresh && s.offset > 0)
            runOnBackground(released)(info);
        if (!cancelled && s.config.refresh && !s.config.busy && !s.held && s.offset >= s.config.threshold) {
            if (s.config.floorThreshold > 0 && s.offset >= s.config.floorThreshold) {
                settle(0);
                runOnBackground(enterSecondFloor)();
                return;
            }
            s.held = true;
            runOnBackground(request)();
        }
        if (!cancelled)
            notifyBounce('drag');
        if (!cancelled && !s.held && s.config.bounce && Date.now() - s.dragAt < 100 && s.dragVelocity * s.offset > .1)
            fling(s.dragVelocity);
        else
            settle(s.held ? s.config.threshold : 0);
    }
    gesture.onEnd((_event, manager) => {
        'main thread';
        end(false, manager);
    });
    gesture.onTouchesCancel((_event, manager) => {
        'main thread';
        end(true, manager);
    });
    const composed = state['main-thread:gesture'] ? Gesture.Simultaneous(gesture, state['main-thread:gesture']) : gesture;
    const finishMotion = () => {
        'main thread';
        const s = driver.current;
        s.manager?.interceptGesture(false);
        s.manager = null;
        s.mouse = s.held = s.owned = s.touching = false;
        settle(0);
    };
    const activate = () => {
        'main thread';
        const s = driver.current;
        if (!s.mounted)
            return;
        s.held = true;
        s.touching = false;
        settle(s.config.threshold);
    };
    const controls = usePagedListHandle(state, list, automatic => {
        'background only';
        runOnMainThread(() => {
            'main thread';
            const s = driver.current;
            stop();
            s.automatic = automatic;
            s.ignoreFlingUntil = Date.now() + 500;
            s.scrollVelocity = 0;
            s.owned = s.held = false;
            s.manager?.interceptGesture(false);
            s.manager = null;
            paint(0, false);
        })();
    });
    const mainResize = controls.onLayoutComplete, mainSizeChanged = controls.onLayoutChange;
    useEffect(() => {
        runOnMainThread(() => {
            'main thread';
            const s = driver.current;
            const reset = !config.enabled || s.config.vertical !== config.vertical || s.config.rtl !== config.rtl;
            if (s.config.useRaf !== config.useRaf)
                stop();
            s.config = config;
            if (reset) {
                stop();
                s.manager?.interceptGesture(false);
                s.manager = null;
                s.mouse = s.held = s.owned = s.touching = false;
                paint(0, false);
            }
        })();
    }, [config.vertical, config.enabled, config.refresh, config.busy, config.bounce, config.sides, config.threshold, config.damping,
        config.maximum, config.floorThreshold, config.duration, config.easing, config.scrollThrottle, config.offsetThrottle, config.offsetObserved, config.scrollObserved,
        config.rtl, config.always, config.fling, config.useRaf, config.upperTrigger, config.lowerTrigger]);
    useEffect(() => () => {
        runOnMainThread(() => {
            'main thread';
            const s = driver.current;
            stop();
            s.mounted = false;
            s.mouse = s.held = s.owned = s.touching = false;
            s.manager?.interceptGesture(false);
            s.manager = null;
            s.list?.setStyleProperty('transform', 'translateY(0px)');
            s.header?.setStyleProperty('transform', 'translateY(0px)');
            s.lower?.setStyleProperty('transform', 'translateY(0px)');
            s.list = s.header = s.lower = null;
        })();
    }, []);
    useImperativeHandle(state.listRef, () => ({
        ...controls.methods,
        startRefresh: () => {
            'background only';
            const current = latest.current;
            if (!current.refreshEnabled || current.secondFloorOpen || current.loading || current.refreshing || current.pending.current && current.refreshState !== 'success' && current.refreshState !== 'error')
                return;
            controls.methods.scrollTo(false, 'top', 0, 0);
            current.startRefresh();
            if (current.pending.current)
                runOnMainThread(activate)();
        },
        finishRefresh: () => {
            'background only';
            runOnMainThread(finishMotion)();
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
    const vertical = state.scrollOrientation === 'vertical', rtl = !!state.enableRTL && !vertical;
    const upperContent = state.refreshEnabled ? header : state.bounceOptions?.upperBounceItem;
    const lowerContent = state.bounceOptions?.lowerBounceItem;
    return <view className="ui-paged-list-mts" flatten={false}>
    <list {...pagedListAttributes(state)} id={state.listId} ref={list} className="ui-paged-list-native ui-paged-list-mts-native" accessibility-elements-hidden={state.secondFloorOpen || undefined} style={{ ...state.listStyle, zIndex: 0, transform: 'translateY(0px)',
            ...(browser ? { overscrollBehavior: state.scrollPropagationBehavior === 'propagate' ? 'auto' : 'none' } : {}) }} bounces={false} update-animation="none" scroll-event-throttle={onMainScroll ? 16 : state.scrollEventThrottle} main-thread:gesture={browser ? undefined : composed} main-thread:bindtouchstart={browser ? event => {
            'main thread';
            mainTouchStart?.(event);
            const s = driver.current;
            s.lastTouch = Date.now();
            s.mouse = false;
            if (event.touches.length !== 1) {
                end(true);
                return;
            }
            beginAt(event.touches[0].clientX, event.touches[0].clientY);
        } : mainTouchStart} main-thread:bindtouchmove={browser ? event => {
            'main thread';
            mainTouchMove?.(event);
            if (event.touches.length !== 1) {
                end(true);
                return;
            }
            updateAt(event.touches[0].clientX, event.touches[0].clientY);
            if (driver.current.owned)
                event.stopPropagation();
        } : mainTouchMove} main-thread:bindtouchend={browser ? event => {
        'main thread';
        mainTouchEnd?.(event);
        end(false);
    } : mainTouchEnd} main-thread:bindtouchcancel={browser ? event => {
        'main thread';
        mainTouchCancel?.(event);
        end(true);
    } : mainTouchCancel} main-thread:bindmousedown={browser ? event => {
            'main thread';
            const s = driver.current;
            if (event.button !== 0 || Date.now() - s.lastTouch < 700)
                return;
            s.mouse = true;
            beginAt(event.clientX, event.clientY);
        } : undefined} main-thread:global-bindmousemove={browser ? event => {
            'main thread';
            const s = driver.current;
            if (!s.mouse)
                return;
            if (!(event.buttons & 1)) {
                s.mouse = false;
                end(true);
                return;
            }
            updateAt(event.clientX, event.clientY);
            if (s.owned)
                event.stopPropagation();
        } : undefined} main-thread:global-bindmouseup={browser ? () => {
            'main thread';
            if (driver.current.mouse) {
                driver.current.mouse = false;
                end(false);
            }
        } : undefined} main-thread:ref={node => {
        'main thread';
        driver.current.list = node;
    }} main-thread:bindlayoutchange={event => {
            'main thread';
            const s = driver.current, info = event.params ?? event.detail;
            s.viewport = (s.config.vertical ? info?.height : info?.width) ?? 0;
            mainSizeChanged(event);
            mainLayout?.(event);
        }} {...{ 'need-layout-complete-info': true }} main-thread:bindlayoutcomplete={(event) => {
            'main thread';
            const info = (event.params ?? event.detail)?.scrollInfo;
            if (info)
                metrics(info, false);
            mainResize(event);
            mainComplete?.(event);
        }} main-thread:bindscrollstatechange={(event) => {
            'main thread';
            driver.current.scrollState = (event.detail ?? event.params)?.state ?? 0;
            if (driver.current.scrollState === 1 && driver.current.automatic) {
                driver.current.automatic = false;
                driver.current.ignoreFlingUntil = Date.now() + 100;
            }
            if (driver.current.scrollState === 1)
                mainEnd?.(event);
        }} main-thread:bindscroll={(event) => {
            'main thread';
            const s = driver.current, info = event.detail ?? event.params;
            if (!info)
                return;
            metrics(info, true);
            onMainScroll?.(event);
            const now = Date.now();
            if (s.config.scrollObserved && now - s.scrollNotified >= s.config.scrollThrottle) {
                s.scrollNotified = now;
                runOnBackground(reportScroll)(info);
            }
        }} bindscrollstatechange={state.scrollStateChange} bindscrolltoupper={state.scrollToUpper} bindlayoutcomplete={state.layoutComplete} bindscrolltolower={state.reachBottom}>
      {state.children}{footer}
    </list>
    <view id={`${state.listId}-mts-header`} className="ui-paged-list-mts-header" flatten={false} user-interaction-enabled={!!(state.refreshHeader || !state.refreshEnabled && upperContent)} native-interaction-enabled={!!(state.refreshHeader || !state.refreshEnabled && upperContent)} style={{ top: vertical ? 'auto' : '0px', bottom: vertical ? '100%' : 'auto', left: vertical ? '0px' : rtl ? '100%' : 'auto', right: !vertical && !rtl ? '100%' : 'auto',
            width: vertical ? '100%' : state.bounceOptions?.estimatedWidth ? `${state.bounceOptions.estimatedWidth}px` : 'auto',
            height: vertical ? state.refreshEnabled ? `${state.refreshThreshold}px` : state.bounceOptions?.estimatedHeight ? `${state.bounceOptions.estimatedHeight}px` : 'auto' : '100%', transform: 'translateY(0px)' }} main-thread:ref={node => {
        'main thread';
        driver.current.header = node;
    }}>{upperContent}</view>
    <view className="ui-paged-list-mts-lower" flatten={false} user-interaction-enabled={!!lowerContent} native-interaction-enabled={!!lowerContent} style={{ top: vertical ? '100%' : '0px', left: vertical ? '0px' : rtl ? 'auto' : '100%', right: !vertical && rtl ? '100%' : 'auto',
            width: vertical ? '100%' : state.bounceOptions?.estimatedWidth ? `${state.bounceOptions.estimatedWidth}px` : 'auto',
            height: vertical ? state.bounceOptions?.estimatedHeight ? `${state.bounceOptions.estimatedHeight}px` : 'auto' : '100%', transform: 'translateY(0px)' }} main-thread:ref={node => {
        'main thread';
        driver.current.lower = node;
    }}>{lowerContent}</view>
  </view>;
}
