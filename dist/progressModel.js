export function progressPercentage(value) { return Number.isFinite(value) ? Math.max(0, Math.min(100, value)) : 0; }
export function progressStops(color) {
    if (typeof color === 'string')
        return color ? [{ color, percentage: 100 }] : [];
    if (!color?.length)
        return [];
    return color.flatMap((item, index) => typeof item === 'string' ? [{ color: item, percentage: (index + 1) * 100 / color.length }] : Number.isFinite(item.percentage) ? [{ color: item.color, percentage: progressPercentage(item.percentage) }] : []).sort((a, b) => a.percentage - b.percentage);
}
/** Increasing values animate through crossed thresholds, then use the last color. */
export function progressSegments(from, to, stops) {
    if (!stops.length)
        return [{ value: to }];
    if (to <= from)
        return [{ value: to, color: (stops.find(stop => to <= stop.percentage) ?? stops[stops.length - 1])?.color }];
    const crossed = stops.filter(stop => from < stop.percentage && stop.percentage <= to).map(stop => ({ value: stop.percentage, color: stop.color }));
    if (crossed[crossed.length - 1]?.value !== to)
        crossed.push({ value: to, color: stops[stops.length - 1].color });
    return crossed;
}
