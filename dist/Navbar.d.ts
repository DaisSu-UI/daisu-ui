import type { ReactNode } from '@lynx-js/react';
import type { ButtonEffect, ButtonGlassOptions } from './buttonEffect.js';
export type NavbarProps = {
    title?: ReactNode;
    variant?: 'business' | 'standard';
    onBack?: () => void;
    rightLabel?: string;
    onRight?: () => void;
    rightDisabled?: boolean;
    rightContent?: ReactNode;
    statusBarHeight?: number;
    leftText?: string;
    rightText?: string;
    leftArrow?: boolean;
    /** Defaults to native Liquid Glass on supported iOS 26+ hosts; use default to opt out. */
    backButtonEffect?: ButtonEffect;
    backButtonGlass?: ButtonGlassOptions;
    /** Material for the built-in right action. */
    rightButtonEffect?: ButtonEffect;
    rightButtonGlass?: ButtonGlassOptions;
    bordered?: boolean;
    fixed?: boolean;
    placeholder?: boolean;
    zIndex?: number;
    safeAreaInsetTop?: boolean;
    leftDisabled?: boolean;
    left?: ReactNode;
    right?: ReactNode;
    capsule?: ReactNode;
    className?: string;
    onLeftTap?: () => void;
    onRightTap?: () => void;
};
/** Existing callers retain the original business appearance and callbacks. */
export declare function Navbar(props: NavbarProps): import("@lynx-js/react").JSX.Element;
export type NavbarCapsuleProps = {
    onBack?: () => void;
    onBackHome?: () => void;
    disabled?: boolean;
    className?: string;
};
export declare function NavbarCapsule(props: NavbarCapsuleProps): import("@lynx-js/react").JSX.Element;
