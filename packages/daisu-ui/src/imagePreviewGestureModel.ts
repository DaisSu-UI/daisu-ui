import { resolvePreviewConfig } from './imagePreviewConfig.js';
import type { ResolvedPreviewConfig } from './imagePreviewConfig.js';
/** Serializable geometry shared by the main-thread gesture driver and its tests. */
export type PreviewPoint = { clientX: number; clientY: number; identifier?: number };
/** Native touchend includes lifted pointers in touches; Web already removes them.
 * Use page coordinates on native because client coordinates include host chrome. */
export function previewEventPoints(
  touches: readonly (PreviewPoint & { pageX?: number; pageY?: number })[],
  changedTouches: readonly PreviewPoint[],
  ended: boolean,
  browser: boolean,
): PreviewPoint[] {
  const active = ended
    ? touches.filter(point => !changedTouches.some(changed =>
      point.identifier !== undefined && changed.identifier === point.identifier))
    : touches;
  return active.map(point => ({
    identifier: point.identifier,
    clientX: !browser && Number.isFinite(point.pageX) ? point.pageX! : point.clientX,
    clientY: !browser && Number.isFinite(point.pageY) ? point.pageY! : point.clientY,
  }));
}
export type PreviewGesture = {
  config: ResolvedPreviewConfig;
  width: number; height: number; imageWidth: number; imageHeight: number;
  scale: number; x: number; y: number;
  mode: 'idle' | 'pending' | 'page' | 'pinch' | 'pan' | 'dismiss';
  startX: number; startY: number; startScale: number; startOffsetX: number; startOffsetY: number;
  distance: number; dismissDistance: number; startDismissDistance: number;
  slideX: number; slideY: number; startSlideX: number; startSlideY: number;
  returnScale: number; rebounding: boolean;
  velocityX: number; velocityY: number; lastX: number; lastY: number; lastAt: number;
  moved: boolean; multiple: boolean; suppressed: boolean;
};
export function newPreviewGesture(config = resolvePreviewConfig()): PreviewGesture {
  return { config, width: 0, height: 0, imageWidth: 0, imageHeight: 0, scale: config.initialScale, x: 0, y: 0,
    mode: 'idle', startX: 0, startY: 0, startScale: config.initialScale, startOffsetX: 0, startOffsetY: 0,
    distance: 0, dismissDistance: 0, startDismissDistance: 0, slideX: 0, slideY: 0, startSlideX: 0, startSlideY: 0,
    returnScale: config.initialScale, rebounding: false, velocityX: 0, velocityY: 0, lastX: 0, lastY: 0, lastAt: 0,
    moved: false, multiple: false, suppressed: false };
}
export function previewMaxScale(value: number) {
  return Number.isFinite(value) ? Math.max(1, Math.min(20, value)) : 3;
}
export function previewFit(s: PreviewGesture) {
  const ratio = s.imageWidth > 0 && s.imageHeight > 0
    ? Math.min(s.width / s.imageWidth, s.height / s.imageHeight) : 1;
  return { width: s.imageWidth > 0 ? s.imageWidth * ratio : s.width,
    height: s.imageHeight > 0 ? s.imageHeight * ratio : s.height };
}
export function previewPanLimits(s: PreviewGesture) {
  const fitted = previewFit(s);
  return { x: Math.max(0, (fitted.width * s.scale - s.width) / 2), y: Math.max(0, (fitted.height * s.scale - s.height) / 2) };
}
export function clampPreviewPan(s: PreviewGesture) {
  const limits = previewPanLimits(s);
  s.x = Math.min(limits.x, Math.max(-limits.x, s.x)); s.y = Math.min(limits.y, Math.max(-limits.y, s.y));
}
export function initializePreviewGesture(s: PreviewGesture) {
  s.scale = s.config.initialScale; s.returnScale = s.scale;
  const limits = previewPanLimits(s), alignment = s.config.initialAlignment;
  s.x = alignment.includes('left') ? limits.x : alignment.includes('right') ? -limits.x : 0;
  s.y = alignment.includes('top') ? limits.y : alignment.includes('bottom') ? -limits.y : 0;
}
export function previewSlideExtent(s: PreviewGesture) {
  return Math.max(1, s.config.slideAxis === 'both' ? Math.hypot(s.width, s.height) : s.config.slideAxis === 'horizontal' ? s.width : s.height);
}
function slideDistance(s: PreviewGesture) {
  return s.config.slideAxis === 'both' ? Math.hypot(s.slideX, s.slideY) : s.config.slideAxis === 'horizontal' ? Math.abs(s.slideX) : Math.abs(s.slideY);
}
function directionAllowed(s: PreviewGesture, x: number, y: number) {
  const axis = s.config.slideAxis, value = axis === 'horizontal' ? x : axis === 'vertical' ? y : Math.abs(x) > Math.abs(y) ? x : y;
  return s.config.slideDirection === 'both' || (s.config.slideDirection === 'positive' ? value > 0 : value < 0);
}
export function startPreviewGesture(s: PreviewGesture, points: readonly PreviewPoint[], zoomable: boolean) {
  const a = points[0], b = points[1];
  if (!a || !Number.isFinite(a.clientX) || !Number.isFinite(a.clientY)) return false;
  if (s.mode === 'idle' || points.length === 1) { s.moved = false; s.multiple = false; s.suppressed = false; }
  // Recover the interrupted slide from displayed values, including zoom < 1.
  const sliding = s.mode === 'dismiss' || s.rebounding;
  if (sliding && s.scale < s.returnScale - .001) {
    const factor = s.scale / s.returnScale, touch = s.config.scaleAnchor === 'touch';
    s.slideX = s.config.slideAxis === 'vertical' ? 0 : s.x - (touch ? (1 - factor) * (s.startX - s.width / 2) : 0);
    s.slideY = s.config.slideAxis === 'horizontal' ? 0 : s.y - (touch ? (1 - factor) * (s.startY - s.height / 2) : 0);
  } else { s.slideX = 0; s.slideY = 0; s.returnScale = s.scale; s.rebounding = false; }
  s.dismissDistance = slideDistance(s); s.startDismissDistance = s.dismissDistance;
  s.startSlideX = s.slideX; s.startSlideY = s.slideY;
  s.startOffsetX = s.x; s.startOffsetY = s.y; s.startScale = s.scale;
  s.lastX = a.clientX; s.lastY = a.clientY; s.lastAt = Date.now(); s.velocityX = 0; s.velocityY = 0;
  if (b) {
    s.dismissDistance = 0; s.startDismissDistance = 0; s.slideX = 0; s.slideY = 0; s.rebounding = false;
    s.multiple = true; s.suppressed = true; s.mode = zoomable ? 'pinch' : 'pan';
    s.distance = Math.max(1, Math.hypot(b.clientX - a.clientX, b.clientY - a.clientY));
    s.startX = (a.clientX + b.clientX) / 2; s.startY = (a.clientY + b.clientY) / 2;
  } else {
    s.mode = s.scale > 1.01 ? 'pan' : sliding && s.dismissDistance > .01 ? 'dismiss' : 'pending';
    s.startX = a.clientX; s.startY = a.clientY;
  }
  return s.mode !== 'pending';
}
export function movePreviewGesture(s: PreviewGesture, points: readonly PreviewPoint[], maxScale: number, swipeToClose: boolean) {
  const a = points[0], b = points[1], c = s.config;
  if (!a || s.mode === 'idle' || !Number.isFinite(a.clientX) || !Number.isFinite(a.clientY)) return false;
  if (s.mode === 'pinch' && b) {
    const distance = Math.hypot(b.clientX - a.clientX, b.clientY - a.clientY);
    const ceiling = previewMaxScale(maxScale) === c.maxScale ? c.animationMaxScale : previewMaxScale(maxScale);
    s.scale = Math.min(ceiling, Math.max(c.animationMinScale, s.startScale * Math.max(.01, 1 + (distance / s.distance - 1) * c.speed)));
    const ratio = s.scale / s.startScale;
    const centerX = (a.clientX + b.clientX) / 2 - s.width / 2, centerY = (a.clientY + b.clientY) / 2 - s.height / 2;
    s.x = centerX - (s.startX - s.width / 2 - s.startOffsetX) * ratio;
    s.y = centerY - (s.startY - s.height / 2 - s.startOffsetY) * ratio;
    s.moved = true; clampPreviewPan(s); return true;
  }
  const dx = a.clientX - s.startX, dy = a.clientY - s.startY;
  if (Math.hypot(dx, dy) > 8) { s.moved = true; s.suppressed = true; }
  if (s.mode === 'pending' && s.moved) {
    const horizontal = Math.abs(dx) > Math.abs(dy);
    const matches = c.slideAxis === 'both' || (c.slideAxis === 'horizontal') === horizontal;
    s.mode = swipeToClose && matches && directionAllowed(s, dx, dy) ? 'dismiss' : horizontal ? 'page' : 'pan';
    if (s.mode === 'dismiss') { s.returnScale = s.startScale; s.rebounding = false; }
  }
  if (s.mode === 'pan') {
    const now = Date.now(), elapsed = Math.max(1, now - s.lastAt);
    s.velocityX = elapsed > 100 ? 0 : Math.max(-4, Math.min(4, (a.clientX - s.lastX) / elapsed * c.speed));
    s.velocityY = elapsed > 100 ? 0 : Math.max(-4, Math.min(4, (a.clientY - s.lastY) / elapsed * c.speed));
    s.lastX = a.clientX; s.lastY = a.clientY; s.lastAt = now;
    s.x = s.startOffsetX + dx * c.speed; s.y = s.startOffsetY + dy * c.speed;
    clampPreviewPan(s); return true;
  }
  if (s.mode === 'dismiss') {
    s.slideX = c.slideAxis === 'vertical' ? 0 : s.startSlideX + dx;
    s.slideY = c.slideAxis === 'horizontal' ? 0 : s.startSlideY + dy;
    if (c.slideAxis !== 'both' && c.slideDirection !== 'both') {
      if (c.slideAxis === 'horizontal') s.slideX = c.slideDirection === 'positive' ? Math.max(0, s.slideX) : Math.min(0, s.slideX);
      else s.slideY = c.slideDirection === 'positive' ? Math.max(0, s.slideY) : Math.min(0, s.slideY);
    }
    s.dismissDistance = slideDistance(s);
    s.scale = s.returnScale * Math.max(c.slideMinScale, 1 - s.dismissDistance / (previewSlideExtent(s) * c.scaleDistance));
    const ratio = s.scale / s.startScale;
    const travelX = c.slideAxis === 'vertical' ? c.lockCrossAxis ? 0 : dx : s.slideX - s.startSlideX;
    const travelY = c.slideAxis === 'horizontal' ? c.lockCrossAxis ? 0 : dy : s.slideY - s.startSlideY;
    const touch = c.scaleAnchor === 'touch';
    s.x = travelX + (touch ? (s.startX - s.width / 2) * (1 - ratio) + s.startOffsetX * ratio : s.startOffsetX);
    s.y = travelY + (touch ? (s.startY - s.height / 2) * (1 - ratio) + s.startOffsetY * ratio : s.startOffsetY);
    return true;
  }
  return s.mode !== 'page';
}
export function finishPreviewGesture(s: PreviewGesture, points: readonly PreviewPoint[], cancelled: boolean, swipeToClose: boolean) {
  if (points.length && !cancelled) {
    s.startX = points[0]!.clientX; s.startY = points[0]!.clientY;
    s.startOffsetX = s.x; s.startOffsetY = s.y; s.startScale = s.scale; s.mode = 'pan'; s.suppressed = true;
    return false;
  }
  const c = s.config, wasDismiss = s.mode === 'dismiss';
  const close = !cancelled && swipeToClose && wasDismiss && !s.multiple && directionAllowed(s, s.slideX, s.slideY)
    && s.dismissDistance > previewSlideExtent(s) * c.closeThreshold;
  // Retain the page transform until the exit driver takes over at release.
  if (close) s.rebounding = true;
  if (!close) {
    if (wasDismiss) { s.scale = s.returnScale; s.x = 0; s.y = 0; s.dismissDistance = 0; s.rebounding = true; }
    else {
      s.scale = Math.min(c.maxScale, Math.max(c.minScale, s.scale));
      if (!cancelled && s.mode === 'pan' && s.scale > 1 && Date.now() - s.lastAt < 100) {
        s.x += s.velocityX * c.inertialSpeed; s.y += s.velocityY * c.inertialSpeed;
      }
      if (s.scale <= 1) { s.x = 0; s.y = 0; }
    }
    clampPreviewPan(s);
  }
  s.mode = 'idle'; return close;
}
export function togglePreviewZoom(s: PreviewGesture, point: PreviewPoint, maxScale: number, doubleTapScale: number) {
  s.dismissDistance = 0; s.slideX = 0; s.slideY = 0; s.rebounding = false;
  const rest = Math.max(1, s.config.minScale);
  if (s.scale > rest + .01) { s.scale = rest; s.x = 0; s.y = 0; }
  else {
    const target = Math.min(previewMaxScale(maxScale), Math.max(rest, Number.isFinite(doubleTapScale) ? doubleTapScale : 2));
    const ratio = target / s.scale;
    s.x = point.clientX - s.width / 2 - (point.clientX - s.width / 2 - s.x) * ratio;
    s.y = point.clientY - s.height / 2 - (point.clientY - s.height / 2 - s.y) * ratio;
    s.scale = target; clampPreviewPan(s);
  }
}
export function previewDismissOpacity(s: PreviewGesture) {
  return Math.max(0, Math.min(1, 1 - s.dismissDistance / (previewSlideExtent(s) * s.config.backgroundFadeDistance)));
}
export function previewGestureRect(s: PreviewGesture) {
  const fit = previewFit(s), width = fit.width * s.scale, height = fit.height * s.scale;
  return { left: (s.width - width) / 2 + s.x, top: (s.height - height) / 2 + s.y, width, height };
}
