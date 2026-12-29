import type { HapticFeedbackProps } from './haptics.js';
export { point } from "./primitives/FloatingPanel.jsx";
import type { ReactNode } from '@lynx-js/react';
import type { CSSProperties } from '@lynx-js/types';
export type FloatingPanelProps = HapticFeedbackProps & {
    height?: number;
    defaultHeight?: number;
    anchors?: readonly number[];
    duration?: number;
    contentDraggable?: boolean;
    safeAreaInsetBottom?: boolean;
    safeAreaBottom?: number;
    showScrollbar?: boolean;
    zIndex?: number;
    rootPortal?: boolean;
    onHeightChange?: (event: {
        height: number;
    }) => void;
    className?: string;
    style?: CSSProperties;
    children?: ReactNode;
};
export type Point = {
    x?: number;
    y?: number;
    clientX?: number;
    clientY?: number;
    pageX?: number;
    pageY?: number;
};
export type Pointer = Point & {
    detail?: Point;
    touches?: Point[];
    changedTouches?: Point[];
};
export declare function FloatingPanel(props: FloatingPanelProps): import("@lynx-js/react").JSX.Element;
