import type { ReactNode } from '@lynx-js/react';
import type { IndexAnchorProps } from "../IndexBar.jsx";
declare function useIndexAnchorController({ index, children, className, style }: IndexAnchorProps): {
    readonly className: string;
    readonly style: import("@lynx-js/types").CSSProperties | undefined;
    readonly content: boolean | import("react").ReactElement<any, string | import("react").JSXElementConstructor<any>> | Iterable<ReactNode> | import("../indexBarModel.js").AnchorIndex;
};
export type IndexAnchorRootState = NonNullable<ReturnType<typeof useIndexAnchorController>>;
export type IndexAnchorRootProps = IndexAnchorProps & {
    render: (state: IndexAnchorRootState) => ReactNode;
};
/** Headless controller. Render receives state/handlers; it supplies all structure and visuals. */
export declare function IndexAnchorRoot({ render, ...props }: IndexAnchorRootProps): import("@lynx-js/react").JSX.Element | null;
export declare const IndexAnchorFrame: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const IndexBarFrame: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const IndexBarSticky: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const IndexBarCurrent: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const IndexBarRail: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const IndexBarIndex: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
import type { IndexBarProps } from "../IndexBar.jsx";
declare function useIndexBarController<T>(props: IndexBarProps<T>): {
    readonly identity: string;
    readonly props: IndexBarProps<T>;
};
export type IndexBarRootState<T> = NonNullable<ReturnType<typeof useIndexBarController<T>>>;
export type IndexBarRootProps<T> = IndexBarProps<T> & {
    render: (state: IndexBarRootState<T>) => ReactNode;
};
/** Unstyled state/interaction root. The render callback supplies structure and visuals. */
export declare function IndexBarRoot<T>({ render, ...props }: IndexBarRootProps<T>): import("@lynx-js/react").JSX.Element | null;
export {};
