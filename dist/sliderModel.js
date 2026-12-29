export function sliderBounds(min, max, step) {
    const lower = Number.isFinite(min) ? min : 0;
    return { min: lower, max: Number.isFinite(max) && max > lower ? max : lower + 100, step: Number.isFinite(step) && step > 0 ? step : 1 };
}
export function snapSliderValue(value, min, max, step) {
    if (!Number.isFinite(value) || value <= min)
        return min;
    if (value >= max)
        return max;
    return Math.min(max, Math.max(min, Number((min + Math.round((value - min) / step) * step).toFixed(10))));
}
export function normalizeSliderValue(value, min, max, step) {
    const snap = (item) => snapSliderValue(item, min, max, step);
    if (typeof value === 'number')
        return snap(value);
    const first = snap(value[0]), second = snap(value[1]);
    return first <= second ? [first, second] : [second, first];
}
export function moveSliderValue(value, candidate, index, min, max, step) {
    const next = snapSliderValue(candidate, min, max, step);
    if (typeof value === 'number')
        return next;
    return index === 0 ? [Math.min(next, value[1]), value[1]] : [value[0], Math.max(next, value[0])];
}
export function sameSliderValue(first, second) {
    return typeof first === 'number' || typeof second === 'number' ? first === second : first[0] === second[0] && first[1] === second[1];
}
