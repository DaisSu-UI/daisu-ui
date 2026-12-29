import type { ReactNode } from '@lynx-js/react';
export declare const GutterContext: import("react").Context<number>;
import type { RowProps, ColProps } from "../Layout.jsx";
declare function useRowController({ gutter, justify, align, className, children, }: RowProps): {
    readonly spacing: number;
    readonly className: string;
    readonly justify: "center" | "start" | "end" | "space-around" | "space-between" | "space-evenly";
    readonly align: "top" | "bottom" | "middle";
    readonly children: ReactNode;
};
export type RowRootState = NonNullable<ReturnType<typeof useRowController>>;
export type RowRootProps = RowProps & {
    render: (state: RowRootState) => ReactNode;
};
/** Unstyled state/interaction root. The render callback supplies structure and visuals. */
export declare function RowRoot({ render, ...props }: RowRootProps): import("@lynx-js/react").JSX.Element | null;
declare function useColController({ span, offset, className, children }: ColProps): {
    readonly className: string;
    readonly columns: (value: number, fallback: number) => number;
    readonly span: number;
    readonly offset: number;
    readonly gutter: number;
    readonly children: ReactNode;
};
export type ColRootState = NonNullable<ReturnType<typeof useColController>>;
export type ColRootProps = ColProps & {
    render: (state: ColRootState) => ReactNode;
};
/** Unstyled state/interaction root. The render callback supplies structure and visuals. */
export declare function ColRoot({ render, ...props }: ColRootProps): import("@lynx-js/react").JSX.Element | null;
export declare const RowFrame: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const ColFrame: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export {};
