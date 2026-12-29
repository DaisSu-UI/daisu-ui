import type { ReactNode } from '@lynx-js/react';
export declare function skeletonRows(rowCol: readonly SkeletonRow[] | undefined, theme: SkeletonTheme): SkeletonCell[][];
export declare const themes: Record<SkeletonTheme, readonly SkeletonRow[]>;
import type { SkeletonProps, SkeletonTheme, SkeletonCell, SkeletonRow } from "../Skeleton.jsx";
declare function useSkeletonController({ theme, rowCol, loading, animation, children, className, style, }: SkeletonProps): {
    readonly className: string;
    readonly style: import("@lynx-js/types").CSSProperties | undefined;
    readonly loading: boolean;
    readonly localeText: import("../locale.js").UiTranslate;
    readonly rows: SkeletonCell[][];
    readonly animation: "" | "gradient" | "flashed";
    readonly rowCol: readonly SkeletonRow[] | undefined;
    readonly theme: SkeletonTheme;
    readonly children: ReactNode;
};
export type SkeletonRootState = NonNullable<ReturnType<typeof useSkeletonController>>;
export type SkeletonRootProps = SkeletonProps & {
    render: (state: SkeletonRootState) => ReactNode;
};
/** Unstyled state/interaction root. The render callback supplies structure and visuals. */
export declare function SkeletonRoot({ render, ...props }: SkeletonRootProps): import("@lynx-js/react").JSX.Element | null;
export declare const SkeletonFrame: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const SkeletonContent: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const SkeletonRowPart: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const SkeletonCol: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const SkeletonShimmer: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export {};
