import { createViewPart, createTextPart } from './parts.js';
import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMainThreadRef,
  useMemo,
  useRef,
  useState,
} from '@lynx-js/react';
import type { ReactNode } from '@lynx-js/react';
import type { MainThread } from '@lynx-js/types';

import type { SwiperRef as NativeSwiperRef } from '@lynx-js/lynx-ui';

import { swiperIndex, swiperNumber } from '../swiperModel.js';
import { swiperCardFrame } from '../swiperAnimation.js' with { runtime: 'shared' };

import type { Ref } from '@lynx-js/react';
import { PartStateProvider, controllerPartState } from './state.js';

import type { SwiperProps, SwiperChangeSource, SwiperRef } from '../Swiper.js';
function useSwiperController(
  {
    list,
    current,
    defaultCurrent = 0,
    onChange,
    onClick,
    autoplay = true,
    interval = 5000,
    duration = 300,
    loop = true,
    height = 192,
    displayMultipleItems = 1,
    previousMargin = 0,
    nextMargin = 0,
    neighborHeight,
    indicator = true,
    indicatorPosition = 'bottom',
    valueKey = 'value',
    textKey = 'text',
    imageMode = 'aspectFill',
    renderItem,
    renderIndicator,
    customIndicatorClass = '',
    customItemClass = '',
    customPrevClass = '',
    customNextClass = '',
    customTextClass = '',
    customTextStyle,
    className = '',
    style,
  }: SwiperProps,
  ref: Ref<SwiperRef>,
) {
  const count = list.length,
    [inner, setInner] = useState(defaultCurrent),
    actual = swiperIndex(current ?? inner, count, loop),
    [nativeIndex, setNativeIndex] = useState(actual),
    [box, setBox] = useState({ width: 0, height: 0 }),
    [dragging, setDragging] = useState(false),
    native = useRef<NativeSwiperRef>(null);
  const pending = useRef<{ index: number; source: SwiperChangeSource; notify: boolean } | null>(
      null,
    ),
    previousCurrent = useRef(current),
    draggingRef = useRef(false),
    latest = useRef(actual),
    ready = box.width > 0 && box.height > 0 && count > 0;
  latest.current = actual;
  const data = useMemo(() => [...list], [list]);
  const callbacks = useRef({ current, onChange, onClick });
  callbacks.current = { current, onChange, onClick };
  const before = swiperNumber(previousMargin, 0, 0, Math.max(0, box.width - 1)),
    after = swiperNumber(nextMargin, 0, 0, Math.max(0, box.width - before - 1)),
    viewport = Math.max(1, box.width - before - after),
    multiple = Math.max(
      1,
      Math.floor(swiperNumber(displayMultipleItems, 1, 1, Math.max(1, count))),
    ),
    itemWidth = viewport / multiple;
  const card = neighborHeight !== undefined,
    smallHeight = swiperNumber(neighborHeight, box.height, 0, box.height);
  const cardFrames = useMainThreadRef<Record<number, MainThread.Element | undefined>>({});
  function cardAnimation(value: number, index: number) {
    'main thread';
    cardFrames.current[index]?.setStyleProperties(
      swiperCardFrame(value, box.height, smallHeight) as Record<string, string>,
    );
    return {};
  }
  const cardFirstFrame = () => ({});
  const change = useCallback(
    (next: number) => {
      'background only';
      const normalized = swiperIndex(next, count, loop),
        request = pending.current;
      if (request && request.index !== normalized) return;
      pending.current = null;
      draggingRef.current = false;
      setDragging(false);
      setNativeIndex(normalized);
      if (normalized === latest.current && !request) return;
      if (callbacks.current.current === undefined) {
        latest.current = normalized;
        setInner(normalized);
      }
      if (!request || request.notify) callbacks.current.onChange?.(normalized, request?.source ?? 'touch');
    },
    [count, loop],
  );
  const click = useCallback((index: number, item: (typeof list)[number]) => {
    'background only';
    callbacks.current.onClick?.(index, item);
  }, []);
  const move = (target: number, source: SwiperChangeSource = 'nav') => {
    'background only';
    if (!ready || !native.current) return;
    const next = swiperIndex(target, count, loop);
    if (next === latest.current) {
      // A child pinch/pan can take ownership after the pager received touchstart.
      // Explicitly settling the same page must release that interrupted gesture.
      pending.current = { index: next, source, notify: false };
      native.current.swipeTo(next, { animate: false });
      return;
    }
    if (draggingRef.current && !pending.current) return;
    pending.current = { index: next, source, notify: true };
    if (loop && target === latest.current + 1) native.current.swipeNext();
    else if (loop && target === latest.current - 1) native.current.swipePrev();
    else native.current.swipeTo(next, { animate: true });
  };
  useImperativeHandle(
    ref,
    () => ({
      swipeTo: (index) => move(index),
      swipeNext: () => move(latest.current + 1),
      swipePrev: () => move(latest.current - 1),
    }),
    [ready, count, loop, actual],
  );
  useEffect(() => {
    if (!ready || dragging) return;
    const propChanged = previousCurrent.current !== current;
    previousCurrent.current = current;
    if (actual === nativeIndex || pending.current?.index === actual) return;
    pending.current = { index: actual, source: 'nav', notify: propChanged };
    native.current?.swipeTo(actual, { animate: propChanged });
  }, [actual, current, nativeIndex, ready, count, loop, dragging]);
  useEffect(() => {
    if (!ready || !autoplay || dragging || count <= 1 || (!loop && actual === count - 1)) return;
    const timer = setTimeout(
      () => move(latest.current + 1, 'autoplay'),
      swiperNumber(interval, 5000, 16),
    );
    return () => clearTimeout(timer);
  }, [ready, autoplay, dragging, count, loop, actual, interval]);
  const swipeStart = useCallback(() => {
    'background only';
    draggingRef.current = true;
    setDragging(true);
  }, []);
  return {
    indicator,
    ready,
    before,
    viewport,
    box,
    native,
    count,
    loop,
    multiple,
    data,
    itemWidth,
    actual,
    duration,
    card,
    cardAnimation,
    cardFirstFrame,
    swipeStart,
    change,
    renderItem,
    valueKey,
    imageMode,
    textKey,
    customTextClass,
    customTextStyle,
    customItemClass,
    customPrevClass,
    customNextClass,
    draggingRef,
    onClick: click,
    cardFrames,
    smallHeight,
    className,
    height,
    style,
    pending,
    setBox,
    renderIndicator,
    indicatorPosition,
    customIndicatorClass,
    move,
  } as const;
}
export type SwiperRootState = NonNullable<ReturnType<typeof useSwiperController>>;
export type SwiperRootProps = SwiperProps & { render: (state: SwiperRootState) => ReactNode };
/** Unstyled state/interaction root. The render callback supplies structure and visuals. */
export const SwiperRoot = forwardRef<SwiperRef, SwiperRootProps>(function SwiperRoot(
  { render, ...props },
  ref,
) {
  const state = useSwiperController(props, ref);
  return state == null ? null : (
    <PartStateProvider state={controllerPartState(state)}>{render(state)}</PartStateProvider>
  );
});

export const SwiperCardViewportPart = createViewPart('SwiperCardViewportPart');
export const SwiperCardContent = createViewPart('SwiperCardContent');
export const SwiperClip = createViewPart('SwiperClip');
export const SwiperNative = createViewPart('SwiperNative');
export const SwiperTitle = createTextPart('SwiperTitle');
export const SwiperItemPart = createViewPart('SwiperItemPart');
export const SwiperFrame = createViewPart('SwiperFrame');
export const SwiperMeasure = createViewPart('SwiperMeasure');
