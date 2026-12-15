import {
  runOnBackground,
  runOnMainThread,
  useEffect,
  useCallback,
  useMainThreadRef,
  useRef,
  useState,
} from '@lynx-js/react';
import type { ReactNode } from '@lynx-js/react';
import type { CSSProperties, MainThread } from '@lynx-js/types';
import { designMotionCurves } from '../designTokens.js';
import { animateStyles } from '../motion/animateStyles.js';
import type { MotionStyleSnapshot } from '../motion/animateStyles.js';
import { useConfigProvider, resolveMotionDuration } from '../configContext.js';
import { PartStateProvider } from './state.js';

export type PresencePhase = 'hidden' | 'entering' | 'entered' | 'leaving';
export type PresenceTarget = Record<string, string | number | (string | number)[]>;
export type PresenceProps = {
  show: boolean;
  initial?: Record<string, string | number>;
  enter?: PresenceTarget;
  exit?: PresenceTarget;
  duration?: number | { enter: number; leave: number };
  lazyRender?: boolean;
  destroy?: boolean;
  /** Keep the hidden content measurable, with interaction and accessibility disabled. */
  keepLayout?: boolean;
  interactiveDuringLeave?: boolean;
  className?: string | ((phase: PresencePhase) => string);
  style?: CSSProperties;
  children?: ReactNode;
  onTap?: () => void;
  tapMode?: 'bind' | 'catch';
  onBeforeEnter?: () => void;
  onEnter?: () => void;
  onAfterEnter?: () => void;
  onBeforeLeave?: () => void;
  onLeave?: () => void;
  onAfterLeave?: () => void;
};

/** Unstyled presence lifecycle. Only explicit enter/exit targets are animated, using full Motion. */
export function Presence({
  show,
  initial,
  enter,
  exit,
  duration: durationProp,
  lazyRender = false,
  destroy = true,
  keepLayout = false,
  interactiveDuringLeave = false,
  className = '',
  style,
  children,
  onTap,
  tapMode = 'bind',
  onBeforeEnter,
  onEnter,
  onAfterEnter,
  onBeforeLeave,
  onLeave,
  onAfterLeave,
}: PresenceProps) {
  const [mounted, setMounted] = useState(!lazyRender || show),
    [phase, setPhase] = useState<PresencePhase>(show ? 'entering' : 'hidden');
  const element = useMainThreadRef<MainThread.Element | null>(null),
    animation = useMainThreadRef<ReturnType<typeof animateStyles> | null>(null);
  const snapshot = useMainThreadRef<MotionStyleSnapshot>({});
  const sequence = useRef(0),
    wasShown = useRef(false),
    started = useRef(false);
  const callbacks = useRef({
    onBeforeEnter,
    onEnter,
    onAfterEnter,
    onBeforeLeave,
    onLeave,
    onAfterLeave,
  });
  callbacks.current = {
    onBeforeEnter,
    onEnter,
    onAfterEnter,
    onBeforeLeave,
    onLeave,
    onAfterLeave,
  };
  const { motion } = useConfigProvider();
  const duration = durationProp ?? resolveMotionDuration(motion, 'transition');
  const finish = useCallback(
    (token: number, entering: boolean) => {
      'background only';
      if (sequence.current !== token) return;
      setPhase(entering ? 'entered' : 'hidden');
      if (!entering && destroy) setMounted(false);
      (entering ? callbacks.current.onAfterEnter : callbacks.current.onAfterLeave)?.();
    },
    [destroy],
  );
  useEffect(() => {
    if (show && !mounted) {
      setMounted(true);
      return;
    }
    if (
      !mounted ||
      (!show && !wasShown.current) ||
      (show && phase === 'entered' && wasShown.current)
    )
      return;
    const token = ++sequence.current,
      entering = show,
      newDirection = show !== wasShown.current || !started.current;
    wasShown.current = show;
    const configured =
      typeof duration === 'number' ? duration : duration[entering ? 'enter' : 'leave'];
    const seconds =
      motion.enabled && Number.isFinite(configured)
        ? Math.min(Math.max(0, configured), motion.reducedMotion ? 150 : Infinity) / 1000
        : 0;
    let target = (entering ? enter : exit) ?? {};
    const firstEntry = entering && (!started.current || phase === 'hidden');
    let from = firstEntry ? initial : undefined;
    if (motion.reducedMotion) {
      // Keep the shown layout in both directions, replacing spatial motion
      // with a short fade. Do not animate a sheet back through its hidden offset.
      const resting: Record<string, string | number> = {};
      for (const [key, value] of Object.entries(enter ?? {}))
        resting[key] = Array.isArray(value) ? value[value.length - 1]! : value;
      const hasTransform = initial?.transform !== undefined || enter?.transform !== undefined || exit?.transform !== undefined;
      if (hasTransform) resting.transform ??= 'none';
      target = { ...resting, opacity: entering ? (resting.opacity ?? 1) : 0 };
      if (firstEntry) from = { ...resting, opacity: 0 };
    }
    started.current = true;
    setPhase(entering ? 'entering' : 'leaving');
    if (newDirection) {
      (entering ? callbacks.current.onBeforeEnter : callbacks.current.onBeforeLeave)?.();
      (entering ? callbacks.current.onEnter : callbacks.current.onLeave)?.();
    }
    runOnMainThread(
      (
        id: number,
        showing: boolean,
        time: number,
        frames: PresenceTarget,
        first: Record<string, string | number> | undefined,
      ) => {
        'main thread';
        animation.current?.stop();
        animation.current = null;
        const node = element.current;
        if (!node) {
          runOnBackground(finish)(id, showing);
          return;
        }
        if (first) {
          snapshot.current = { ...first };
          node.setStyleProperties(
            Object.fromEntries(
              Object.entries(first).map(([key, value]) => [
                key.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`),
                String(value),
              ]),
            ),
          );
        }
        if (!Object.keys(frames).length || time === 0) {
          if (time === 0)
            node.setStyleProperties(
              Object.fromEntries(
                Object.entries(frames).map(([key, value]) => [
                  key.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`),
                  String(Array.isArray(value) ? value[value.length - 1] : value),
                ]),
              ),
            );
          runOnBackground(finish)(id, showing);
          return;
        }
        const control = animateStyles(
          node,
          frames,
          { duration: time, ease: designMotionCurves.standard },
          snapshot.current,
        );
        animation.current = control;
        const complete = runOnBackground(finish);
        control.then(() => {
          complete(id, showing);
        });
      },
    )(token, entering, seconds, target, from);
    return () => {
      sequence.current++;
      runOnMainThread(() => {
        'main thread';
        animation.current?.stop();
        animation.current = null;
      })();
    };
  }, [show, mounted, motion.enabled, motion.reducedMotion]);
  if (!mounted) return null;
  const hidden = !show && phase === 'hidden';
  const resting = Object.fromEntries(
    Object.entries(enter ?? {}).map(([key, value]) => [
      key,
      Array.isArray(value) ? value[value.length - 1] : value,
    ]),
  );
  return (
    <PartStateProvider state={{ open: show, leaving: phase === 'leaving' }}>
      <view
        className={`${typeof className === 'function' ? className(phase) : className} ${show ? 'ui-open' : ''} ${phase === 'leaving' ? 'ui-leaving' : ''}`}
        style={{
          ...initial,
          // Native style patches can reapply the whole inline style object.
          // Once entered, ordinary content/layout updates must keep the shown frame.
          ...((phase === 'entered' || phase === 'leaving') ? resting : {}),
          ...style,
          display: hidden && !keepLayout ? 'none' : style?.display,
          visibility: hidden && keepLayout ? 'hidden' : style?.visibility,
        }}
        main-thread:ref={element}
        accessibility-elements-hidden={keepLayout && hidden ? true : undefined}
        user-interaction-enabled={
          phase !== 'hidden' && (phase !== 'leaving' || interactiveDuringLeave)
        }
        native-interaction-enabled={
          phase !== 'hidden' && (phase !== 'leaving' || interactiveDuringLeave)
        }
        bindtap={tapMode === 'bind' ? onTap : undefined}
        catchtap={tapMode === 'catch' ? (onTap ?? (() => {})) : undefined}
      >
        {children}
      </view>
    </PartStateProvider>
  );
}
