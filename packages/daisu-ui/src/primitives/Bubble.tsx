import { useLocale } from '../useLocale.js';
import { useEffect, useImperativeHandle, useRef, useState } from '@lynx-js/react';

import type { NodesRef } from '@lynx-js/types';

import { bubblePosition } from '../bubblePosition.js';
import type { BubblePosition, BubbleRect } from '../bubblePosition.js';
import type { Ref } from '@lynx-js/react';
import type { BubbleRef, AnchoredBubbleProps } from '../AnchoredBubble.js';
function measure(node: NodesRef | null): Promise<BubbleRect | undefined> {
  'background only';
  return new Promise((resolve) => {
    if (!node) {
      resolve(undefined);
      return;
    }
    try {
      node
        .invoke({
          method: 'boundingClientRect',
          params: { androidEnableTransformProps: true, iosEnableTransformProps: true },
          success: (value: unknown) => {
            'background only';
            const rect = value as BubbleRect | null;
            resolve(
              rect && [rect.left, rect.top, rect.width, rect.height].every(Number.isFinite)
                ? rect
                : undefined,
            );
          },
          fail: () => resolve(undefined),
        })
        .exec();
    } catch {
      resolve(undefined);
    }
  });
}

/** Shared geometry and interaction for the public Tooltip and Popover. */

export function useBubbleController(
  {
    show,
    defaultShow = false,
    onShowChange,
    onChange,
    onOpen,
    onClose,
    placement = 'bottom',
    offset = 0,
    visibleArrow = true,
    disabled = false,
    showClose = false,
    duration = 200,
    zIndex = 20,
    rootPortal = false,
    className = '',
    style,
    arrowClassName = '',
    popClassName = '',
    popStyle,
    children,
    contentNode,
    kind,
  }: AnchoredBubbleProps,
  ref: Ref<BubbleRef>,
) {
  const { t: localeText } = useLocale();

  const [inner, setInner] = useState(defaultShow);
  const requested = (show ?? inner) && !disabled;
  const [position, setPosition] = useState<BubblePosition>();
  const [targetRect, setTargetRect] = useState<BubbleRect>();
  const [contentSize, setContentSize] = useState({ width: 0, height: 0 });
  const repositionTimer = useRef<ReturnType<typeof setTimeout>>();
  const target = useRef<NodesRef | null>(null);
  const contentRef = useRef<NodesRef | null>(null);
  const viewport = useRef<NodesRef | null>(null);
  const sequence = useRef(0);
  const live = useRef({ requested, disabled, placement, offset, visibleArrow, rootPortal });
  live.current = { requested, disabled, placement, offset, visibleArrow, rootPortal };
  const callbacks = useRef({ onOpen, onClose });
  callbacks.current = { onOpen, onClose };
  const previous = useRef(false);
  const size = useRef({ width: 0, height: 0 });
  const calculatePosition = () => {
    'background only';
    if (!live.current.requested) return;
    const token = ++sequence.current;
    void Promise.all([
      measure(target.current),
      measure(contentRef.current),
      measure(viewport.current),
    ]).then(([trigger, box, bounds]) => {
      'background only';
      if (
        token !== sequence.current ||
        !live.current.requested ||
        !trigger ||
        !box ||
        !bounds ||
        box.width <= 0 ||
        box.height <= 0 ||
        bounds.width <= 0 ||
        bounds.height <= 0
      )
        return;
      const state = live.current;
      setTargetRect(trigger);
      setContentSize((previous) =>
        previous.width === box.width && previous.height === box.height
          ? previous
          : { width: box.width, height: box.height },
      );
      setPosition(
        bubblePosition(trigger, box, bounds, state.placement, state.offset, state.visibleArrow),
      );
    });
  };
  const calculateRef = useRef(calculatePosition);
  calculateRef.current = calculatePosition;
  const updatePosition = () => {
    'background only';
    if (!live.current.requested) {
      // 关闭期间按钮/视口变化时失效缓存，重开前就保持隐藏，不能先露出旧坐标。
      sequence.current++;
      setPosition(undefined);
      setContentSize((previous) => previous.width || previous.height ? { width: 0, height: 0 } : previous);
      return;
    }
    // Keep the current bubble visible while releasing its old measurement box.
    // Hiding it during an interactive resize can invalidate native layout reads.
    setContentSize((previous) =>
      previous.width || previous.height ? { width: 0, height: 0 } : previous,
    );
    clearTimeout(repositionTimer.current);
    repositionTimer.current = setTimeout(() => calculateRef.current(), 32);
  };
  const updateRef = useRef(updatePosition);
  updateRef.current = updatePosition;
  useEffect(() => {
    if (requested) {
      // 重用未失效的坐标并后台校正，避免重开后再清空坐标造成可见性闪烁。
      const timer = setTimeout(() => calculateRef.current(), 40);
      if (!previous.current) callbacks.current.onOpen?.();
      previous.current = true;
      return () => {
        clearTimeout(timer);
        sequence.current++;
      };
    }
    sequence.current++;
    if (previous.current) callbacks.current.onClose?.();
    previous.current = false;
  }, [requested]);
  const offsetKey = JSON.stringify(offset);
  useEffect(() => {
    updatePosition();
  }, [placement, offsetKey, visibleArrow, rootPortal]);
  useEffect(
    () => () => {
      sequence.current++;
      clearTimeout(repositionTimer.current);
    },
    [],
  );
  const request = (next: boolean) => {
    'background only';
    if ((next && disabled) || next === requested) return;
    if (show === undefined) setInner(next);
    onShowChange?.(next);
    onChange?.({ show: next });
  };
  useImperativeHandle(
    ref,
    () => ({
      open: () => {
        'background only';
        request(true);
      },
      close: () => {
        'background only';
        request(false);
      },
      updatePosition,
    }),
    [show, requested, disabled, onShowChange, onChange],
  );
  return {
    kind,
    rootPortal,
    position,
    contentSize,
    targetRect,
    zIndex,
    requested,
    duration,
    popClassName,
    popStyle,
    contentRef,
    showClose,
    size,
    calculateRef,
    visibleArrow,
    arrowClassName,
    contentNode,
    request,
    localeText,
    className,
    style,
    viewport,
    updateRef,
    target,
    children,
    disabled,
  } as const;
}
export type BubbleRootState = ReturnType<typeof useBubbleController>;
