import type { ReactNode } from '@lynx-js/react';
import type { NodesRef, CSSProperties } from '@lynx-js/types';
import type { SharedTransitionEasingConfig } from './motion/sharedEasing.js';
import type { PreviewGestureBridge } from "./ImagePreviewGestures.jsx";
export type ImagePreviewSharedTransition = {
    /** Current gallery index → mounted thumbnail. Never return a node from another LynxView. */
    getSource: (index: number) => NodesRef | null | undefined;
    sourceRadius?: number;
    duration?: number | {
        enter: number;
        leave: number;
    };
    easing?: SharedTransitionEasingConfig;
};
/** Image-specific composition over the same main-thread Motion engine as SharedTransition. */
export declare function ImagePreviewMotion({ show, index, src, imageCount, options, onAfterLeave, children, gestureBridge, backdropColor }: {
    show: boolean;
    index: number;
    src: string;
    options: ImagePreviewSharedTransition;
    imageCount?: number;
    onAfterLeave: () => void;
    children: ReactNode;
    gestureBridge?: PreviewGestureBridge;
    backdropColor?: CSSProperties['backgroundColor'];
}): import("@lynx-js/react").JSX.Element;
