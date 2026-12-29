import type { ReactNode } from '@lynx-js/react';
import type { CSSProperties } from '@lynx-js/types';
import type { ButtonGlassOptions } from './buttonEffect.js';
import type { BubbleOffset, BubblePlacement } from './bubblePosition.js';
export type BubbleRef = {
    open: () => void;
    close: () => void;
    updatePosition: () => void;
};
export type AnchoredBubbleProps = {
    show?: boolean;
    defaultShow?: boolean;
    onShowChange?: (show: boolean) => void;
    onChange?: (event: {
        show: boolean;
    }) => void;
    onOpen?: () => void;
    onClose?: () => void;
    placement?: BubblePlacement;
    offset?: BubbleOffset;
    visibleArrow?: boolean;
    disabled?: boolean;
    showClose?: boolean;
    duration?: number;
    zIndex?: number;
    rootPortal?: boolean;
    className?: string;
    style?: CSSProperties;
    arrowClassName?: string;
    popClassName?: string;
    popStyle?: CSSProperties;
    children?: ReactNode;
    contentNode?: ReactNode;
    kind: 'tooltip' | 'popover';
};
import type { BubbleRootState } from "./primitives/Bubble.jsx";
export declare function BubbleSurface({ state, contentNode: body, glass, glassOptions, }: {
    state: BubbleRootState;
    contentNode?: ReactNode;
    glass?: boolean;
    glassOptions?: ButtonGlassOptions;
}): import("@lynx-js/react").JSX.Element;
