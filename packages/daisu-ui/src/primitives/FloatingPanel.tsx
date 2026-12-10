import { useComponentHapticFeedback } from '../useHapticFeedback.js';
import { createViewPart, createScrollPart } from './parts.js';
import { useDragEvents } from '../useDragEvents.js';
import { useLocale } from '../useLocale.js';
import { useEffect, useRef, useState } from '@lynx-js/react';
import type { ReactNode } from '@lynx-js/react';
import type { NodesRef } from '@lynx-js/types';

import { nearestPanelAnchor, panelAnchors, panelHeight } from '../floatingPanelModel.js';

import { PartStateProvider, controllerPartState } from './state.js';

import type { FloatingPanelProps, Pointer } from '../FloatingPanel.js';
function useFloatingPanelController({
  height,
  defaultHeight = 0,
  anchors: anchorProps,
  duration = 300,
  contentDraggable = true,
  safeAreaInsetBottom = false,
  safeAreaBottom = 0,
  showScrollbar = true,
  zIndex = 10,
  rootPortal = false,
  onHeightChange,
  className = '',
  style,
  children,
  enableHapticFeedback = false,
  hapticFeedbackType,
}: FloatingPanelProps) {
  const { t: localeText } = useLocale();
  const feedback = useComponentHapticFeedback({ enableHapticFeedback, hapticFeedbackType });
  const viewport = useRef<NodesRef>(null);
  const scroll = useRef<NodesRef>(null);
  const scrollTop = useRef(0);
  const [scrollAtTop, setScrollAtTop] = useState(true);
  const [viewportHeight, setViewportHeight] = useState(0);
  const [inner, setInner] = useState(defaultHeight);
  const [dragHeight, setDragHeight] = useState<number>();
  const [dragging, setDragging] = useState(false);
  const anchors = panelAnchors(anchorProps, viewportHeight);
  const key = anchors.join(',');
  const max = anchors[anchors.length - 1]!;
  const current = panelHeight(height ?? inner, anchors);
  const shownHeight = dragHeight ?? current;
  const ios = typeof SystemInfo !== 'undefined' && String(SystemInfo.platform).toLowerCase() === 'ios';
  // 以停靠高度决定原生滚动权限，拖动途中不切换 UIScrollView 的手势开关。
  const atMax = current >= max - 0.5;
  // iOS 的 consume-slide-event 会让外层原生手势失败，可能中断 Flutter
  // 的触摸转发。仅让面板与 UIScrollView 并行接收触摸，不拦截宿主手势。
  const headerSlideAngles: [number, number][] | undefined = ios ? undefined : [[-180, 180]];
  const contentSlideAngles: [number, number][] | undefined = ios || !contentDraggable
    ? undefined
    : !atMax
      ? [[-180, 180]]
      : scrollAtTop
        ? [[45, 135]]
        : undefined;
  const drag = useRef<{
    x: number;
    y: number;
    height: number;
    next: number;
    source: 'header' | 'content';
    active: boolean;
  }>();
  const measured = (value: number) => {
    'background only';
    if (Number.isFinite(value) && value > 0) setViewportHeight(value);
  };
  useEffect(() => {
    let cancelled = false;
    const timer = setTimeout(
      () =>
        viewport.current
          ?.invoke({
            method: 'boundingClientRect',
            success: (value: unknown) => {
              'background only';
              if (!cancelled) measured((value as { height: number }).height);
            },
          })
          .exec(),
      32,
    );
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, []);
  useEffect(() => {
    drag.current = undefined;
    setDragging(false);
    setDragHeight(undefined);
  }, [height, key, contentDraggable]);
  useEffect(() => {
    if (!atMax && scrollTop.current > 0) {
      scrollTop.current = 0;
      setScrollAtTop(true);
      scroll.current?.invoke({ method: 'scrollTo', params: { offset: 0, smooth: false } }).exec();
    }
  }, [atMax]);
  const start = (event: Pointer, source: 'header' | 'content') => {
    'background only';
    const p = point(event);
    if (!p || (source === 'content' && !contentDraggable) || drag.current) return;
    drag.current = { ...p, height: current, next: current, source, active: false };
  };
  const move = (event: Pointer) => {
    'background only';
    const state = drag.current,
      p = point(event);
    if (!state || !p) return;
    const dy = p.y - state.y,
      dx = p.x - state.x;
    if (!state.active) {
      if (Math.max(Math.abs(dy), Math.abs(dx)) < 5) return;
      if (
        Math.abs(dx) >= Math.abs(dy) ||
        (state.source === 'content' &&
          (scrollTop.current > 0 || (state.height >= max - 0.5 && dy < 0)))
      ) {
        drag.current = undefined;
        return;
      }
      state.active = true;
      setDragging(true);
    }
    state.next = panelHeight(state.height - dy, anchors);
    setDragHeight(state.next);
  };
  const finish = (cancelled = false) => {
    'background only';
    const state = drag.current;
    if (!state) return;
    drag.current = undefined;
    setDragging(false);
    setDragHeight(undefined);
    if (!state.active || cancelled) return;
    const next = nearestPanelAnchor(state.next, anchors);
    if (height === undefined) setInner(next);
    if (next !== current) {
      onHeightChange?.({ height: next });
      void feedback();
    }
  };
  const headerEvents = useDragEvents({
    onStart: (event) => {
      'background only';
      start(event, 'header');
      return !!drag.current;
    },
    onMove: move,
    onEnd: () => {
      'background only';
      finish();
    },
    onCancel: () => {
      'background only';
      finish(true);
    },
  });
  const contentEvents = useDragEvents({
    disabled: !contentDraggable,
    mode: 'bind',
    onStart: (event) => {
      'background only';
      start(event, 'content');
      return !!drag.current;
    },
    onMove: move,
    onEnd: () => {
      'background only';
      finish();
    },
    onCancel: () => {
      'background only';
      finish(true);
    },
  });
  const inset =
    safeAreaInsetBottom && Number.isFinite(safeAreaBottom) ? Math.max(0, safeAreaBottom) : 0;
  return {
    viewport,
    measured,
    className,
    style,
    max,
    shownHeight,
    dragging,
    duration,
    inset,
    zIndex,
    headerEvents,
    headerSlideAngles,
    ios,
    localeText,
    scroll,
    showScrollbar,
    contentDraggable,
    atMax,
    scrollTop,
    setScrollAtTop,
    contentSlideAngles,
    contentEvents,
    children,
    rootPortal,
  } as const;
}
export type FloatingPanelRootState = NonNullable<ReturnType<typeof useFloatingPanelController>>;
export type FloatingPanelRootProps = FloatingPanelProps & {
  render: (state: FloatingPanelRootState) => ReactNode;
};
/** Unstyled state/interaction root. The render callback supplies structure and visuals. */
export function FloatingPanelRoot({ render, ...props }: FloatingPanelRootProps) {
  const state = useFloatingPanelController(props);
  return state == null ? null : (
    <PartStateProvider state={controllerPartState(state)}>{render(state)}</PartStateProvider>
  );
}
export function point(event: Pointer) {
  'background only';
  const touch = event.touches?.[0] ?? event.changedTouches?.[0] ?? event.detail ?? event;
  const x = touch.clientX ?? touch.pageX ?? touch.x,
    y = touch.clientY ?? touch.pageY ?? touch.y;
  return Number.isFinite(x) && Number.isFinite(y) ? { x: x!, y: y! } : undefined;
}

export const FloatingPanelViewport = createViewPart('FloatingPanelViewport');
export const FloatingPanelFrame = createViewPart('FloatingPanelFrame');
export const FloatingPanelHeader = createViewPart('FloatingPanelHeader');
export const FloatingPanelBar = createViewPart('FloatingPanelBar');
export const FloatingPanelScroll = createScrollPart('FloatingPanelScroll');
export const FloatingPanelContent = createViewPart('FloatingPanelContent');
