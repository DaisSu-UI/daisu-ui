import type { ReactNode } from '@lynx-js/react';
import type { SwiperNavProps } from "../SwiperNav.jsx";
declare function useSwiperNavController({ current, total, type, indicatorPosition, minShowNum, showControls, hidePrev, hideNext, onChange, onSelect, className, style, }: SwiperNavProps): {
    readonly count: number;
    readonly minShowNum: number;
    readonly type: "dots" | "fraction" | "dots-bar";
    readonly indicatorPosition: "left" | "right" | "top" | "bottom" | "top-left" | "top-right" | "bottom-left" | "bottom-right";
    readonly className: string;
    readonly style: import("@lynx-js/types").CSSProperties | undefined;
    readonly index: number;
    readonly onSelect: ((index: number) => void) | undefined;
    readonly showControls: boolean;
    readonly hidePrev: boolean;
    readonly localeText: import("../locale.js").UiTranslate;
    readonly hideNext: boolean;
    readonly handleSwiperControlTap: import("@lynx-js/types").EventHandler<import("@lynx-js/types").BaseTouchEvent<import("@lynx-js/types").Target>>;
    readonly handleSwiperControlTap2: import("@lynx-js/types").EventHandler<import("@lynx-js/types").BaseTouchEvent<import("@lynx-js/types").Target>>;
};
export type SwiperNavRootState = NonNullable<ReturnType<typeof useSwiperNavController>>;
export type SwiperNavRootProps = SwiperNavProps & {
    render: (state: SwiperNavRootState) => ReactNode;
};
/** Headless controller. Render receives state/handlers; it supplies all structure and visuals. */
export declare function SwiperNavRoot({ render, ...props }: SwiperNavRootProps): import("@lynx-js/react").JSX.Element | null;
export declare const SwiperIndicator: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const SwiperFraction: ((props: Omit<import("@lynx-js/types").TextProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const SwiperDot: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const SwiperControl: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export {};
