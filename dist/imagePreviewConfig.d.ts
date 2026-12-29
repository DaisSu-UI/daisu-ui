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
    offset: {
        x: number;
        y: number;
    };
    slideOffset: {
        x: number;
        y: number;
    };
    viewport: {
        width: number;
        height: number;
    };
    scale: number;
    opacity: number;
    willClose: boolean;
};
export type ResolvedPreviewConfig = {
    minScale: number;
    maxScale: number;
    initialScale: number;
    animationMinScale: number;
    animationMaxScale: number;
    initialAlignment: ImagePreviewInitialAlignment;
    speed: number;
    inertialSpeed: number;
    cacheGesture: boolean;
    animationDuration: number;
    slideAxis: 'vertical' | 'horizontal' | 'both';
    slideDirection: 'positive' | 'negative' | 'both';
    slideType: 'onlyImage' | 'wholePage';
    lockCrossAxis: boolean;
    scaleAnchor: 'touch' | 'center';
    slideMinScale: number;
    closeThreshold: number;
    scaleDistance: number;
    backgroundFadeDistance: number;
    resetPageDuration: number;
};
/** Ignore malformed JSON values without allowing NaN/negative durations into MTS. */
export declare function resolvePreviewConfig(gesture?: ImagePreviewGestureConfig, slide?: ImagePreviewSlideConfig, maximum?: number): ResolvedPreviewConfig;
