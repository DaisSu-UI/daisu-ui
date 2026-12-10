import { useComponentHapticFeedback } from '../useHapticFeedback.js';
import { createViewPart } from './parts.js';
import { useDragEvents } from '../useDragEvents.js';
import { useLocale } from '../useLocale.js';
import {
  forwardRef,
  useContext,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from '@lynx-js/react';
import type { ReactNode } from '@lynx-js/react';
import type { NodesRef } from '@lynx-js/types';

import { FormFieldContext } from '../formContext.js';

import type { Ref } from '@lynx-js/react';
import { PartStateProvider, controllerPartState } from './state.js';

import type {
  SlideVerifyProps,
  SlideVerifyRef,
  Pointer,
  Dimensions,
  Drag,
} from '../SlideVerify.js';
function useSlideVerifyController(
  {
    width = '100%',
    height = 40,
    tolerance = 10,
    text,
    successText,
    disabled: disabledProp,
    backgroundColor,
    activeBackgroundColor,
    icon = 'double-right',
    successIcon = 'check-circle-fill',
    iconSize = 20,
    successIconSize = 20,
    renderIcon,
    renderSuccessIcon,
    onSuccess,
    onFail,
    className = '',
    style,
    enableHapticFeedback = false,
    hapticFeedbackType,
    successHapticFeedbackType,
    failureHapticFeedbackType,
  }: SlideVerifyProps,
  ref: Ref<SlideVerifyRef>,
) {
  const { t: localeText } = useLocale();
  const feedback = useComponentHapticFeedback({ enableHapticFeedback, hapticFeedbackType });
  text ??= localeText('slideVerify.prompt');
  successText ??= localeText('slideVerify.success');
  const field = useContext(FormFieldContext),
    disabled = disabledProp ?? field?.disabled ?? false,
    node = useRef<NodesRef>(null);
  const [dimensions, setDimensions] = useState<Dimensions>({ width: 0, height: 0 }),
    measured = useRef(dimensions),
    [offset, setOffset] = useState(0),
    [success, setSuccess] = useState(false),
    [dragging, setDragging] = useState(false);
  const drag = useRef<Drag>(),
    sequence = useRef(0),
    mounted = useRef(true);
  const reset = () => {
    'background only';
    sequence.current++;
    drag.current = undefined;
    setSuccess(false);
    setOffset(0);
    setDragging(false);
  };
  const record = (next: Dimensions) => {
    'background only';
    if (
      !mounted.current ||
      !Number.isFinite(next.width) ||
      !Number.isFinite(next.height) ||
      next.width <= 0 ||
      next.height <= 0
    )
      return;
    if (next.width !== measured.current.width || next.height !== measured.current.height) {
      measured.current = next;
      setDimensions(next);
      reset();
    }
  };
  const measure = () => {
    'background only';
    return new Promise<Dimensions | undefined>((resolve) => {
      if (!node.current) {
        resolve(undefined);
        return;
      }
      node.current
        .invoke({
          method: 'boundingClientRect',
          success: (result) => {
            const rect = result as Dimensions;
            resolve(
              Number.isFinite(rect.width) &&
                Number.isFinite(rect.height) &&
                rect.width > 0 &&
                rect.height > 0
                ? { width: rect.width, height: rect.height }
                : undefined,
            );
          },
          fail: () => resolve(undefined),
        })
        .exec();
    });
  };
  const init = async () => {
    'background only';
    const ticket = sequence.current,
      next = await measure();
    if (ticket === sequence.current && next) record(next);
  };
  useImperativeHandle(ref, () => ({ init, reset }), []);
  useEffect(() => {
    if (disabled) reset();
  }, [disabled]);
  useEffect(
    () => () => {
      mounted.current = false;
      sequence.current++;
      drag.current = undefined;
    },
    [],
  );
  const point = (event: Pointer) => {
    'background only';
    const touch = event.touches?.[0] ?? event.changedTouches?.[0];
    return touch?.clientX ?? event.clientX ?? touch?.x ?? event.x;
  };
  const move = (event: Pointer) => {
    'background only';
    const current = drag.current,
      x = point(event);
    if (!current || x === undefined) return;
    if ((event.touches?.length ?? 1) > 1) {
      reset();
      return;
    }
    current.last = x;
    if (current.ready) {
      current.offset = Math.max(0, Math.min(current.max, x - current.start));
      setOffset(current.offset);
    }
  };
  const begin = async (event: Pointer) => {
    'background only';
    const x = point(event);
    if (disabled || success || x === undefined || drag.current || (event.touches?.length ?? 1) > 1)
      return;
    const ticket = ++sequence.current,
      current: Drag = { start: x, last: x, offset: 0, max: 0, ready: false };
    drag.current = current;
    setDragging(true);
    let size = measured.current;
    if (size.width <= 0 || size.height <= 0) {
      const next = await measure();
      if (ticket !== sequence.current || !mounted.current) return;
      if (!next) {
        reset();
        return;
      }
      size = next;
      measured.current = next;
      setDimensions(next);
    }
    if (size.width <= size.height) {
      reset();
      return;
    }
    current.max = size.width - size.height;
    current.ready = true;
    current.offset = Math.max(0, Math.min(current.max, current.last - current.start));
    setOffset(current.offset);
  };
  const end = (event?: Pointer, cancelled = false) => {
    'background only';
    if (event && !cancelled) move(event);
    const current = drag.current;
    drag.current = undefined;
    sequence.current++;
    setDragging(false);
    if (!current) return;
    if (!current.ready) {
      setOffset(0);
      return;
    }
    const allowed = Math.max(0, Number.isFinite(tolerance) ? tolerance : 10);
    if (!cancelled && current.offset >= current.max - allowed) {
      setOffset(current.max);
      setSuccess(true);
      onSuccess?.();
      void feedback(successHapticFeedbackType ?? hapticFeedbackType ?? 'light');
    } else {
      setOffset(0);
      if (!cancelled) {
        onFail?.();
        void feedback(failureHapticFeedbackType ?? hapticFeedbackType ?? 'medium');
      }
    }
  };
  const buttonSize = dimensions.height || (typeof height === 'number' ? Math.max(0, height) : 40);
  const gestures = useDragEvents({
    disabled,
    onStart: (event) => {
      'background only';
      void begin(event);
      return !!drag.current;
    },
    onMove: move,
    onEnd: (event) => {
      'background only';
      end(event);
    },
    onCancel: (event) => {
      'background only';
      end(event, true);
    },
  });
  return {
    node,
    disabled,
    success,
    className,
    width,
    height,
    style,
    backgroundColor,
    record,
    text,
    offset,
    buttonSize,
    activeBackgroundColor,
    dragging,
    dimensions,
    successText,
    gestures,
    localeText,
    renderSuccessIcon,
    successIcon,
    successIconSize,
    renderIcon,
    icon,
    iconSize,
  } as const;
}
export type SlideVerifyRootState = NonNullable<ReturnType<typeof useSlideVerifyController>>;
export type SlideVerifyRootProps = SlideVerifyProps & {
  render: (state: SlideVerifyRootState) => ReactNode;
};
/** Unstyled state/interaction root. The render callback supplies structure and visuals. */
export const SlideVerifyRoot = forwardRef<SlideVerifyRef, SlideVerifyRootProps>(
  function SlideVerifyRoot({ render, ...props }, ref) {
    const state = useSlideVerifyController(props, ref);
    return state == null ? null : (
      <PartStateProvider state={controllerPartState(state)}>{render(state)}</PartStateProvider>
    );
  },
);

export const SlideVerifyFrame = createViewPart('SlideVerifyFrame');
export const SlideVerifyCopy = createViewPart('SlideVerifyCopy');
export const SlideVerifyTrack = createViewPart('SlideVerifyTrack');
export const SlideVerifySuccessCopy = createViewPart('SlideVerifySuccessCopy');
export const SlideVerifyButton = createViewPart('SlideVerifyButton');
