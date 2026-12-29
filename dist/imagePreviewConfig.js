const alignments = ['center', 'top', 'bottom', 'left', 'right', 'top-left', 'top-right', 'bottom-left', 'bottom-right'];
function bounded(value, fallback, min, max) {
    return Number.isFinite(value) ? Math.max(min, Math.min(max, value)) : fallback;
}
/** Ignore malformed JSON values without allowing NaN/negative durations into MTS. */
export function resolvePreviewConfig(gesture = {}, slide = {}, maximum = 3) {
    gesture = gesture && typeof gesture === 'object' ? gesture : {};
    slide = slide && typeof slide === 'object' ? slide : {};
    const maxScale = bounded(maximum, 3, 1, 20), minScale = bounded(gesture.minScale, 1, .1, maxScale);
    return {
        minScale, maxScale, initialScale: bounded(gesture.initialScale, Math.max(minScale, 1), minScale, maxScale),
        animationMinScale: bounded(gesture.animationMinScale, minScale, .1, minScale),
        animationMaxScale: bounded(gesture.animationMaxScale, maxScale, maxScale, 20),
        initialAlignment: alignments.includes(gesture.initialAlignment) ? gesture.initialAlignment : 'center',
        speed: bounded(gesture.speed, 1, .01, 10), inertialSpeed: bounded(gesture.inertialSpeed, 0, 0, 1000),
        cacheGesture: gesture.cacheGesture === true, animationDuration: bounded(gesture.animationDuration, 180, 0, 5000),
        slideAxis: slide.slideAxis === 'horizontal' || slide.slideAxis === 'both' ? slide.slideAxis : 'vertical',
        slideDirection: slide.slideDirection === 'negative' || slide.slideDirection === 'both' ? slide.slideDirection : 'positive',
        slideType: slide.slideType === 'wholePage' ? 'wholePage' : 'onlyImage', lockCrossAxis: slide.lockCrossAxis === true,
        scaleAnchor: slide.scaleAnchor === 'center' ? 'center' : 'touch',
        slideMinScale: bounded(slide.minScale, .8, .1, 1), closeThreshold: bounded(slide.closeThreshold, 1 / 6, .001, 2),
        scaleDistance: bounded(slide.scaleDistance, .5, .001, 4), backgroundFadeDistance: bounded(slide.backgroundFadeDistance, .5, .001, 4),
        resetPageDuration: bounded(slide.resetPageDuration, 500, 0, 5000),
    };
}
