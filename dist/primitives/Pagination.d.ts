import type { ReactNode } from '@lynx-js/react';
import type { PaginationProps, PaginationRenderState } from "../Pagination.jsx";
declare function usePaginationController({ value, defaultValue, onChange, total, totalPage, pageSize, prevText, nextText, showIcon, showMessage, hideIfOnePage, buttonVariant, renderPrev, renderNext, renderSize, renderMessage, className, }: PaginationProps): {
    readonly className: string;
    readonly renderPrev: ((state: PaginationRenderState) => ReactNode) | undefined;
    readonly renderState: PaginationRenderState;
    readonly variant: "text" | "dashed" | "solid" | "plain";
    readonly showIcon: boolean;
    readonly prevText: string;
    readonly state: {
        page: number;
        pages: number;
        pageSize: number;
        total: number | undefined;
    };
    readonly renderSize: ((state: PaginationRenderState) => ReactNode) | undefined;
    readonly renderNext: ((state: PaginationRenderState) => ReactNode) | undefined;
    readonly nextText: string;
    readonly showMessage: boolean;
    readonly renderMessage: ((state: PaginationRenderState) => ReactNode) | undefined;
    readonly localeText: import("../locale.js").UiTranslate;
} | null;
export type PaginationRootState = NonNullable<ReturnType<typeof usePaginationController>>;
export type PaginationRootProps = PaginationProps & {
    render: (state: PaginationRootState) => ReactNode;
};
/** Headless controller. Render receives state/handlers; it supplies all structure and visuals. */
export declare function PaginationRoot({ render, ...props }: PaginationRootProps): import("@lynx-js/react").JSX.Element | null;
export declare const PaginationFrame: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const PaginationContent: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const PaginationArrow: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const PaginationSize: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const PaginationCurrent: ((props: Omit<import("@lynx-js/types").TextProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const PaginationSeparator: ((props: Omit<import("@lynx-js/types").TextProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const PaginationTotal: ((props: Omit<import("@lynx-js/types").TextProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const PaginationMessage: ((props: Omit<import("@lynx-js/types").TextProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export {};
