export function fabBounds(width, height, triggerWidth, triggerHeight, gap) {
    const edge = (value) => Number.isFinite(value) ? Math.max(0, value) : 16;
    const minX = Math.min(edge(gap.left), Math.max(0, width - triggerWidth));
    const minY = Math.min(edge(gap.top), Math.max(0, height - triggerHeight));
    return { minX, minY, maxX: Math.max(minX, width - triggerWidth - edge(gap.right)), maxY: Math.max(minY, height - triggerHeight - edge(gap.bottom)) };
}
export function fabPosition(position, bounds) {
    return { x: position.startsWith('left-') ? bounds.minX : position.startsWith('right-') ? bounds.maxX : (bounds.minX + bounds.maxX) / 2, y: position.endsWith('-top') || position === 'top-center' ? bounds.minY : position.endsWith('-bottom') || position === 'bottom-center' ? bounds.maxY : (bounds.minY + bounds.maxY) / 2 };
}
export function clampFab(point, bounds) {
    return { x: Math.min(bounds.maxX, Math.max(bounds.minX, point.x)), y: Math.min(bounds.maxY, Math.max(bounds.minY, point.y)) };
}
export function snapFab(point, bounds) {
    const left = point.x <= (bounds.minX + bounds.maxX) / 2;
    return { ...clampFab(point, bounds), x: left ? bounds.minX : bounds.maxX, direction: (left ? 'right' : 'left') };
}
