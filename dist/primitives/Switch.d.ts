import type { ReactNode } from '@lynx-js/react';
import type { PartStyle, ViewPartProps } from "./parts.jsx";
import type { ButtonRootViewProps } from "./Button.jsx";
export type SwitchValue = boolean | string | number;
export type SwitchState = {
    checked: boolean;
    disabled: boolean;
    loading: boolean;
    pending: boolean;
    pressed: boolean;
    dragOffset?: number;
    value: SwitchValue;
    toggle: () => Promise<void>;
};
export type SwitchRootProps = {
    value?: SwitchValue;
    defaultValue?: SwitchValue;
    activeValue?: SwitchValue;
    inactiveValue?: SwitchValue;
    disabled?: boolean;
    loading?: boolean;
    beforeChange?: (value: SwitchValue) => boolean | Promise<boolean>;
    onChange?: (event: {
        value: SwitchValue;
    }) => void;
    accessibilityLabel?: string;
    className?: string | ((state: Readonly<SwitchState>) => string);
    style?: PartStyle;
    /** Distance between the two thumb positions, in px. A positive distance enables dragging. */
    thumbTravel?: number;
    viewProps?: ButtonRootViewProps & Pick<ViewPartProps, 'bindlayoutchange'>;
    children?: ReactNode;
};
export type SwitchPartProps = {
    className?: string;
    style?: PartStyle;
    children?: ReactNode;
};
export declare function useSwitchState(): Readonly<SwitchState>;
/** Unstyled value/guard controller. Track, thumb and label remain composable parts. */
export declare function SwitchRoot({ value, defaultValue, activeValue, inactiveValue, disabled, loading, beforeChange, onChange, accessibilityLabel, className, style, thumbTravel, viewProps, children, }: SwitchRootProps): import("@lynx-js/react").JSX.Element;
export declare function SwitchTrack({ className, style, children }: SwitchPartProps): import("@lynx-js/react").JSX.Element;
export declare function SwitchThumb({ className, style, children, ...viewProps }: SwitchPartProps & Pick<ViewPartProps, 'bindlayoutchange'>): import("@lynx-js/react").JSX.Element;
export declare function SwitchLabel({ className, style, children }: SwitchPartProps): import("@lynx-js/react").JSX.Element;
