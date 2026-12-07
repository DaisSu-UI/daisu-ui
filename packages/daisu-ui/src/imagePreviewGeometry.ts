import type { SharedRect } from './motion/sharedGeometry.js';
import { validSharedRect } from './motion/sharedGeometry.js';

export function previewImageFrame(viewport: SharedRect, image: { width: number; height: number }) {
  if (!validSharedRect(viewport) || !Number.isFinite(image.width) || !Number.isFinite(image.height) || image.width <= 0 || image.height <= 0) return;
  const scale = Math.min(viewport.width / image.width, viewport.height / image.height);
  const width = image.width * scale, height = image.height * scale;
  return { left: (viewport.width - width) / 2, top: (viewport.height - height) / 2, width, height };
}

/** Partly clipped/offscreen thumbnails use a fade instead of exposing hidden content. */
export function previewSourceFrame(source: SharedRect | undefined, viewport: SharedRect) {
  if (!validSharedRect(source) || !validSharedRect(viewport)) return;
  if (source.left < viewport.left || source.top < viewport.top || source.left + source.width > viewport.left + viewport.width || source.top + source.height > viewport.top + viewport.height) return;
  return { ...source, left: source.left - viewport.left, top: source.top - viewport.top };
}

/** Gesture rectangles are already local to the preview, just like fitted frames. */
export function previewReturnFrame(viewport: SharedRect, size: { width: number; height: number } | undefined, current?: SharedRect | null) {
  if (validSharedRect(current)) return { ...current };
  return size ? previewImageFrame(viewport, size) : undefined;
}

/** The gesture scales a viewport-sized wrapper around its centre. */
export function previewTransformedFrame(viewport: SharedRect, size: { width: number; height: number }, transform?: Record<string, string | number>) {
  const fitted = previewImageFrame(viewport, size);
  if (!fitted) return;
  const scale = Number(transform?.scale ?? 1), x = Number(transform?.x ?? 0), y = Number(transform?.y ?? 0);
  if (![scale, x, y].every(Number.isFinite) || scale <= 0) return;
  const width = fitted.width * scale, height = fitted.height * scale;
  return { left: (viewport.width - width) / 2 + x, top: (viewport.height - height) / 2 + y, width, height };
}

/** Image and optional whole-page transforms share the viewport centre. */
export function previewComposedTransform(image?: Record<string, string | number>, page?: Record<string, string | number>) {
  const pageScale = Number(page?.scale ?? 1);
  return { scale: Number(image?.scale ?? 1) * pageScale,
    x: Number(page?.x ?? 0) + Number(image?.x ?? 0) * pageScale,
    y: Number(page?.y ?? 0) + Number(image?.y ?? 0) * pageScale };
}
