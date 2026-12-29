import type { ReactNode } from '@lynx-js/react';
import type { EmptyProps } from "../Empty.jsx";
declare function useEmptyController({ icon, iconSize, iconColor, tip, image, bottom, className, style, }: EmptyProps): {
    readonly className: string;
    readonly style: import("@lynx-js/types").CSSProperties | undefined;
    readonly customImage: boolean;
    readonly image: ReactNode;
    readonly dimension: string;
    readonly iconColor: string | undefined;
    readonly icon: string;
    readonly tip: ReactNode;
    readonly bottom: ReactNode;
};
export type EmptyRootState = NonNullable<ReturnType<typeof useEmptyController>>;
export type EmptyRootProps = EmptyProps & {
    render: (state: EmptyRootState) => ReactNode;
};
/** Headless controller. Render receives state/handlers; it supplies all structure and visuals. */
export declare function EmptyRoot({ render, ...props }: EmptyRootProps): import("@lynx-js/react").JSX.Element | null;
export declare const EmptyFrame: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const EmptyIcon: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const EmptyTip: ((props: Omit<import("@lynx-js/types").TextProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const EmptyTipView: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export {};
