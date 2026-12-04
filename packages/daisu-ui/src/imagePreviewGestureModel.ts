/** Serializable geometry shared by the main-thread gesture driver and its tests. */
export type PreviewPoint = { clientX: number; clientY: number; identifier?: number };
export type PreviewGesture = {
  width: number; height: number; imageWidth: number; imageHeight: number;
  scale: number; x: number; y: number;
  mode: 'idle' | 'pending' | 'page' | 'pinch' | 'pan' | 'dismiss';
  startX: number; startY: number; startScale: number; startOffsetX: number; startOffsetY: number;
  distance: number; moved: boolean; multiple: boolean; suppressed: boolean;
};
export function newPreviewGesture(): PreviewGesture {
  return { width: 0, height: 0, imageWidth: 0, imageHeight: 0, scale: 1, x: 0, y: 0,
    mode: 'idle', startX: 0, startY: 0, startScale: 1, startOffsetX: 0, startOffsetY: 0,
    distance: 0, moved: false, multiple: false, suppressed: false };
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
export function clampPreviewPan(s: PreviewGesture) {
  const fitted = previewFit(s);
  const limitX = Math.max(0, (fitted.width * s.scale - s.width) / 2);
  const limitY = Math.max(0, (fitted.height * s.scale - s.height) / 2);
  s.x = Math.min(limitX, Math.max(-limitX, s.x));
  s.y = Math.min(limitY, Math.max(-limitY, s.y));
}
export function startPreviewGesture(s: PreviewGesture, points: readonly PreviewPoint[], zoomable: boolean) {
  const a = points[0], b = points[1];
  if (!a || !Number.isFinite(a.clientX) || !Number.isFinite(a.clientY)) return false;
  if (s.mode === 'idle' || points.length === 1) { s.moved = false; s.multiple = false; s.suppressed = false; }
  s.startOffsetX = s.x; s.startOffsetY = s.y; s.startScale = s.scale;
  if (b) {
    s.multiple = true; s.suppressed = true;
    s.mode = zoomable ? 'pinch' : 'pan';
    s.distance = Math.max(1, Math.hypot(b.clientX - a.clientX, b.clientY - a.clientY));
    s.startX = (a.clientX + b.clientX) / 2; s.startY = (a.clientY + b.clientY) / 2;
  } else {
    s.mode = s.scale > 1.01 ? 'pan' : 'pending';
    s.startX = a.clientX; s.startY = a.clientY;
  }
  return s.mode !== 'pending';
}
export function movePreviewGesture(s: PreviewGesture, points: readonly PreviewPoint[], maxScale: number, swipeToClose: boolean) {
  const a = points[0], b = points[1];
  if (!a || s.mode === 'idle' || !Number.isFinite(a.clientX) || !Number.isFinite(a.clientY)) return false;
  if (s.mode === 'pinch' && b) {
    const distance = Math.hypot(b.clientX - a.clientX, b.clientY - a.clientY);
    s.scale = Math.min(previewMaxScale(maxScale), Math.max(1, s.startScale * distance / s.distance));
    const ratio = s.scale / s.startScale;
    const centerX = (a.clientX + b.clientX) / 2 - s.width / 2;
    const centerY = (a.clientY + b.clientY) / 2 - s.height / 2;
    s.x = centerX - (s.startX - s.width / 2 - s.startOffsetX) * ratio;
    s.y = centerY - (s.startY - s.height / 2 - s.startOffsetY) * ratio;
    s.moved = true; clampPreviewPan(s); return true;
  }
  const dx = a.clientX - s.startX, dy = a.clientY - s.startY;
  if (Math.hypot(dx, dy) > 8) { s.moved = true; s.suppressed = true; }
  if (s.mode === 'pending' && s.moved) {
    s.mode = Math.abs(dx) > Math.abs(dy) ? 'page' : swipeToClose && dy > 0 ? 'dismiss' : 'pan';
  }
  if (s.mode === 'pan') {
    s.x = s.startOffsetX + dx; s.y = s.startOffsetY + dy;
    clampPreviewPan(s); return true;
  }
  if (s.mode === 'dismiss') {
    s.y = Math.max(0, dy); s.x = dx * .35;
    s.scale = Math.max(.65, 1 - s.y / Math.max(1, s.height) * .45);
    return true;
  }
  return s.mode !== 'page';
}
export function finishPreviewGesture(s: PreviewGesture, points: readonly PreviewPoint[], cancelled: boolean, swipeToClose: boolean) {
  if (points.length && !cancelled) {
    // Pinch → one finger remains a pan; it must never become a dismiss or tap.
    s.startX = points[0]!.clientX; s.startY = points[0]!.clientY;
    s.startOffsetX = s.x; s.startOffsetY = s.y; s.startScale = s.scale;
    s.mode = 'pan'; s.suppressed = true;
    return false;
  }
  const close = !cancelled && swipeToClose && s.mode === 'dismiss' && !s.multiple
    && s.y >= Math.min(160, Math.max(72, s.height * .18));
  if (!close) {
    if (s.mode === 'dismiss' || s.scale <= 1.01) { s.scale = 1; s.x = 0; s.y = 0; }
    clampPreviewPan(s);
  }
  s.mode = 'idle';
  return close;
}
export function togglePreviewZoom(s: PreviewGesture, point: PreviewPoint, maxScale: number, doubleTapScale: number) {
  if (s.scale > 1.01) { s.scale = 1; s.x = 0; s.y = 0; }
  else {
    s.scale = Math.min(previewMaxScale(maxScale), Math.max(1, Number.isFinite(doubleTapScale) ? doubleTapScale : 2));
    s.x = (s.width / 2 - point.clientX) * (s.scale - 1);
    s.y = (s.height / 2 - point.clientY) * (s.scale - 1);
    clampPreviewPan(s);
  }
}
export function previewGestureRect(s: PreviewGesture) {
  const fit = previewFit(s), width = fit.width * s.scale, height = fit.height * s.scale;
  return { left: (s.width - width) / 2 + s.x, top: (s.height - height) / 2 + s.y, width, height };
}
