import { cropperAspect, cropperFrame, cropperGeometry, cropperExportSize } from './imgCropperModel.js';
import type { CropperSize } from './imgCropperModel.js';
import type { ImageEditorExportRequest, ImageEditorSource } from './imageEditorAdapter.js';
export type ImageEditorDraft = {
  rotation: 0 | 90 | 180 | 270; flipX: boolean; flipY: boolean;
  aspectRatio: string; frameX: number; frameY: number;
  zoom: number; panX: number; panY: number;
};
export type ImageEditorPoint = { x: number; y: number };
export type ImageEditorGesture = { points: ImageEditorPoint[]; start: ImageEditorDraft; corner?: number };
export function newImageEditorDraft(aspectRatio = 'original'): ImageEditorDraft {
  return { rotation: 0, flipX: false, flipY: false, aspectRatio, frameX: 1, frameY: 1, zoom: 1, panX: 0, panY: 0 };
}
export function imageEditorAspect(value: string) {
  if (value !== 'original' && value !== 'free') cropperAspect(value);
  return value;
}
export function imageEditorGeometry(source: ImageEditorSource, viewport: CropperSize, draft: ImageEditorDraft, maxScale = 8) {
  const rotated = draft.rotation % 180 !== 0;
  const rotatedWidth = rotated ? source.height : source.width, rotatedHeight = rotated ? source.width : source.height;
  const ratio = ['original', 'free'].includes(draft.aspectRatio) ? `${rotatedWidth}:${rotatedHeight}` : draft.aspectRatio;
  const base = cropperFrame(viewport, ratio);
  const frame = { width: base.width * draft.frameX, height: base.height * draft.frameY };
  const g = cropperGeometry(source, frame, { rotation: draft.rotation, zoom: draft.zoom,
    offsetX: draft.panX * frame.width, offsetY: draft.panY * frame.height }, maxScale);
  return { ...g, frame, base, rotatedWidth, rotatedHeight,
    x: (viewport.width - frame.width) / 2, y: (viewport.height - frame.height) / 2 };
}
export function constrainImageEditor(source: ImageEditorSource, viewport: CropperSize, draft: ImageEditorDraft, maxScale = 8): ImageEditorDraft {
  const g = imageEditorGeometry(source, viewport, draft, maxScale);
  return { ...draft, zoom: g.zoom, panX: g.offsetX / g.frame.width, panY: g.offsetY / g.frame.height };
}
export function moveImageEditor(source: ImageEditorSource, viewport: CropperSize, gesture: ImageEditorGesture,
  points: ImageEditorPoint[], maxScale = 8): ImageEditorDraft {
  const before = gesture.points, start = gesture.start, a = before[0], b = points[0];
  if (!a || !b) return start;
  const g = imageEditorGeometry(source, viewport, start, maxScale), next = { ...start };
  if (gesture.corner !== undefined) {
    const sx = gesture.corner % 2 ? 1 : -1, sy = gesture.corner < 2 ? -1 : 1;
    const fx = Math.min(1, Math.max(Math.min(48 / g.base.width, 1), start.frameX + sx * 2 * (b.x - a.x) / g.base.width));
    const fy = Math.min(1, Math.max(Math.min(48 / g.base.height, 1), start.frameY + sy * 2 * (b.y - a.y) / g.base.height));
    if (start.aspectRatio === 'free') { next.frameX = fx; next.frameY = fy; }
    else { next.frameX = next.frameY = Math.max(fx, fy); }
  } else if (before.length >= 2 && points.length >= 2) {
    const c = before[1]!, d = points[1]!;
    const ratio = Math.hypot(b.x - d.x, b.y - d.y) / Math.max(1, Math.hypot(a.x - c.x, a.y - c.y));
    next.zoom = Math.min(maxScale, Math.max(1, start.zoom * ratio));
    const scale = next.zoom / start.zoom;
    next.panX = (g.offsetX * scale + (b.x + d.x) / 2 - viewport.width / 2 - ((a.x + c.x) / 2 - viewport.width / 2) * scale) / g.frame.width;
    next.panY = (g.offsetY * scale + (b.y + d.y) / 2 - viewport.height / 2 - ((a.y + c.y) / 2 - viewport.height / 2) * scale) / g.frame.height;
  } else {
    next.panX += (b.x - a.x) / g.frame.width; next.panY += (b.y - a.y) / g.frame.height;
  }
  return constrainImageEditor(source, viewport, next, maxScale);
}
export function imageEditorRequest(source: ImageEditorSource, viewport: CropperSize, draft: ImageEditorDraft,
  options: { maxScale?: number; maxOutputSize?: number; exportScale?: number; fileType?: 'png' | 'jpg'; quality?: number } = {}): ImageEditorExportRequest {
  imageEditorAspect(draft.aspectRatio);
  const g = imageEditorGeometry(source, viewport, draft, options.maxScale);
  const width = Math.min(g.rotatedWidth, g.frame.width / g.scale), height = Math.min(g.rotatedHeight, g.frame.height / g.scale);
  const crop = { x: Math.max(0, Math.min(g.rotatedWidth - width, (g.rotatedWidth - width) / 2 - g.offsetX / g.scale)),
    y: Math.max(0, Math.min(g.rotatedHeight - height, (g.rotatedHeight - height) / 2 - g.offsetY / g.scale)), width, height };
  const limit = options.maxOutputSize ?? 4096;
  if (!Number.isFinite(limit) || limit < 1 || limit > 4096 || !Number.isFinite(options.quality ?? 1)
    || (options.quality ?? 1) < 0 || (options.quality ?? 1) > 1) throw new Error('Invalid image output options');
  const ratio = Math.min(1, limit / width, limit / height);
  const output = options.exportScale === undefined
    ? { width: Math.max(1, Math.round(width * ratio)), height: Math.max(1, Math.round(height * ratio)) }
    : cropperExportSize(g.frame, options.exportScale);
  return { version: 1, source, rotation: draft.rotation, flipX: draft.flipX, flipY: draft.flipY, crop,
    output: { ...output, fileType: options.fileType ?? 'png', quality: options.quality ?? 1 } };
}
