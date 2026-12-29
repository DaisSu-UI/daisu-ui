import type { ReactNode, Ref } from '@lynx-js/react';
import type { NodesRef } from '@lynx-js/types';
export declare function useStickyId(): string;
export declare let stickySequence: number;
import type { StickyBoxProps } from "../Sticky.jsx";
declare function useStickyBoxController({ children, className, style }: StickyBoxProps): {
    readonly id: string;
    readonly node: RefObject<NodesRef>;
    readonly revision: number;
    readonly className: string;
    readonly style: import("@lynx-js/types").CSSProperties | undefined;
    readonly dimensions: import("react").MutableRefObject<{
        width: number;
        height: number;
    }>;
    readonly setRevision: import("react").Dispatch<import("react").SetStateAction<number>>;
    readonly children: ReactNode;
};
export type StickyBoxRootState = NonNullable<ReturnType<typeof useStickyBoxController>>;
export type StickyBoxRootProps = StickyBoxProps & {
    render: (state: StickyBoxRootState) => ReactNode;
};
/** Unstyled state/interaction root. The render callback supplies structure and visuals. */
export declare function StickyBoxRoot({ render, ...props }: StickyBoxRootProps): import("@lynx-js/react").JSX.Element | null;
import type { RefObject } from '@lynx-js/react';
export declare const BoxContext: import("react").Context<{
    id: string;
    node: RefObject<NodesRef>;
    revision: number;
} | undefined>;
export declare function measure(node: NodesRef | null): Promise<Rect | undefined>;
import type { StickyProps, StickyRef, Rect, Placement } from "../Sticky.jsx";
declare function useStickyController({ offsetTop, zIndex, scrollTop, children, className, style, }: StickyProps, ref: Ref<StickyRef>): {
    readonly id: string;
    readonly anchor: RefObject<NodesRef>;
    readonly className: string;
    readonly placement: Placement;
    readonly size: {
        width: number;
        height: number;
    };
    readonly style: import("@lynx-js/types").CSSProperties | undefined;
    readonly layer: number;
    readonly setSize: import("react").Dispatch<import("react").SetStateAction<{
        width: number;
        height: number;
    }>>;
    readonly children: ReactNode;
};
export type StickyRootState = NonNullable<ReturnType<typeof useStickyController>>;
export type StickyRootProps = StickyProps & {
    render: (state: StickyRootState) => ReactNode;
};
/** Unstyled state/interaction root. The render callback supplies structure and visuals. */
export declare const StickyRoot: (props: StickyProps & {
    render: (state: StickyRootState) => ReactNode;
} & import("react").RefAttributes<StickyRef>) => React.ReactElement | null;
export declare const StickyFrame: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const StickySentinel: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const StickyContainer: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const StickyContent: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const StickyContentMeasure: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const StickyBoxFrame: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const StickyBoxMeasure: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export {};
