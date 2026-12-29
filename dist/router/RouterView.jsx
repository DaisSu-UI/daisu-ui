import { runOnBackground, runOnMainThread, useEffect, useImperativeHandle, useMainThreadRef, useRef, useState } from '@lynx-js/react';
import { RouterProvider, RouteContext, MatchContext, RouteScreen, useRouterSnapshot } from "./hooks.jsx";
import './router.css';
import { useConfigProvider } from '../configContext.js';
import { sampleSwipe, shouldFinishBack, swipeVelocity } from './swipe.js' with { runtime: 'shared' };
export { shouldFinishBack };
/** Retains covered pages and unmounts only entries actually removed from the stack. */
export function RouterView({ router, renderRoute, controllerRef, onExit, canSwipeBack = () => true, sceneClassName = () => '', viewportWidth, platform, systemGestureInsetLeft = 0 }) {
    const { environment } = useConfigProvider();
    const snapshot = useRouterSnapshot(router);
    const entries = snapshot.entries;
    const currentRoute = entries[entries.length - 1].route;
    const timer = useRef(null);
    const drag = useRef(null);
    const nativeDrag = useMainThreadRef(null);
    const nativeLocked = useRef(false);
    const nativeSettling = useMainThreadRef(false);
    const nativeTop = useMainThreadRef(null);
    const nativePrevious = useMainThreadRef(null);
    const nativeFrame = useMainThreadRef(null);
    const settling = useRef(false);
    const suppressedSceneKey = useRef();
    const topSceneKey = entries[entries.length - 1].key;
    const [swipe, setSwipe] = useState({ x: 0, settling: false });
    const activeSwipe = swipe.sceneKey === topSceneKey;
    useEffect(() => {
        if (suppressedSceneKey.current === topSceneKey)
            return;
        suppressedSceneKey.current = undefined;
        if (nativeLocked.current) {
            nativeLocked.current = false;
            void runOnMainThread(resetNativeSwipe)(false);
        }
    }, [topSceneKey]);
    const localController = useRef(null);
    useImperativeHandle(controllerRef || localController, () => ({
        back() {
            'background only';
            if (settling.current || nativeLocked.current || drag.current?.locked)
                return;
            if (router.routes.length <= 1)
                onExit?.();
            else
                void router.back();
        },
        isBusy() {
            'background only';
            return settling.current || nativeLocked.current || Boolean(drag.current?.locked);
        },
    }), [router, onExit]);
    useEffect(() => () => { if (timer.current)
        clearTimeout(timer.current); }, []);
    const width = viewportWidth || environment.viewportWidth || 375;
    const nativeSwipe = platform?.toLowerCase() === 'ios';
    function resetNativeSwipe(committed) {
        'main thread';
        const frame = nativeFrame.current;
        nativeDrag.current = null;
        nativeSettling.current = false;
        nativeFrame.current = null;
        if (!frame)
            return;
        frame.top.setStyleProperties({
            'animation-name': '',
            transform: 'translateX(0px)',
            'transition-duration': '0ms',
        });
        frame.previous?.setStyleProperties({
            visibility: committed ? 'visible' : 'hidden',
            transform: 'translateX(0px)',
            'transition-duration': '0ms',
        });
    }
    // A fold/rotation changes the gesture distance basis; abandon an in-flight
    // swipe rather than completing navigation using an obsolete width.
    useEffect(() => {
        drag.current = null;
        nativeLocked.current = false;
        if (nativeSwipe)
            void runOnMainThread(resetNativeSwipe)(false);
        settling.current = false;
        if (timer.current)
            clearTimeout(timer.current);
        setSwipe({ x: 0, settling: false });
    }, [width, nativeSwipe]);
    const insetGesture = platform !== 'iOS' && platform !== 'ios';
    const gestureLeft = insetGesture ? Math.max(40, systemGestureInsetLeft + 16) : 0;
    const gestureWidth = insetGesture ? 32 : 24;
    const finishSwipe = (complete, fromNative = false) => {
        'background only';
        if (fromNative ? !nativeLocked.current : !drag.current?.locked) {
            if (fromNative)
                void runOnMainThread(resetNativeSwipe)(false);
            else
                drag.current = null;
            return;
        }
        drag.current = null;
        nativeLocked.current = false;
        settling.current = true;
        const sceneKey = topSceneKey;
        const resetSwipe = (committed = false) => {
            'background only';
            settling.current = false;
            timer.current = null;
            if (fromNative)
                void runOnMainThread(resetNativeSwipe)(committed);
            setSwipe({ x: 0, settling: false });
        };
        setSwipe({ x: complete ? width : 0, settling: true, sceneKey });
        timer.current = setTimeout(async () => {
            'background only';
            if (!complete) {
                resetSwipe();
                return;
            }
            // Keep the departing scene offscreen until the guarded navigation commits.
            // Both snapshots of the destination must skip the CSS entry animation.
            suppressedSceneKey.current = entries[entries.length - 2]?.key;
            const committed = await router.back();
            if (!settling.current)
                return;
            if (committed) {
                resetSwipe(true);
                return;
            }
            suppressedSceneKey.current = topSceneKey;
            if (fromNative)
                void runOnMainThread(paintNativeSwipe)(0, true);
            setSwipe({ x: 0, settling: true, sceneKey });
            timer.current = setTimeout(resetSwipe, 240);
        }, 240);
    };
    const startSwipe = (event) => {
        'background only';
        if (entries.length < 2 || settling.current)
            return;
        const point = event.touches[0];
        if (!point || event.touches.length !== 1 || point.clientX < gestureLeft || point.clientX > gestureLeft + gestureWidth)
            return;
        if (!canSwipeBack(currentRoute))
            return;
        drag.current = { x: point.clientX, y: point.clientY, lastX: point.clientX, lastTime: Date.now(), velocity: 0, locked: false };
    };
    const moveSwipe = (event) => {
        'background only';
        const state = drag.current;
        if (!state)
            return;
        if (event.touches.length !== 1) {
            finishSwipe(false);
            return;
        }
        const point = event.touches[0];
        const sample = sampleSwipe(state, point.clientX, point.clientY, Date.now());
        if (sample === 'cancel') {
            drag.current = null;
            return;
        }
        if (sample === undefined)
            return;
        suppressedSceneKey.current = topSceneKey;
        setSwipe({ x: Math.min(width, sample), settling: false, sceneKey: topSceneKey });
    };
    const endSwipe = () => {
        'background only';
        const state = drag.current;
        if (!state)
            return;
        finishSwipe(shouldFinishBack(Math.max(0, state.lastX - state.x), width, swipeVelocity(state, Date.now())));
    };
    function beginNativeSwipe(sceneKey) {
        'background only';
        if (router.snapshot.entries.at(-1)?.key !== sceneKey)
            return;
        nativeLocked.current = true;
        suppressedSceneKey.current = sceneKey;
    }
    function paintNativeSwipe(x, animate) {
        'main thread';
        const frame = nativeFrame.current;
        if (!frame)
            return;
        const duration = animate ? '240ms' : '0ms';
        frame.top.setStyleProperties({
            'animation-name': 'none',
            'transition-duration': duration,
            transform: `translateX(${x}px)`,
        });
        frame.previous?.setStyleProperties({
            visibility: 'visible',
            'transition-duration': duration,
            transform: `translateX(${(x - width) * 0.25}px)`,
        });
    }
    function nativeStart(event) {
        'main thread';
        const point = event.touches[0];
        if (nativeSettling.current || !point || event.touches.length !== 1 ||
            point.clientX < gestureLeft || point.clientX > gestureLeft + gestureWidth)
            return;
        nativeDrag.current = { x: point.clientX, y: point.clientY, lastX: point.clientX, lastTime: Date.now(), velocity: 0, locked: false };
    }
    function nativeFinish(cancelled) {
        'main thread';
        const state = nativeDrag.current;
        nativeDrag.current = null;
        if (!state?.locked)
            return;
        const distance = Math.max(0, state.lastX - state.x);
        const velocity = swipeVelocity(state, Date.now());
        const complete = !cancelled && shouldFinishBack(distance, width, velocity);
        nativeSettling.current = true;
        paintNativeSwipe(complete ? width : 0, true);
        runOnBackground(finishSwipe)(complete, true);
    }
    function nativeMove(event) {
        'main thread';
        const state = nativeDrag.current;
        if (!state)
            return;
        const point = event.touches[0];
        if (!point || event.touches.length !== 1) {
            nativeFinish(true);
            return;
        }
        const wasLocked = state.locked;
        const sample = sampleSwipe(state, point.clientX, point.clientY, Date.now());
        if (sample === 'cancel') {
            nativeDrag.current = null;
            return;
        }
        if (sample === undefined)
            return;
        if (!wasLocked) {
            const top = nativeTop.current;
            if (!top) {
                nativeDrag.current = null;
                return;
            }
            nativeFrame.current = { top, previous: nativePrevious.current };
            runOnBackground(beginNativeSwipe)(topSceneKey);
        }
        paintNativeSwipe(Math.min(width, sample), false);
    }
    return <RouterProvider router={router}>
    {entries.map((entry, index) => {
            const top = index === entries.length - 1;
            const previous = index === entries.length - 2;
            const x = activeSwipe ? top ? swipe.x : previous ? -width * 0.25 + swipe.x * 0.25 : 0 : 0;
            return <RouteContext.Provider key={entry.key} value={entry.route}>
        <view className={`route-scene ${sceneClassName(entry.route)} ${top && !activeSwipe && suppressedSceneKey.current !== entry.key ? `route-${snapshot.direction}` : ''}`} main-thread:ref={nativeSwipe ? top ? nativeTop : previous ? nativePrevious : undefined : undefined} {...(top && entries.length > 1 && canSwipeBack(currentRoute) ? nativeSwipe ? {
                'main-thread:bindtouchstart': nativeStart,
                'main-thread:bindtouchmove': nativeMove,
                'main-thread:bindtouchend': () => {
                    'main thread';
                    nativeFinish(false);
                },
                'main-thread:bindtouchcancel': () => {
                    'main thread';
                    nativeFinish(true);
                },
            } : {
                bindtouchstart: startSwipe,
                bindtouchmove: moveSwipe,
                bindtouchend: endSwipe,
                bindtouchcancel: () => finishSwipe(false),
            } : {})} style={{ visibility: top || previous && activeSwipe ? 'visible' : 'hidden', transform: `translateX(${x}px)`, transitionProperty: 'transform', transitionDuration: activeSwipe && swipe.settling ? '240ms' : '0ms', transitionTimingFunction: 'cubic-bezier(.22,1,.36,1)', zIndex: index }}>
          <MatchContext.Provider value={entry.matches}>{renderRoute ? renderRoute(entry.route) : <RouteScreen />}</MatchContext.Provider>
        </view>
      </RouteContext.Provider>;
        })}
  </RouterProvider>;
}
