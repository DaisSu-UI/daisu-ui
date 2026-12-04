import { runOnBackground, runOnMainThread, useCallback, useEffect, useMainThreadRef, useRef, useState } from '@lynx-js/react';
import type { ReactNode } from '@lynx-js/react';
import type { MainThread, NodesRef, CSSProperties } from '@lynx-js/types';
import { useConfigProvider } from './configContext.js';
import { animateStyles } from './motion/animateStyles.js';
import type { MotionStyleSnapshot } from './motion/animateStyles.js';
import { measureSharedNode } from './motion/sharedMeasure.js';
import { resolveSharedEasing } from './motion/sharedEasing.js';
import type { SharedTransitionEasingConfig } from './motion/sharedEasing.js';
import type { SharedRect } from './motion/sharedGeometry.js';
import { previewImageFrame, previewSourceFrame } from './imagePreviewGeometry.js';
import type { PreviewGestureBridge } from './ImagePreviewGestures.js';

export type ImagePreviewSharedTransition = {
  /** Current gallery index → mounted thumbnail. Never return a node from another LynxView. */
  getSource: (index: number) => NodesRef | null | undefined;
  sourceRadius?: number;
  duration?: number | { enter: number; leave: number };
  easing?: SharedTransitionEasingConfig;
};
type Frame = { id: number; opening: boolean; src: string; viewport: SharedRect; source: SharedRect; preserve: boolean };
type Phase = 'preparing' | 'moving' | 'open' | 'closing';

/** Image-specific composition over the same main-thread Motion engine as SharedTransition. */
export function ImagePreviewMotion({ show, index, src, options, onAfterLeave, children, gestureBridge, backdropColor }: {
  show: boolean; index: number; src: string; options: ImagePreviewSharedTransition;
  onAfterLeave: () => void; children: ReactNode;
  gestureBridge?: PreviewGestureBridge;
  backdropColor?: CSSProperties['backgroundColor'];
}) {
  const { motion } = useConfigProvider();
  const viewport = useRef<NodesRef | null>(null);
  const [phase, setPhase] = useState<Phase>('preparing');
  const [frame, setFrame] = useState<Frame | null>(null);
  const latest = useRef({ show, index, src, options, onAfterLeave, phase });
  latest.current = { show, index, src, options, onAfterLeave, phase };
  const generation = useRef(0), timer = useRef<ReturnType<typeof setTimeout>>();
  const started = useRef(0);
  const completed = useRef(0);
  const hero = useMainThreadRef<MainThread.Element | null>(null);
  const backdrop = useMainThreadRef<MainThread.Element | null>(null);
  const gallery = useMainThreadRef<MainThread.Element | null>(null);
  const stops = useMainThreadRef<Array<() => void>>([]);
  const heroSnapshot = useMainThreadRef<MotionStyleSnapshot>({});
  const backdropSnapshot = useMainThreadRef<MotionStyleSnapshot>({ opacity: 0 });
  const gallerySnapshot = useMainThreadRef<MotionStyleSnapshot>({ opacity: 0 });
  const complete = useCallback((id: number, opening: boolean) => {
    'background only';
    if (generation.current !== id || latest.current.show !== opening || completed.current === id) return;
    completed.current = id;
    clearTimeout(timer.current);
    if (opening) setPhase('open');
    else latest.current.onAfterLeave();
  }, []);
  const play = useCallback((id: number, opening: boolean, boxes?: { from: SharedRect; to: SharedRect; radius: number; preserve: boolean }) => {
    'background only';
    if (generation.current !== id || started.current === id) return;
    started.current = id;
    clearTimeout(timer.current);
    const config = latest.current.options;
    const duration = config.duration ?? { enter: 360, leave: 280 };
    const configured = typeof duration === 'number' ? duration : duration[opening ? 'enter' : 'leave'];
    const seconds = motion.enabled && Number.isFinite(configured) ? Math.min(Math.max(0, configured), motion.reducedMotion ? 140 : Infinity) / 1000 : 0;
    // Native gesture cancellation can interrupt a compositor completion callback.
    // Lifecycle release is bounded even when the visual driver never resolves.
    timer.current = setTimeout(() => complete(id, opening), seconds * 1000 + 350);
    setPhase(boxes ? 'moving' : opening ? 'preparing' : 'closing');
    runOnMainThread((token: number, entering: boolean, geometry: typeof boxes, time: number, ease: ReturnType<typeof resolveSharedEasing>) => {
      'main thread';
      stops.current.forEach(stop => stop()); stops.current = [];
      const finish = runOnBackground(complete);
      const controls: ReturnType<typeof animateStyles>[] = [];
      const update = (node: MainThread.Element | null, from: MotionStyleSnapshot, to: MotionStyleSnapshot, snapshot: MotionStyleSnapshot, reset: boolean) => {
        if (!node) return;
        if (reset) {
          Object.keys(snapshot).forEach(key => { delete snapshot[key]; }); Object.assign(snapshot, from);
          node.setStyleProperties(Object.fromEntries(Object.entries(from).map(([key, value]) => [key.replace(/[A-Z]/g, letter => `-${letter.toLowerCase()}`), String(value)])));
        }
        if (!time) {
          node.setStyleProperties(Object.fromEntries(Object.entries(to).map(([key, value]) => [key.replace(/[A-Z]/g, letter => `-${letter.toLowerCase()}`), String(value)])));
          Object.assign(snapshot, to); return;
        }
        controls.push(animateStyles(node, to, { duration: time, ease }, snapshot));
      };
      if (geometry) {
        const style = (rect: SharedRect, radius: number) => ({ transform: `translate(${rect.left}px, ${rect.top}px)`, width: `${rect.width}px`, height: `${rect.height}px`, borderRadius: `${radius}px`, opacity: 1 });
        update(hero.current, style(geometry.from, entering ? geometry.radius : 0), style(geometry.to, entering ? 0 : geometry.radius), heroSnapshot.current, !geometry.preserve);
        gallery.current?.setStyleProperty('opacity', '0'); gallerySnapshot.current = { opacity: 0 };
      } else {
        hero.current?.setStyleProperty('opacity', '0');
        update(gallery.current, { opacity: entering ? 0 : 1 }, { opacity: entering ? 1 : 0 }, gallerySnapshot.current, true);
      }
      if (!entering && gestureBridge) backdropSnapshot.current.opacity = gestureBridge.current.opacity;
      update(backdrop.current, { opacity: entering ? 0 : 1 }, { opacity: entering ? 1 : 0 }, backdropSnapshot.current, false);
      if (!controls.length) { finish(token, entering); return; }
      stops.current = controls.map(control => () => control.stop());
      let remaining = controls.length;
      controls.forEach(control => control.then(() => { remaining--; if (!remaining) finish(token, entering); }));
    })(id, opening, boxes, seconds, resolveSharedEasing(config.easing, opening ? 'enter' : 'leave'));
  }, [motion.enabled, motion.reducedMotion, complete]);
  useEffect(() => {
    const id = ++generation.current, current = latest.current;
    const preserve = current.phase === 'moving';
    setPhase(show ? 'preparing' : 'closing');
    const fallback = () => { 'background only'; play(id, show); };
    timer.current = setTimeout(fallback, 1200);
    if (!motion.enabled || motion.reducedMotion || !current.src) { fallback(); return; }
    let source: NodesRef | null | undefined;
    try { source = current.options.getSource(current.index); } catch { fallback(); return; }
    void Promise.all([measureSharedNode(source ?? null), measureSharedNode(viewport.current)]).then(([sourceRect, bounds]) => {
      'background only';
      if (generation.current !== id) return;
      const compact = bounds && previewSourceFrame(sourceRect, bounds);
      if (!bounds || !compact) { fallback(); return; }
      setFrame({ id, opening: show, src: current.src, viewport: bounds, source: compact, preserve });
    });
    return () => { generation.current++; clearTimeout(timer.current); };
  }, [show, motion.enabled, motion.reducedMotion]);
  useEffect(() => () => {
    generation.current++; clearTimeout(timer.current);
    runOnMainThread(() => { 'main thread'; stops.current.forEach(stop => stop()); stops.current = []; })();
  }, []);
  const galleryVisible = phase === 'open' || phase === 'closing';
  return <>
    <view className="ui-image-preview-motion-viewport" ref={viewport} flatten={false} user-interaction-enabled={false} />
    <view className="ui-image-preview-motion-backdrop" main-thread:ref={node => {
      'main thread'; backdrop.current = node; if (gestureBridge) gestureBridge.current.backdrop = node;
    }} user-interaction-enabled={false} style={{ opacity: 0, backgroundColor: backdropColor }} />
    <view className="ui-image-preview-motion-gallery" main-thread:ref={gallery} style={{ opacity: galleryVisible ? 1 : 0 }} user-interaction-enabled={show && phase === 'open'}>{children}</view>
    {frame ? <view className="ui-image-preview-motion-image" main-thread:ref={hero} flatten={false} user-interaction-enabled={false}
      style={{ opacity: phase === 'moving' ? undefined : 0, width: `${frame.source.width}px`, height: `${frame.source.height}px`, transform: `translate(${frame.source.left}px, ${frame.source.top}px)` }}>
      <image key={`${frame.id}:${frame.src}`} src={frame.src} mode="aspectFill" defer-src-invalidation style={{ width: '100%', height: '100%' }}
        bindload={event => {
          'background only';
          const fitted = previewImageFrame(frame.viewport, event.detail);
          if (!fitted) { play(frame.id, frame.opening); return; }
          const rawRadius = latest.current.options.sourceRadius ?? 4;
          const playFrame = (returnRect?: SharedRect | null) => {
            'background only';
            const from = returnRect && returnRect.width > 0 && returnRect.height > 0
              ? { ...returnRect, left: returnRect.left + frame.viewport.left, top: returnRect.top + frame.viewport.top } : fitted;
            play(frame.id, frame.opening, { from: frame.opening ? frame.source : from, to: frame.opening ? fitted : frame.source, radius: Number.isFinite(rawRadius) ? Math.max(0, rawRadius) : 4, preserve: frame.preserve });
          };
          if (!frame.opening && gestureBridge) runOnMainThread(() => { 'main thread'; return gestureBridge.current.rect; })().then(rect => playFrame(rect as SharedRect | null));
          else playFrame();
        }} binderror={() => { 'background only'; play(frame.id, frame.opening); }} />
    </view> : null}
  </>;
}
