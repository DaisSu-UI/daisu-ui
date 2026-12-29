import type { ReactNode } from '@lynx-js/react';
import type { ButtonTone } from "./Button.jsx";
import type { FabDirection, FabGap, FabPosition } from './fabModel.js';
import type { GlassEffectProps } from './buttonEffect.js';
export type FabProps = GlassEffectProps & {
    active?: boolean;
    defaultActive?: boolean;
    onActiveChange?: (active: boolean) => void;
    type?: ButtonTone | 'default' | 'error';
    position?: FabPosition;
    direction?: FabDirection;
    disabled?: boolean;
    draggable?: boolean;
    expandable?: boolean;
    inactiveIcon?: string;
    activeIcon?: string;
    zIndex?: number;
    gap?: FabGap;
    className?: string;
    children?: ReactNode;
    trigger?: ReactNode | ((state: {
        active: boolean;
        disabled: boolean;
    }) => ReactNode);
    onTap?: () => void;
};
export type FabRef = {
    open: () => void;
    close: () => void;
};
export type PointerEvent = {
    clientX?: number;
    clientY?: number;
    x?: number;
    y?: number;
    touches?: {
        clientX?: number;
        clientY?: number;
        x?: number;
        y?: number;
    }[];
    changedTouches?: {
        clientX?: number;
        clientY?: number;
        x?: number;
        y?: number;
    }[];
};
export declare const Fab: (props: GlassEffectProps & {
    active?: boolean;
    defaultActive?: boolean;
    onActiveChange?: (active: boolean) => void;
    type?: ButtonTone | "default" | "error";
    position?: FabPosition;
    direction?: FabDirection;
    disabled?: boolean;
    draggable?: boolean;
    expandable?: boolean;
    inactiveIcon?: string;
    activeIcon?: string;
    zIndex?: number;
    gap?: FabGap;
    className?: string;
    children?: ReactNode;
    trigger?: ReactNode | ((state: {
        active: boolean;
        disabled: boolean;
    }) => ReactNode);
    onTap?: () => void;
} & import("react").RefAttributes<FabRef>) => React.ReactElement | null;
