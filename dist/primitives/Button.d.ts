import type { ReactNode } from '@lynx-js/react';
import type { ViewProps } from '@lynx-js/types';
import type { PartStyle } from "./parts.jsx";
export type ButtonState = {
    disabled: boolean;
    loading: boolean;
    pressed: boolean;
};
/** Platform customization is explicit; tap and background press handlers remain owned by ButtonRoot. */
export type ButtonRootViewProps = Pick<ViewProps, 'id' | 'flatten' | 'hit-slop' | 'ref' | 'main-thread:ref' | 'main-thread:bindtap' | 'main-thread:bindtouchstart' | 'main-thread:bindtouchend' | 'main-thread:bindtouchcancel' | 'main-thread:bindtouchmove'>;
export type ButtonRootProps = {
    disabled?: boolean;
    loading?: boolean;
    onTap?: () => void;
    tapMode?: 'bind' | 'catch';
    accessibilityLabel?: string;
    className?: string | ((state: Readonly<ButtonState>) => string);
    style?: PartStyle;
    viewProps?: ButtonRootViewProps;
    children?: ReactNode;
};
export type ButtonPartProps = {
    className?: string;
    style?: PartStyle;
    children?: ReactNode;
};
/** Reads state inside ButtonRoot; it does not change the button's business state. */
export declare function useButtonState(): Readonly<ButtonState>;
/** Unstyled interaction root. Supply layout and visuals with your own classes. */
export declare function ButtonRoot({ disabled, loading, onTap, tapMode, accessibilityLabel, className, style, viewProps, children, }: ButtonRootProps): import("@lynx-js/react").JSX.Element;
/** Text part; keeps the label present during loading. */
export declare function ButtonLabel({ className, style, children }: ButtonPartProps): import("@lynx-js/react").JSX.Element;
/** Icon part; hidden during loading so it cannot overlap the loading indicator. */
export declare function ButtonIcon({ className, style, children }: ButtonPartProps): import("@lynx-js/react").JSX.Element | null;
/** Loading part; renders only during loading. Supply its indicator and animation. */
export declare function ButtonLoading({ className, style, children }: ButtonPartProps): import("@lynx-js/react").JSX.Element | null;
