import { createViewPart } from './parts.js';
import { useDragEvents } from '../useDragEvents.js';
import { useLocale } from '../useLocale.js';
import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from '@lynx-js/react';
import type { ReactNode } from '@lynx-js/react';

import { clampFab, fabBounds, fabPosition, snapFab } from '../fabModel.js';
import type { FabDirection, FabPoint } from '../fabModel.js';

import type { Ref } from '@lynx-js/react';
import { PartStateProvider, controllerPartState } from './state.js';
export const pointOf = (event: PointerEvent, end = false): FabPoint | null => {
  const p = (end ? event.changedTouches?.[0] : event.touches?.[0]) ?? event;
  const x = p.clientX ?? p.x,
    y = p.clientY ?? p.y;
  return Number.isFinite(x) && Number.isFinite(y) ? { x: x!, y: y! } : null;
};
import type { FabProps, FabRef, PointerEvent } from '../Fab.js';
function useFabController(
  {
    active,
    defaultActive = false,
    onActiveChange,
    type = 'primary',
    position = 'right-bottom',
    direction = 'top',
    disabled = false,
    draggable = false,
    expandable = true,
    inactiveIcon = 'add',
    activeIcon = 'close',
    zIndex = 99,
    gap = {},
    className = '',
    children,
    trigger,
    onTap,
  }: FabProps,
  ref: Ref<FabRef>,
) {
  const { t: localeText } = useLocale();
  const [inner, setInner] = useState(defaultActive);
  const expanded = active ?? inner;
  const [viewport, setViewport] = useState({ width: 0, height: 0 });
  const [size, setSize] = useState({ width: 60, height: 60, measured: false });
  const [location, setLocation] = useState<FabPoint>({ x: 0, y: 0 });
  const [dragDirection, setDragDirection] = useState<FabDirection | null>(null);
  const [attract, setAttract] = useState(false);
  const drag = useRef<{ start: FabPoint; origin: FabPoint; last: FabPoint; moved: boolean } | null>(
    null,
  );
  const suppressTap = useRef(false);
  const bounds = fabBounds(viewport.width, viewport.height, size.width, size.height, gap);
  useEffect(() => {
    setLocation(fabPosition(position, bounds));
    setDragDirection(null);
    setAttract(false);
    drag.current = null;
  }, [
    position,
    viewport.width,
    viewport.height,
    size.width,
    size.height,
    gap.top,
    gap.left,
    gap.right,
    gap.bottom,
  ]);
  useEffect(() => {
    if (disabled || !draggable) drag.current = null;
  }, [disabled, draggable]);
  const update = (next: boolean) => {
    'background only';
    if (next && (disabled || !expandable)) return;
    if (next === expanded) return;
    if (active === undefined) setInner(next);
    onActiveChange?.(next);
  };
  useImperativeHandle(
    ref,
    () => ({
      open: () => {
        'background only';
        update(true);
      },
      close: () => {
        'background only';
        update(false);
      },
    }),
    [active, expanded, disabled, expandable, onActiveChange],
  );
  const start = (event: PointerEvent) => {
    'background only';
    suppressTap.current = false;
    const point = pointOf(event);
    if (!draggable || disabled || !point) return;
    drag.current = { start: point, origin: location, last: location, moved: false };
    setAttract(false);
  };
  const move = (event: PointerEvent, end = false) => {
    'background only';
    const state = drag.current,
      point = pointOf(event, end);
    if (!state || !point) return;
    if (Math.abs(point.x - state.start.x) + Math.abs(point.y - state.start.y) > 5)
      state.moved = true;
    if (!state.moved) return;
    suppressTap.current = true;
    state.last = clampFab(
      { x: state.origin.x + point.x - state.start.x, y: state.origin.y + point.y - state.start.y },
      bounds,
    );
    setLocation(state.last);
  };
  const finish = (event: PointerEvent, cancel = false) => {
    'background only';
    if (!cancel) move(event, true);
    const state = drag.current;
    drag.current = null;
    if (!state?.moved) return;
    const snap = snapFab(state.last, bounds);
    setAttract(true);
    setLocation({ x: snap.x, y: snap.y });
    setDragDirection(snap.direction);
  };
  const toggle = () => {
    'background only';
    if (disabled || suppressTap.current) return;
    if (expandable) update(!expanded);
    else onTap?.();
  };
  const menuDirection = draggable && dragDirection ? dragDirection : direction;
  const vertical = menuDirection === 'top' || menuDirection === 'bottom';
  // Let the action content determine its intrinsic length. Measuring content
  // inside a zero-sized, hidden menu creates a native first-open dependency
  // cycle. Anchor the opposite edge to the measured trigger instead.
  const menuStyle = {
    left: menuDirection === 'left' ? 'auto' : `${menuDirection === 'right' ? size.width : 0}px`,
    top: menuDirection === 'top' ? 'auto' : `${menuDirection === 'bottom' ? size.height : 0}px`,
    right: menuDirection === 'left' ? `${size.width}px` : 'auto',
    bottom: menuDirection === 'top' ? `${size.height}px` : 'auto',
    width: vertical ? `${size.width}px` : 'max-content',
    height: vertical ? 'max-content' : `${size.height}px`,
  };
  const tone = type === 'error' ? 'danger' : type === 'default' ? 'neutral' : type;
  const gestures = useDragEvents({
    disabled,
    mode: 'catch',
    startMode: 'bind',
    endMode: 'bind',
    onStart: (event) => {
      'background only';
      start(event);
      return !!drag.current;
    },
    onMove: move,
    onEnd: (event) => {
      'background only';
      finish(event);
    },
    onCancel: (event) => {
      'background only';
      finish(event, true);
    },
  });
  return {
    setViewport,
    draggable,
    disabled,
    className,
    location,
    size,
    zIndex,
    viewport,
    attract,
    toggle,
    gestures,
    setSize,
    trigger,
    expanded,
    tone,
    activeIcon,
    inactiveIcon,
    localeText,
    expandable,
    menuDirection,
    menuStyle,
    vertical,
    children,
  } as const;
}
export type FabRootState = NonNullable<ReturnType<typeof useFabController>>;
export type FabRootProps = FabProps & { render: (state: FabRootState) => ReactNode };
/** Unstyled state/interaction root. The render callback supplies structure and visuals. */
export const FabRoot = forwardRef<FabRef, FabRootProps>(function FabRoot(
  { render, ...props },
  ref,
) {
  const state = useFabController(props, ref);
  return state == null ? null : (
    <PartStateProvider state={controllerPartState(state)}>{render(state)}</PartStateProvider>
  );
});

export const FabViewport = createViewPart('FabViewport');
export const FabFrame = createViewPart('FabFrame');
export const FabTrigger = createViewPart('FabTrigger');
export const FabTriggerMeasure = createViewPart('FabTriggerMeasure');
export const FabActionContent = createViewPart('FabActionContent');
