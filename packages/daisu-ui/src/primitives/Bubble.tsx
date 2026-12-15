import { useMotionDuration } from '../configContext.js';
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
    duration: durationProp,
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
  contentKey: unknown,
) {
  const defaultDuration = useMotionDuration(kind);
  const duration = durationProp ?? defaultDuration;
  const { t: localeText } = useLocale();

  const [inner, setInner] = useState(defaultShow);
  const requested = (show ?? inner) && !disabled;
  const [position, setPosition] = useState<BubblePosition>();
  const [targetRect, setTargetRect] = useState<BubbleRect>();
  const [contentSize, setContentSize] = useState({ width: 0, height: 0 });
  const [portalPositionReady, setPortalPositionReady] = useState(false);
  const target = useRef<NodesRef | null>(null);
  const contentRef = useRef<NodesRef | null>(null);
  const viewport = useRef<NodesRef | null>(null);
  const sequence = useRef(0);
  const queued = useRef(false);
  const mounted = useRef(true);
  const live = useRef({ requested, placement, offset, visibleArrow, rootPortal });
  live.current = { requested, placement, offset, visibleArrow, rootPortal };
  const callbacks = useRef({ onOpen, onClose });
  callbacks.current = { onOpen, onClose };
  const previous = useRef(false);
  const size = useRef<BubbleRect>();
  const calculatePosition = () => {
    'background only';
    const token = sequence.current;
    const opened = live.current.requested;
    void Promise.all([
      measure(target.current),
      size.current ?? measure(contentRef.current),
      measure(viewport.current),
    ]).then(([trigger, box, bounds]) => {
      'background only';
      if (
        token !== sequence.current ||
        !trigger ||
        !box ||
        !bounds ||
        box.width <= 0 ||
        box.height <= 0 ||
        bounds.width <= 0 ||
        bounds.height <= 0
      ) return;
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
      if (opened && state.requested) setPortalPositionReady(true);
    });
  };
  const calculateRef = useRef(calculatePosition);
  calculateRef.current = calculatePosition;
  const schedulePosition = () => {
    'background only';
    sequence.current++;
    if (queued.current) return;
    queued.current = true;
    void Promise.resolve().then(() => {
      'background only';
      queued.current = false;
      if (mounted.current) calculateRef.current();
    });
  };
  const onContentLayout = (width: number, height: number) => {
    'background only';
    if (width <= 0 || height <= 0 || (width === size.current?.width && height === size.current.height)) return;
    size.current = { left: 0, top: 0, width, height };
    if (!live.current.requested) setPosition(undefined);
    schedulePosition();
  };
  const updatePosition = () => {
    'background only';
    size.current = undefined;
    if (!live.current.requested) setPosition(undefined);
    setContentSize((previous) =>
      previous.width || previous.height ? { width: 0, height: 0 } : previous,
    );
    if (contentSize.width || contentSize.height) sequence.current++;
    else schedulePosition();
  };
  const updateRef = useRef(updatePosition);
  updateRef.current = updatePosition;
  useEffect(() => {
    if (requested && !previous.current) callbacks.current.onOpen?.();
    if (!requested && previous.current) callbacks.current.onClose?.();
    previous.current = requested;
    if (!requested) setPortalPositionReady(false);
    schedulePosition();
  }, [requested]);
  const offsetKey = JSON.stringify(offset);
  useEffect(() => {
    if (rootPortal) setPortalPositionReady(false);
    updatePosition();
  }, [placement, offsetKey, visibleArrow, rootPortal, contentKey, contentNode, showClose, popClassName, popStyle]);
  useEffect(() => {
    if (!contentSize.width && !contentSize.height) schedulePosition();
  }, [contentSize]);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      sequence.current++;
    };
  }, []);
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
    position: rootPortal && requested && !portalPositionReady ? undefined : position,
    contentSize,
    targetRect,
    zIndex,
    requested,
    duration,
    popClassName,
    popStyle,
    contentRef,
    showClose,
    onContentLayout,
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
