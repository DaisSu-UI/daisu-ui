import type { SharedRect } from './motion/sharedGeometry.js';
export declare function previewImageFrame(viewport: SharedRect, image: {
    width: number;
    height: number;
}): {
    left: number;
    top: number;
    width: number;
    height: number;
} | undefined;
/** Partly clipped/offscreen thumbnails use a fade instead of exposing hidden content. */
export declare function previewSourceFrame(source: SharedRect | undefined, viewport: SharedRect): {
    left: number;
    top: number;
    width: number;
    height: number;
} | undefined;
/** Gesture rectangles are already local to the preview, just like fitted frames. */
export declare function previewReturnFrame(viewport: SharedRect, size: {
    width: number;
    height: number;
} | undefined, current?: SharedRect | null): {
    left: number;
    top: number;
    width: number;
    height: number;
} | undefined;
/** The gesture scales a viewport-sized wrapper around its centre. */
export declare function previewTransformedFrame(viewport: SharedRect, size: {
    width: number;
    height: number;
}, transform?: Record<string, string | number>): {
    left: number;
    top: number;
    width: number;
    height: number;
} | undefined;
/** Image and optional whole-page transforms share the viewport centre. */
export declare function previewComposedTransform(image?: Record<string, string | number>, page?: Record<string, string | number>): {
    scale: number;
    x: number;
    y: number;
};
