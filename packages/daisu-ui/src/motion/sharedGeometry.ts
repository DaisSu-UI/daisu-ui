export type SharedRect = { left: number; top: number; width: number; height: number };

export function validSharedRect(value: unknown): value is SharedRect {
  const rect = value as SharedRect | null;
  return !!rect && [rect.left, rect.top, rect.width, rect.height].every(Number.isFinite)
    && rect.width > 0 && rect.height > 0;
}

/** Both measurements must use the same viewport coordinate system. */
export function sharedFrame(source: SharedRect | undefined, viewport: SharedRect, radius: number) {
  const visible = source && source.left < viewport.left + viewport.width
    && source.top < viewport.top + viewport.height
    && source.left + source.width > viewport.left
    && source.top + source.height > viewport.top;
  return visible ? {
    transform: `translate(${source.left - viewport.left}px, ${source.top - viewport.top}px)`,
    width: `${source.width}px`, height: `${source.height}px`,
    borderRadius: `${Math.max(0, Number.isFinite(radius) ? radius : 0)}px`, opacity: 1,
  } : {
    transform: 'translate(0px, 0px)', width: `${viewport.width}px`,
    height: `${viewport.height}px`, borderRadius: '0px', opacity: 0,
  };
}
