/** Serializable configuration; consumed directly by the main-thread gesture driver. */
export type ImagePreviewInitialAlignment = 'center' | 'top' | 'bottom' | 'left' | 'right' | 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
export type ImagePreviewGestureConfig = {
  /** Resting zoom limits; maxScale remains the existing top-level option. Default 1. */
  minScale?: number;
  /** Initial zoom, clamped between minScale and maxScale. Default 1. */
  initialScale?: number;
  /** Pinch overshoot limits; release returns to the resting limits. Default minScale/maxScale. */
  animationMinScale?: number;
  animationMaxScale?: number;
  /** Initial position when zoomed beyond the fitted image. Default center. */
  initialAlignment?: ImagePreviewInitialAlignment;
  /** Pan/pinch sensitivity, positive, default 1. */
  speed?: number;
  /** Pan momentum time in milliseconds; 0 preserves the previous behavior. */
  inertialSpeed?: number;
  /** Retain each image's zoom/pan while paging in this open session. Default false. */
  cacheGesture?: boolean;
  /** Zoom/pan correction and double-tap duration in milliseconds. Default 180. */
  animationDuration?: number;
};
export type ImagePreviewSlideConfig = {
  /** Trigger/threshold axis. Horizontal/both take precedence over horizontal paging. Default vertical. */
  slideAxis?: 'vertical' | 'horizontal' | 'both';
  /** Positive means down/right, negative up/left. Default positive. */
  slideDirection?: 'positive' | 'negative' | 'both';
  /** Move only the image or also its controls/content. Default onlyImage. */
  slideType?: 'onlyImage' | 'wholePage';
  /** Lock movement to slideAxis; false preserves diagonal finger tracking. Default false. */
  lockCrossAxis?: boolean;
  /** Scaling centre: touch preserves the grabbed point, center matches Flutter's page transform. */
  scaleAnchor?: 'touch' | 'center';
  /** Smallest slide scale relative to the released zoom. Default .8, range .1–1. */
  minScale?: number;
  /** Travel as a fraction of the relevant viewport extent required to close. Default 1/6. */
  closeThreshold?: number;
  /** Viewport fraction used by the shrink curve. Default .5. */
  scaleDistance?: number;
  /** Viewport fraction after which the backdrop is transparent. Default .5. */
  backgroundFadeDistance?: number;
  /** Rebound duration in milliseconds. Default 500. */
  resetPageDuration?: number;
};
export type ImagePreviewSlideEvent = {
  index: number;
  phase: 'start' | 'move' | 'end';
  offset: { x: number; y: number };
  slideOffset: { x: number; y: number };
  viewport: { width: number; height: number };
  scale: number;
  opacity: number;
  willClose: boolean;
};
export type ResolvedPreviewConfig = {
  minScale: number; maxScale: number; initialScale: number;
  animationMinScale: number; animationMaxScale: number;
  initialAlignment: ImagePreviewInitialAlignment; speed: number; inertialSpeed: number;
  cacheGesture: boolean; animationDuration: number;
  slideAxis: 'vertical' | 'horizontal' | 'both'; slideDirection: 'positive' | 'negative' | 'both';
  slideType: 'onlyImage' | 'wholePage'; lockCrossAxis: boolean; scaleAnchor: 'touch' | 'center';
  slideMinScale: number; closeThreshold: number; scaleDistance: number; backgroundFadeDistance: number; resetPageDuration: number;
};
const alignments: readonly ImagePreviewInitialAlignment[] = ['center', 'top', 'bottom', 'left', 'right', 'top-left', 'top-right', 'bottom-left', 'bottom-right'];
function bounded(value: number | undefined, fallback: number, min: number, max: number) {
  return Number.isFinite(value) ? Math.max(min, Math.min(max, value!)) : fallback;
}
/** Ignore malformed JSON values without allowing NaN/negative durations into MTS. */
export function resolvePreviewConfig(gesture: ImagePreviewGestureConfig = {}, slide: ImagePreviewSlideConfig = {}, maximum = 3): ResolvedPreviewConfig {
  gesture = gesture && typeof gesture === 'object' ? gesture : {};
  slide = slide && typeof slide === 'object' ? slide : {};
  const maxScale = bounded(maximum, 3, 1, 20), minScale = bounded(gesture.minScale, 1, .1, maxScale);
  return {
    minScale, maxScale, initialScale: bounded(gesture.initialScale, Math.max(minScale, 1), minScale, maxScale),
    animationMinScale: bounded(gesture.animationMinScale, minScale, .1, minScale),
    animationMaxScale: bounded(gesture.animationMaxScale, maxScale, maxScale, 20),
    initialAlignment: alignments.includes(gesture.initialAlignment!) ? gesture.initialAlignment! : 'center',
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
