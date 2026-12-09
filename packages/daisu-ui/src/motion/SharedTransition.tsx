import { runOnBackground, runOnMainThread, useCallback, useEffect, useMainThreadRef, useRef, useState } from '@lynx-js/react';
import type { ReactNode } from '@lynx-js/react';
import type { CSSProperties, MainThread, NodesRef } from '@lynx-js/types';
import { RootPortal } from '../RootPortal.js';
import { useConfigProvider } from '../configContext.js';
import { animateStyles } from './animateStyles.js';
import type { MotionStyleSnapshot } from './animateStyles.js';
import { sharedFrame } from './sharedGeometry.js';
import type { SharedRect } from './sharedGeometry.js';
import { measureSharedNode } from './sharedMeasure.js';
import { resolveSharedEasing } from './sharedEasing.js';
import type { SharedTransitionEasing, SharedTransitionEasingConfig } from './sharedEasing.js';

export type SharedTransitionProps = {
  show: boolean;
  onShowChange: (show: boolean) => void;
  /** Keep the source mounted; match its image/header in the detail for a seamless handoff. */
  source: ReactNode;
  children: ReactNode | ((state: { entered: boolean; onReady: () => void }) => ReactNode);
  sourceClassName?: string;
  className?: string;
  sourceStyle?: CSSProperties;
  sourceRadius?: number;
  /** Call children.onReady from the hero image load/error event before taking over the source. */
  waitForReady?: boolean;
  /** Milliseconds. ConfigProvider motion settings also apply. */
  duration?: number | { enter: number; leave: number };
  /** One curve for both directions, or independent overrides. Bezier coordinates must be in [0, 1]. */
  easing?: SharedTransitionEasingConfig;
  zIndex?: number;
  onAfterEnter?: () => void;
  onAfterLeave?: () => void;
};


type Frame = { viewport: SharedRect; from: ReturnType<typeof sharedFrame>; to: ReturnType<typeof sharedFrame>; showing: boolean };

/** Same-Lynx-view shared card transition. Requires RootPortalHost at the page root. */
export function SharedTransition({
  show, onShowChange, source, children, sourceClassName = '', className = '', sourceStyle,
  sourceRadius = 16, waitForReady = false, duration = { enter: 400, leave: 300 }, zIndex = 100,
  easing, onAfterEnter, onAfterLeave,
}: SharedTransitionProps) {
  const sourceNode = useRef<NodesRef | null>(null);
  const [viewport, setViewport] = useState<NodesRef | null>(null);
  const [viewportSize, setViewportSize] = useState('');
  const attachViewport = useCallback((node: NodesRef | null) => {
    'background only';
    setViewport(node);
  }, []);
  const [frame, setFrame] = useState<Frame | null>(null);
  const current = useRef({ show, frame, onAfterEnter, onAfterLeave });
  current.current = { show, frame, onAfterEnter, onAfterLeave };
  useEffect(() => {
    if (!viewport || (!show && !current.current.frame)) return;
    let cancelled = false;
    void Promise.all([measureSharedNode(sourceNode.current), measureSharedNode(viewport)]).then(([rect, bounds]) => {
      if (cancelled) return;
      const previous = current.current.frame;
      const box = bounds ?? previous?.viewport;
      if (!box) return; // No layer was displayed; the source remains visible and usable.
      const compact = sharedFrame(rect, box, sourceRadius);
      const full = { transform: 'translate(0px, 0px)', width: `${box.width}px`,
        height: `${box.height}px`, borderRadius: '0px', opacity: 1 };
      setFrame({ viewport: box, from: previous?.from ?? compact, to: show ? full : compact, showing: show });
    });
    return () => { cancelled = true; };
  }, [show, viewport, sourceRadius, viewportSize]);

  const afterEnter = useCallback(() => {
    'background only';
    if (!current.current.show) return;
    current.current.onAfterEnter?.();
  }, []);
  const afterLeave = useCallback(() => {
    'background only';
    if (current.current.show) return;
    setFrame(null);
    current.current.onAfterLeave?.();
  }, []);
  return <>
    <view className={`ui-shared-source ${sourceClassName}`} flatten={false} ref={sourceNode}
      accessibility-element accessibility-traits="button"
      style={{ ...sourceStyle, opacity: sourceStyle?.opacity ?? 1 }}
      user-interaction-enabled={!frame && !show}
      bindtap={() => { 'background only'; if (!frame && !show) onShowChange(true); }}>
      {source}
    </view>
    {show || frame ? <RootPortal>
      <view ref={attachViewport} flatten={false} user-interaction-enabled={false} native-interaction-enabled={false}
        bindlayoutchange={event => { 'background only'; setViewportSize(`${event.detail.width}:${event.detail.height}`); }}
        style={{ position: 'fixed', left: '0px', top: '0px', right: '0px', bottom: '0px' }} />
      {frame ? <view className="ui-shared-viewport" flatten={false}
        style={{ position: 'fixed', left: '0px', top: '0px', right: '0px', bottom: '0px', zIndex, overflow: 'hidden' }}>
        <SharedSurface frame={frame} waitForReady={waitForReady} duration={duration} easing={easing}
          onAfterEnter={afterEnter} onAfterLeave={afterLeave} className={className}>
          {children}
        </SharedSurface>
      </view> : null}
    </RootPortal> : null}
  </>;
}

/** Keep image nodes mounted while waiting for decoding and through the last frame. */
function SharedSurface({ frame, waitForReady, duration, easing, onAfterEnter, onAfterLeave, className, children }: {
  frame: Frame; waitForReady: boolean; duration: NonNullable<SharedTransitionProps['duration']>;
  easing: SharedTransitionEasingConfig | undefined;
  onAfterEnter: () => void; onAfterLeave: () => void; className: string;
  children: SharedTransitionProps['children'];
}) {
  const [ready, setReady] = useState(!waitForReady);
  const [settled, setSettled] = useState(false);
  const markReady = useCallback(() => { 'background only'; setReady(true); }, []);
  const { motion } = useConfigProvider();
  const node = useMainThreadRef<MainThread.Element | null>(null);
  const stop = useMainThreadRef<(() => void) | null>(null);
  const snapshot = useMainThreadRef<MotionStyleSnapshot>({});
  const started = useMainThreadRef(false);
  const sequence = useRef(0);
  const callbacks = useRef({ onAfterEnter, onAfterLeave });
  callbacks.current = { onAfterEnter, onAfterLeave };
  const full = { transform: 'translate(0px, 0px)', width: `${frame.viewport.width}px`,
    height: `${frame.viewport.height}px`, borderRadius: '0px', opacity: 1 };
  const initial = motion.reducedMotion ? { ...full, opacity: 0 } : frame.from;
  const target = frame.showing ? full : motion.reducedMotion ? { ...full, opacity: 0 } : frame.to;
  const complete = useCallback((id: number, showing: boolean) => {
    'background only';
    if (sequence.current !== id) return;
    if (showing) { setSettled(true); callbacks.current.onAfterEnter(); }
    else callbacks.current.onAfterLeave();
  }, []);
  useEffect(() => {
    if (ready) return;
    // Broken images must never trap the page in its preparation phase.
    const timer = setTimeout(markReady, 1200);
    return () => clearTimeout(timer);
  }, [ready]);
  const targetKey = JSON.stringify(target);
  useEffect(() => {
    const token = ++sequence.current;
    if (!ready) {
      if (!frame.showing) onAfterLeave();
      return;
    }
    const configured = typeof duration === 'number' ? duration : duration[frame.showing ? 'enter' : 'leave'];
    const seconds = motion.enabled && Number.isFinite(configured)
      ? Math.min(Math.max(0, configured), motion.reducedMotion ? 140 : Infinity) / 1000 : 0;
    // Sample options when a transition starts; editing them must not restart a settled detail.
    const curve = resolveSharedEasing(easing, frame.showing ? 'enter' : 'leave');
    runOnMainThread((id: number, showing: boolean, time: number, first: MotionStyleSnapshot, last: MotionStyleSnapshot, ease: SharedTransitionEasing) => {
      'main thread';
      stop.current?.();
      stop.current = null;
      const element = node.current;
      if (!element) { runOnBackground(complete)(id, showing); return; }
      if (!started.current) {
        snapshot.current = { ...first };
        element.setStyleProperties(Object.fromEntries(Object.entries(first).map(([key, value]) => [
          key.replace(/[A-Z]/g, letter => `-${letter.toLowerCase()}`), String(value),
        ])));
        started.current = true;
      }
      if (!time) {
        element.setStyleProperties(Object.fromEntries(Object.entries(last).map(([key, value]) => [
          key.replace(/[A-Z]/g, letter => `-${letter.toLowerCase()}`), String(value),
        ])));
        snapshot.current = { ...last };
        runOnBackground(complete)(id, showing);
        return;
      }
      const control = animateStyles(element, last, {
        duration: time, ease,
      }, snapshot.current);
      stop.current = () => control.stop();
      const finish = runOnBackground(complete);
      control.then(() => finish(id, showing));
    })(token, frame.showing, seconds, initial, target, curve);
    return () => {
      sequence.current++;
      runOnMainThread(() => { 'main thread'; stop.current?.(); stop.current = null; })();
    };
  }, [ready, frame.showing, targetKey, motion.enabled, motion.reducedMotion]);
  return <view flatten={false} main-thread:ref={node}
    className={`ui-shared-surface ${className}`}
    user-interaction-enabled={ready && frame.showing}
    style={{ ...(settled ? full : initial), opacity: ready ? (settled ? 1 : initial.opacity) : 0,
      position: 'absolute', top: '0px', left: '0px', overflow: 'hidden',
      backgroundColor: 'var(--cso-ui-surface, #fff)' }}>
    {typeof children === 'function' ? children({ entered: settled && frame.showing, onReady: markReady }) : children}
  </view>;
}
