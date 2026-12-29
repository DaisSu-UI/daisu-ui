import type { ResolvedPreviewConfig } from './imagePreviewConfig.js';
/** Serializable geometry shared by the main-thread gesture driver and its tests. */
export type PreviewPoint = {
    clientX: number;
    clientY: number;
    identifier?: number;
};
/** Native touchend includes lifted pointers in touches; Web already removes them.
 * Use page coordinates on native because client coordinates include host chrome. */
export declare function previewEventPoints(touches: readonly (PreviewPoint & {
    pageX?: number;
    pageY?: number;
})[], changedTouches: readonly PreviewPoint[], ended: boolean, browser: boolean): PreviewPoint[];
export type PreviewGesture = {
    config: ResolvedPreviewConfig;
    width: number;
    height: number;
    imageWidth: number;
    imageHeight: number;
    scale: number;
    x: number;
    y: number;
    mode: 'idle' | 'pending' | 'page' | 'pinch' | 'pan' | 'dismiss';
    startX: number;
    startY: number;
    startScale: number;
    startOffsetX: number;
    startOffsetY: number;
    distance: number;
    dismissDistance: number;
    startDismissDistance: number;
    slideX: number;
    slideY: number;
    startSlideX: number;
    startSlideY: number;
    returnScale: number;
    rebounding: boolean;
    velocityX: number;
    velocityY: number;
    lastX: number;
    lastY: number;
    lastAt: number;
    moved: boolean;
    multiple: boolean;
    suppressed: boolean;
};
export declare function newPreviewGesture(config?: ResolvedPreviewConfig): PreviewGesture;
export declare function previewMaxScale(value: number): number;
export declare function previewFit(s: PreviewGesture): {
    width: number;
    height: number;
};
export declare function previewPanLimits(s: PreviewGesture): {
    x: number;
    y: number;
};
export declare function clampPreviewPan(s: PreviewGesture): void;
export declare function initializePreviewGesture(s: PreviewGesture): void;
export declare function previewSlideExtent(s: PreviewGesture): number;
export declare function startPreviewGesture(s: PreviewGesture, points: readonly PreviewPoint[], zoomable: boolean): boolean;
export declare function movePreviewGesture(s: PreviewGesture, points: readonly PreviewPoint[], maxScale: number, swipeToClose: boolean): boolean;
export declare function finishPreviewGesture(s: PreviewGesture, points: readonly PreviewPoint[], cancelled: boolean, swipeToClose: boolean): boolean;
export declare function togglePreviewZoom(s: PreviewGesture, point: PreviewPoint, maxScale: number, doubleTapScale: number): void;
export declare function previewDismissOpacity(s: PreviewGesture): number;
export declare function previewGestureRect(s: PreviewGesture): {
    left: number;
    top: number;
    width: number;
    height: number;
};
