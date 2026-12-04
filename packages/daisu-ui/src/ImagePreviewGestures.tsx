import { runOnBackground, runOnMainThread, useEffect, useMainThreadRef, useRef } from '@lynx-js/react';
import type { ReactNode, MainThreadRef } from '@lynx-js/react';
import type { MainThread, CSSProperties } from '@lynx-js/types';
import { useConfigProvider } from './configContext.js';
import { animateStyles } from './motion/animateStyles.js';
import type { MotionStyleSnapshot } from './motion/animateStyles.js';
import type { SharedRect } from './motion/sharedGeometry.js';
import { newPreviewGesture, startPreviewGesture, movePreviewGesture, finishPreviewGesture,
  togglePreviewZoom, previewGestureRect } from './imagePreviewGestureModel.js' with { runtime: 'shared' };
import type { PreviewGesture, PreviewPoint } from './imagePreviewGestureModel.js';
import { SwiperTouchScope } from './swiperTouchScope.js';

type ImageNode = { index: number; node: MainThread.Element; snapshot: MotionStyleSnapshot };
export type PreviewGestureBridge = MainThreadRef<{
  images: ImageNode[]; sizes: Record<number, { width: number; height: number }>;
  rect: SharedRect | null; backdrop: MainThread.Element | null; opacity: number;
}>;
export function usePreviewGestureBridge(): PreviewGestureBridge {
  return useMainThreadRef({ images: [], sizes: {}, rect: null, backdrop: null, opacity: 1 });
}

/** Register all loop duplicates; their transforms must agree before paging reuses them. */
export function ImagePreviewGestureImage({ index, bridge, children }: {
  index: number; bridge: PreviewGestureBridge; children: ReactNode;
}) {
  const previous = useMainThreadRef<MainThread.Element | null>(null);
  function attach(node: MainThread.Element | null) {
    'main thread';
    bridge.current.images = bridge.current.images.filter(item => item.node !== previous.current);
    if (node) bridge.current.images.push({ index, node, snapshot: { x: 0, y: 0, scale: 1 } });
    previous.current = node;
  }
  return <view className="ui-image-preview-image" flatten={false} main-thread:ref={attach}>{children}</view>;
}

/** One owner arbitrates pinch/pan/dismiss against the existing main-thread pager. */
export function ImagePreviewGestures({ bridge, index, session, enabled, zoomable, maxScale, doubleTapScale,
  swipeToClose, onClick, onLongPress, onClose, onClaim, onPressStart, children }: {
  bridge: PreviewGestureBridge; index: number; session: string; enabled: boolean;
  zoomable: boolean; maxScale: number; doubleTapScale: number; swipeToClose: boolean;
  onClick: () => void; onLongPress: () => void; onClose: () => void; onClaim: () => void;
  onPressStart: () => void;
  children: ReactNode;
}) {
  const { motion } = useConfigProvider();
  const seconds = motion.enabled ? motion.reducedMotion ? .1 : .18 : 0;
  const gesture = useMainThreadRef<PreviewGesture>(newPreviewGesture());
  const stops = useMainThreadRef<Array<() => void>>([]);
  const lastTouch = useMainThreadRef(0);
  const lastPhysicalTap = useMainThreadRef(0);
  const browser = typeof SystemInfo !== 'undefined' && ['web', 'web-ssr'].includes(String(SystemInfo.platform).toLowerCase());
  const ios = typeof SystemInfo !== 'undefined' && String(SystemInfo.platform).toLowerCase() === 'ios';
  // Browser gesture arbitration must be declared before the first touch. This
  // Web-only style is never sent to the native Lynx CSS parser.
  const webStyle: (CSSProperties & { touchAction: string }) | undefined = browser ? { touchAction: 'none' } : undefined;
  const latest = useRef({ enabled, index, onClick, onLongPress, onClose, onClaim, onPressStart });
  latest.current = { enabled, index, onClick, onLongPress, onClose, onClaim, onPressStart };
  const pressTimer = useRef<ReturnType<typeof setTimeout>>(), tapTimer = useRef<ReturnType<typeof setTimeout>>();
  const tap = useRef<{ at: number; x: number; y: number }>(), pressFired = useRef(false);
  const mounted = useRef(true), token = useRef(0);
  const cancelPending = () => {
    'background only';
    clearTimeout(pressTimer.current); clearTimeout(tapTimer.current); tap.current = undefined;
  };
  function apply(animated: boolean) {
    'main thread';
    stops.current.forEach(stop => stop()); stops.current = [];
    const s = gesture.current, b = bridge.current;
    const opacity = s.scale < 1 && s.y > 0 ? Math.max(.15, 1 - s.y / Math.max(1, s.height) * 1.2) : 1;
    b.rect = previewGestureRect(s);
    for (const item of b.images) {
      if (item.index !== index) continue;
      if (animated && seconds) {
        const control = animateStyles(item.node, { x: s.x, y: s.y, scale: s.scale }, { duration: seconds, ease: 'easeOut' }, item.snapshot);
        stops.current.push(() => control.stop());
      } else {
        item.node.setStyleProperty('transform', `translate(${s.x}px, ${s.y}px) scale(${s.scale})`);
        Object.assign(item.snapshot, { x: s.x, y: s.y, scale: s.scale });
      }
    }
    if (b.backdrop) {
      if (animated && seconds) {
        const control = animateStyles(b.backdrop, { opacity }, { duration: seconds }, { opacity: b.opacity });
        stops.current.push(() => control.stop());
      } else b.backdrop.setStyleProperty('opacity', String(opacity));
    }
    b.opacity = opacity;
  }
  const longPress = () => {
    'background only';
    if (!latest.current.enabled || pressFired.current) return;
    const ticket = token.current;
    runOnMainThread(() => {
      'main thread';
      const s = gesture.current;
      if (s.moved || s.multiple || s.suppressed) return false;
      s.suppressed = true; return true;
    })().then(allowed => {
      'background only';
      if (!allowed || !mounted.current || ticket !== token.current || !latest.current.enabled || pressFired.current) return;
      pressFired.current = true; cancelPending(); latest.current.onLongPress();
    });
  };
  const beginPress = () => {
    'background only';
    clearTimeout(pressTimer.current); pressFired.current = false;
    latest.current.onPressStart();
    if (browser) pressTimer.current = setTimeout(longPress, 600);
  };
  const claim = () => {
    'background only';
    cancelPending(); latest.current.onClaim();
  };
  const endPress = () => { 'background only'; clearTimeout(pressTimer.current); };
  const close = () => { 'background only'; if (latest.current.enabled) latest.current.onClose(); };
  const clicked = (x: number, y: number) => {
    'background only';
    if (!latest.current.enabled || pressFired.current) return;
    if (!zoomable) { latest.current.onClick(); return; }
    const previous = tap.current, now = Date.now();
    clearTimeout(tapTimer.current);
    if (previous && now - previous.at < 280 && Math.hypot(x - previous.x, y - previous.y) < 32) {
      tap.current = undefined;
      runOnMainThread((point: PreviewPoint) => {
        'main thread';
        togglePreviewZoom(gesture.current, point, maxScale, doubleTapScale); apply(true);
      })({ clientX: x, clientY: y });
    } else {
      tap.current = { at: now, x, y };
      tapTimer.current = setTimeout(() => {
        'background only';
        tap.current = undefined;
        if (mounted.current && latest.current.enabled) latest.current.onClick();
      }, 280);
    }
  };
  function start(points: readonly PreviewPoint[]) {
    'main thread';
    if (!enabled) return false;
    stops.current.forEach(stop => stop()); stops.current = [];
    const s = gesture.current, size = bridge.current.sizes[index];
    if (size) { s.imageWidth = size.width; s.imageHeight = size.height; }
    // Rebase an interrupted snap animation at the currently displayed transform.
    const image = Object.values(bridge.current.images).find(item => item.index === index);
    if (image) { s.scale = Number(image.snapshot.scale ?? s.scale); s.x = Number(image.snapshot.x ?? s.x); s.y = Number(image.snapshot.y ?? s.y); }
    const owned = startPreviewGesture(s, points, zoomable);
    if (points.length === 1) runOnBackground(beginPress)();
    if (owned && points.length > 1) runOnBackground(claim)();
    return owned;
  }
  function move(points: readonly PreviewPoint[]) {
    'main thread';
    if (!enabled) return false;
    const s = gesture.current, wasMoved = s.moved;
    const owned = movePreviewGesture(s, points, maxScale, swipeToClose);
    if (!wasMoved && s.moved) {
      if (owned && s.mode !== 'pending') runOnBackground(claim)();
      else runOnBackground(cancelPending)();
    }
    if (owned && s.mode !== 'pending') apply(false);
    return owned;
  }
  function finish(points: readonly PreviewPoint[], cancelled: boolean) {
    'main thread';
    const s = gesture.current;
    if (s.mode === 'idle') return false;
    const tapped = enabled && !cancelled && !points.length && !s.moved && !s.multiple && !s.suppressed
      && (s.mode === 'pending' || s.mode === 'pan');
    const tapX = s.startX, tapY = s.startY;
    const owned = s.mode !== 'page' && s.mode !== 'pending';
    const dismiss = finishPreviewGesture(s, points, cancelled || !enabled, swipeToClose);
    runOnBackground(endPress)();
    if (dismiss) { apply(false); runOnBackground(close)(); }
    else if (!points.length || cancelled) apply(true);
    if (tapped) { lastPhysicalTap.current = Date.now(); runOnBackground(clicked)(tapX, tapY); }
    return owned;
  }
  useEffect(() => {
    token.current++; cancelPending();
    runOnMainThread(() => {
      'main thread';
      stops.current.forEach(stop => stop()); stops.current = [];
      const old = gesture.current;
      gesture.current = { ...newPreviewGesture(), width: old.width, height: old.height };
      bridge.current.rect = null;
      for (const item of Object.values(bridge.current.images)) {
        item.node.setStyleProperty('transform', 'translate(0px, 0px) scale(1)');
        Object.assign(item.snapshot, { x: 0, y: 0, scale: 1 });
      }
    })();
  }, [index, session, zoomable, maxScale, doubleTapScale, swipeToClose]);
  useEffect(() => {
    if (enabled) return;
    token.current++; cancelPending();
    runOnMainThread(() => {
      'main thread';
      stops.current.forEach(stop => stop()); stops.current = [];
      const s = gesture.current, image = bridge.current.images.find(item => item.index === index);
      if (image) {
        s.x = Number(image.snapshot.x ?? s.x); s.y = Number(image.snapshot.y ?? s.y);
        s.scale = Number(image.snapshot.scale ?? s.scale);
        bridge.current.rect = previewGestureRect(s);
      }
    })();
  }, [enabled]);
  useEffect(() => { mounted.current = true; return () => {
    mounted.current = false; token.current++; cancelPending();
    runOnMainThread(() => { 'main thread'; stops.current.forEach(stop => stop()); stops.current = []; bridge.current.rect = null; })();
  }; }, []);
  return <view className="ui-image-preview-gestures" flatten={false} style={webStyle} ios-enable-simultaneous-touch={ios || undefined}
    main-thread:bindlayoutchange={event => {
      'main thread';
      const s = gesture.current;
      if (s.width !== event.detail.width || s.height !== event.detail.height) {
        s.width = event.detail.width; s.height = event.detail.height;
        s.scale = 1; s.x = 0; s.y = 0; s.mode = 'idle'; s.suppressed = true;
        apply(false); runOnBackground(cancelPending)();
      }
    }}
    main-thread:capture-bindtouchstart={event => { 'main thread'; lastTouch.current = Date.now(); if (start(event.touches)) event.stopPropagation(); }}
    main-thread:capture-bindtouchmove={event => { 'main thread'; if (move(event.touches)) event.stopPropagation(); }}
    main-thread:capture-bindtouchend={event => { 'main thread'; if (finish(event.touches, false)) event.stopPropagation(); }}
    main-thread:capture-bindtouchcancel={event => { 'main thread'; if (finish([], true)) event.stopPropagation(); }}
    main-thread:capture-bindmousedown={event => {
      'main thread';
      if (event.button !== 0 || Date.now() - lastTouch.current < 700) return;
      if (start([{ clientX: event.clientX, clientY: event.clientY }])) event.stopPropagation();
    }}
    main-thread:capture-bindmousemove={event => {
      'main thread';
      if (!(event.buttons & 1) || Date.now() - lastTouch.current < 700) return;
      if (move([{ clientX: event.clientX, clientY: event.clientY }])) event.stopPropagation();
    }}
    main-thread:capture-bindmouseup={event => { 'main thread'; if (Date.now() - lastTouch.current >= 700 && finish([], false)) event.stopPropagation(); }}
    main-thread:capture-bindtap={event => {
      'main thread';
      event.stopPropagation();
      // Physical taps are recognized at release, including after an owned pinch;
      // keep an event-only fallback for accessibility without counting twice.
      if (enabled && !gesture.current.suppressed && Date.now() - lastPhysicalTap.current > 500)
        runOnBackground(clicked)(event.detail.x, event.detail.y);
    }}
  ><SwiperTouchScope.Provider value={ios}>{children}</SwiperTouchScope.Provider></view>;
}
