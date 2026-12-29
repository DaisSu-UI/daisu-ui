import type { ReactNode, MainThreadRef } from '@lynx-js/react';
import type { MainThread } from '@lynx-js/types';
import type { MotionStyleSnapshot } from './motion/animateStyles.js';
import type { SharedRect } from './motion/sharedGeometry.js';
import type { ImagePreviewGestureConfig, ImagePreviewSlideConfig, ImagePreviewSlideEvent } from './imagePreviewConfig.js';
type ImageNode = {
    index: number;
    node: MainThread.Element;
    snapshot: MotionStyleSnapshot;
};
export type PreviewGestureBridge = MainThreadRef<{
    images: ImageNode[];
    sizes: Record<number, {
        width: number;
        height: number;
        imageKey: string;
    }>;
    rect: SharedRect | null;
    backdrop: MainThread.Element | null;
    opacity: number;
    opacitySnapshot?: MotionStyleSnapshot;
    dismiss?: (onFinished: () => void) => boolean;
    closing?: boolean;
    stop?: () => void;
    gallery?: MainThread.Element | null;
    layer?: MainThread.Element | null;
    gallerySnapshot?: MotionStyleSnapshot;
    imageLoaded?: (index: number) => void;
    imageReady?: (index: number) => void;
    motionActive?: boolean;
    imageTransforms?: Record<number, {
        x: number;
        y: number;
        scale: number;
    }>;
}>;
export declare function usePreviewGestureBridge(): PreviewGestureBridge;
/** Register all loop duplicates; their transforms must agree before paging reuses them. */
export declare function ImagePreviewGestureImage({ index, bridge, children }: {
    index: number;
    bridge: PreviewGestureBridge;
    children: ReactNode;
}): import("@lynx-js/react").JSX.Element;
/** One owner arbitrates pinch/pan/dismiss against the existing main-thread pager. */
export declare function ImagePreviewGestures({ bridge, index, session, imageKey, previewVisible, enabled, zoomable, maxScale, doubleTapScale, plainDismiss, dismissDuration, gestureConfig, slideConfig, onSlidingPage, swipeToClose, onClick, onLongPress, onClose, onClaim, onPressStart, children }: {
    bridge: PreviewGestureBridge;
    index: number;
    session: string;
    imageKey: string;
    previewVisible: boolean;
    enabled: boolean;
    zoomable: boolean;
    maxScale: number;
    doubleTapScale: number;
    swipeToClose: boolean;
    plainDismiss: boolean;
    dismissDuration: number;
    gestureConfig?: ImagePreviewGestureConfig;
    slideConfig?: ImagePreviewSlideConfig;
    onSlidingPage?: (event: ImagePreviewSlideEvent) => void;
    onClick: () => void;
    onLongPress: () => void;
    onClose: () => void;
    onClaim: () => void;
    onPressStart: () => void;
    children: ReactNode;
}): import("@lynx-js/react").JSX.Element;
export {};
