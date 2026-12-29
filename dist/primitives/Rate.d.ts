import type { PartStyle } from "./parts.jsx";
import type { ReactNode } from '@lynx-js/react';
import type { RateProps } from "../Rate.jsx";
declare function useRateController({ value, defaultValue, onChange, num, readonly, disabled: disabledProp, size, space, color, activeColor, disabledColor, icon, activeIcon, allowHalf, clearable, block, className, style, enableHapticFeedback, hapticFeedbackType, }: RateProps): {
    readonly block: boolean;
    readonly disabled: boolean;
    readonly className: string;
    readonly controlStyle: PartStyle;
    readonly count: number;
    readonly score: number;
    readonly color: string | undefined;
    readonly idle: string;
    readonly filled: string;
    readonly allowHalf: boolean;
    readonly localeText: import("../locale.js").UiTranslate;
    readonly handleRateHitTap: (index: number) => NonNullable<Parameters<typeof RateHit>[0]["bindtap"]>;
    readonly handleRateHitTap2: (index: number) => NonNullable<Parameters<typeof RateHit>[0]["bindtap"]>;
};
export type RateRootState = NonNullable<ReturnType<typeof useRateController>>;
export type RateRootProps = RateProps & {
    render: (state: RateRootState) => ReactNode;
};
/** Headless controller. Render receives state/handlers; it supplies all structure and visuals. */
export declare function RateRoot({ render, ...props }: RateRootProps): import("@lynx-js/react").JSX.Element | null;
export declare const RateFrame: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const RateItem: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const RateEmpty: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const RateGlyph: ((props: Omit<import("@lynx-js/types").SVGProps, "style"> & {
    style?: PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const RateFill: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const RateHit: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export {};
