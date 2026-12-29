import type { ReactNode } from '@lynx-js/react';
import type { BacktopProps } from "../Backtop.jsx";
declare function useBacktopController({ scrollTop, onBacktop, top, duration, zIndex, bottom, right, shape, text, iconStyle, children, className, style, }: BacktopProps): {
    readonly bottom: number;
    readonly right: number;
    readonly zIndex: number;
    readonly visible: boolean;
    readonly shape: "circle" | "square";
    readonly className: string;
    readonly style: import("@lynx-js/types").CSSProperties | undefined;
    readonly activate: () => void;
    readonly text: string | undefined;
    readonly localeText: import("../locale.js").UiTranslate;
    readonly children: ReactNode;
    readonly iconStyle: import("@lynx-js/types").CSSProperties | undefined;
};
export type BacktopRootState = NonNullable<ReturnType<typeof useBacktopController>>;
export type BacktopRootProps = BacktopProps & {
    render: (state: BacktopRootState) => ReactNode;
};
/** Headless controller. Render receives state/handlers; it supplies all structure and visuals. */
export declare function BacktopRoot({ render, ...props }: BacktopRootProps): import("@lynx-js/react").JSX.Element | null;
export declare const BacktopPosition: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const BacktopFrame: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const BacktopContent: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const BacktopText: ((props: Omit<import("@lynx-js/types").TextProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export {};
