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
