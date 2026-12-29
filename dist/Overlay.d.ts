import type { ReactNode } from '@lynx-js/react';
import type { CSSProperties } from '@lynx-js/types';
import type { TransitionProps } from "./Transition.jsx";
export type LayerLifecycle = Pick<TransitionProps, 'onBeforeEnter' | 'onEnter' | 'onAfterEnter' | 'onBeforeLeave' | 'onLeave' | 'onAfterLeave'>;
export type OverlayProps = LayerLifecycle & {
    show?: boolean;
    duration?: TransitionProps['duration'];
    lockScroll?: boolean;
    /** 背景模糊半径（px），默认 0。 */
    backdropBlur?: number;
    zIndex?: number;
    rootPortal?: boolean;
    children?: ReactNode;
    className?: string;
    style?: CSSProperties;
    onTap?: () => void;
};
export declare function Overlay(props: OverlayProps): import("@lynx-js/react").JSX.Element;
