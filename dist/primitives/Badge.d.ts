import type { ReactNode } from '@lynx-js/react';
import type { BadgeProps } from "../Badge.jsx";
declare function useBadgeController({ value, max, top, right, isDot, hidden, type, bgColor, showZero, shape, border, children, className, style, }: BadgeProps): {
    readonly className: string;
    readonly style: import("@lynx-js/types").CSSProperties | undefined;
    readonly children: ReactNode;
    readonly hidden: boolean;
    readonly isDot: boolean;
    readonly label: string | null;
    readonly type: "primary" | "success" | "warning" | "alert" | "danger" | "info";
    readonly shape: "circle" | "square" | "bubble";
    readonly fixed: boolean;
    readonly border: boolean;
    readonly top: string | number | undefined;
    readonly right: string | number | undefined;
    readonly bgColor: string | undefined;
};
export type BadgeRootState = NonNullable<ReturnType<typeof useBadgeController>>;
export type BadgeRootProps = BadgeProps & {
    render: (state: BadgeRootState) => ReactNode;
};
/** Headless controller. Render receives state/handlers; it supplies all structure and visuals. */
export declare function BadgeRoot({ render, ...props }: BadgeRootProps): import("@lynx-js/react").JSX.Element | null;
export declare const BadgeFrame: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const BadgeContent: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const BadgeLabel: ((props: Omit<import("@lynx-js/types").TextProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export {};
