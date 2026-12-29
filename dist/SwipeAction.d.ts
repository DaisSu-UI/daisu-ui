import type { HapticFeedbackProps } from './haptics.js';
import type { ReactNode } from '@lynx-js/react';
import type { CSSProperties } from '@lynx-js/types';
export type SwipeActionStatus = 'left' | 'close' | 'right';
export type SwipeActionReason = 'click' | 'swipe' | 'value';
export type SwipeActionPosition = 'left' | 'right' | 'inside';
export type SwipeActionBeforeClose = (reason: SwipeActionReason, position: SwipeActionPosition) => boolean | Promise<boolean>;
export type SwipeActionClickEvent = {
    value: SwipeActionPosition;
};
export type SwipeActionRef = {
    close: (reason?: SwipeActionReason, position?: SwipeActionPosition) => Promise<boolean>;
};
export type SwipeActionProps = HapticFeedbackProps & {
    value?: SwipeActionStatus;
    defaultValue?: SwipeActionStatus;
    disabled?: boolean;
    beforeClose?: SwipeActionBeforeClose;
    onChange?: (value: SwipeActionStatus) => void;
    onClick?: (event: SwipeActionClickEvent) => void;
    left?: ReactNode;
    right?: ReactNode;
    children?: ReactNode;
    duration?: number;
    className?: string;
    style?: CSSProperties;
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
export declare const SwipeAction: (props: HapticFeedbackProps & {
    value?: SwipeActionStatus;
    defaultValue?: SwipeActionStatus;
    disabled?: boolean;
    beforeClose?: SwipeActionBeforeClose;
    onChange?: (value: SwipeActionStatus) => void;
    onClick?: (event: SwipeActionClickEvent) => void;
    left?: ReactNode;
    right?: ReactNode;
    children?: ReactNode;
    duration?: number;
    className?: string;
    style?: CSSProperties;
} & import("react").RefAttributes<SwipeActionRef>) => React.ReactElement | null;
