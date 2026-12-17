import { useEffect, useImperativeHandle, useRef, useState } from '@lynx-js/react';
import type { MutableRefObject, ReactNode } from '@lynx-js/react';
import type { TouchEvent } from '@lynx-js/types';
import type { AnyRoute } from '@tanstack/react-router';
import type { Router } from './core.js';
import { RouterProvider, RouteContext, MatchContext, RouteScreen, useRouterSnapshot } from './hooks.js';
import './router.css';
import { useConfigProvider } from '../configContext.js';

export type RouterViewController = { back(): void; isBusy(): boolean };
export type RouterViewProps<R, TTree extends AnyRoute = AnyRoute> = {
  router: Router<R, TTree>;
  renderRoute?(route: R): ReactNode;
  controllerRef?: MutableRefObject<RouterViewController | null>;
  onExit?(): void;
  canSwipeBack?(route: R): boolean;
  sceneClassName?(route: R): string;
  viewportWidth?: number;
  platform?: string;
  systemGestureInsetLeft?: number;
};

export function shouldFinishBack(distance: number, width: number, velocity: number) {
  return distance >= width * 0.35 || (distance >= 24 && velocity >= 0.55);
}

/** Retains covered pages and unmounts only entries actually removed from the stack. */
export function RouterView<R, TTree extends AnyRoute = AnyRoute>({ router, renderRoute, controllerRef, onExit, canSwipeBack = () => true,
  sceneClassName = () => '', viewportWidth, platform, systemGestureInsetLeft = 0 }: RouterViewProps<R, TTree>) {
  const { environment } = useConfigProvider();
  const snapshot = useRouterSnapshot(router);
  const entries = snapshot.entries;
  const currentRoute = entries[entries.length - 1]!.route;
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const drag = useRef<{ x: number; y: number; lastX: number; lastTime: number; velocity: number; locked: boolean } | null>(null);
  const settling = useRef(false);
  const suppressedSceneKey = useRef<string>();
  const topSceneKey = entries[entries.length - 1]!.key;
  const [swipe, setSwipe] = useState<{ x: number; settling: boolean; sceneKey?: string }>({ x: 0, settling: false });
  const activeSwipe = swipe.sceneKey === topSceneKey;
  useEffect(() => {
    if (suppressedSceneKey.current !== topSceneKey) suppressedSceneKey.current = undefined;
  }, [topSceneKey]);
  const localController = useRef<RouterViewController | null>(null);
  useImperativeHandle(controllerRef || localController, () => ({
    back() {
      'background only';
      if (settling.current || drag.current?.locked) return;
      if (router.routes.length <= 1) onExit?.();
      else void router.back();
    },
    isBusy() { 'background only'; return settling.current || Boolean(drag.current?.locked); },
  }), [router, onExit]);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);
  const width = viewportWidth || environment.viewportWidth || 375;
  // A fold/rotation changes the gesture distance basis; abandon an in-flight
  // swipe rather than completing navigation using an obsolete width.
  useEffect(() => {
    drag.current = null;
    settling.current = false;
    if (timer.current) clearTimeout(timer.current);
    setSwipe({ x: 0, settling: false });
  }, [width]);
  const insetGesture = platform !== 'iOS' && platform !== 'ios';
  const gestureLeft = insetGesture ? Math.max(40, systemGestureInsetLeft + 16) : 0;
  const gestureWidth = insetGesture ? 32 : 24;
  const finishSwipe = (complete: boolean) => {
    'background only';
    if (!drag.current?.locked) { drag.current = null; return; }
    drag.current = null;
    settling.current = true;
    const sceneKey = topSceneKey;
    const resetSwipe = () => {
      'background only';
      settling.current = false;
      timer.current = null;
      setSwipe({ x: 0, settling: false });
    };
    setSwipe({ x: complete ? width : 0, settling: true, sceneKey });
    timer.current = setTimeout(async () => {
      'background only';
      if (!complete) { resetSwipe(); return; }
      // Keep the departing scene offscreen until the guarded navigation commits.
      // Both snapshots of the destination must skip the CSS entry animation.
      suppressedSceneKey.current = entries[entries.length - 2]?.key;
      const committed = await router.back();
      if (!settling.current) return;
      if (committed) { resetSwipe(); return; }
      suppressedSceneKey.current = topSceneKey;
      setSwipe({ x: 0, settling: true, sceneKey });
      timer.current = setTimeout(resetSwipe, 240);
    }, 240);
  };
  const startSwipe = (event: TouchEvent) => {
    'background only';
    if (entries.length < 2 || settling.current) return;
    const point = event.touches[0];
    if (!point || event.touches.length !== 1 || point.clientX < gestureLeft || point.clientX > gestureLeft + gestureWidth) return;
    if (!canSwipeBack(currentRoute)) return;
    drag.current = { x: point.clientX, y: point.clientY, lastX: point.clientX, lastTime: Date.now(), velocity: 0, locked: false };
  };
  const moveSwipe = (event: TouchEvent) => {
    'background only';
    const state = drag.current;
    if (!state) return;
    if (event.touches.length !== 1) { finishSwipe(false); return; }
    const point = event.touches[0]!;
    const dx = point.clientX - state.x;
    const dy = point.clientY - state.y;
    if (!state.locked) {
      if (Math.abs(dy) > 8 && Math.abs(dy) >= Math.abs(dx) || dx < -8) { drag.current = null; return; }
      if (dx < 8 || dx <= Math.abs(dy)) return;
      state.locked = true;
      suppressedSceneKey.current = topSceneKey;
    }
    const now = Date.now();
    state.velocity = (point.clientX - state.lastX) / Math.max(1, now - state.lastTime);
    state.lastX = point.clientX; state.lastTime = now;
    setSwipe({ x: Math.min(width, Math.max(0, dx)), settling: false, sceneKey: topSceneKey });
  };
  const endSwipe = () => {
    'background only';
    const state = drag.current;
    if (!state) return;
    const velocity = Date.now() - state.lastTime < 100 ? state.velocity : 0;
    finishSwipe(shouldFinishBack(Math.max(0, state.lastX - state.x), width, velocity));
  };

  return <RouterProvider router={router}>
    {entries.map((entry, index) => {
      const top = index === entries.length - 1;
      const previous = index === entries.length - 2;
      const x = activeSwipe ? top ? swipe.x : previous ? -width * 0.25 + swipe.x * 0.25 : 0 : 0;
      return <RouteContext.Provider key={entry.key} value={entry.route}>
        <view className={`route-scene ${sceneClassName(entry.route)} ${top && !activeSwipe && suppressedSceneKey.current !== entry.key ? `route-${snapshot.direction}` : ''}`}
          {...(top && entries.length > 1 && canSwipeBack(currentRoute) ? {
            bindtouchstart: startSwipe,
            bindtouchmove: moveSwipe,
            bindtouchend: endSwipe,
            bindtouchcancel: () => finishSwipe(false),
          } : {})}
          style={{ visibility: top || previous && activeSwipe ? 'visible' : 'hidden', transform: `translateX(${x}px)`, transitionProperty: 'transform', transitionDuration: activeSwipe && swipe.settling ? '240ms' : '0ms', transitionTimingFunction: 'cubic-bezier(.22,1,.36,1)', zIndex: index }}>
          <MatchContext.Provider value={entry.matches}>{renderRoute ? renderRoute(entry.route) : <RouteScreen />}</MatchContext.Provider>
        </view>
      </RouteContext.Provider>;
    })}
  </RouterProvider>;
}
