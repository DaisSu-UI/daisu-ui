import type { ReactNode } from '@lynx-js/react';
import type { CSSProperties } from '@lynx-js/types';
import type { SharedTransitionEasingConfig } from './sharedEasing.js';
export type SharedTransitionProps = {
    show: boolean;
    onShowChange: (show: boolean) => void;
    /** Keep the source mounted; match its image/header in the detail for a seamless handoff. */
    source: ReactNode;
    children: ReactNode | ((state: {
        entered: boolean;
        onReady: () => void;
    }) => ReactNode);
    sourceClassName?: string;
    className?: string;
    sourceStyle?: CSSProperties;
    sourceRadius?: number;
    /** Call children.onReady from the hero image load/error event before taking over the source. */
    waitForReady?: boolean;
    /** Milliseconds. ConfigProvider motion settings also apply. */
    duration?: number | {
        enter: number;
        leave: number;
    };
    /** One curve for both directions, or independent overrides. Bezier coordinates must be in [0, 1]. */
    easing?: SharedTransitionEasingConfig;
    zIndex?: number;
    onAfterEnter?: () => void;
    onAfterLeave?: () => void;
};
/** Same-Lynx-view shared card transition. Requires RootPortalHost at the page root. */
export declare function SharedTransition({ show, onShowChange, source, children, sourceClassName, className, sourceStyle, sourceRadius, waitForReady, duration, zIndex, easing, onAfterEnter, onAfterLeave, }: SharedTransitionProps): import("@lynx-js/react").JSX.Element;
