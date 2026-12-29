import type { ReactNode } from '@lynx-js/react';
import type { ResizeProps, ResizeRect } from "../Resize.jsx";
declare function useResizeController({ children, className, containerClassName, onResize, }: ResizeProps): {
    readonly className: string;
    readonly containerClassName: string;
    readonly handleLayout: (event: {
        detail: ResizeRect;
    }) => void;
    readonly children: ReactNode;
};
export type ResizeRootState = NonNullable<ReturnType<typeof useResizeController>>;
export type ResizeRootProps = ResizeProps & {
    render: (state: ResizeRootState) => ReactNode;
};
/** Headless controller. Render receives state/handlers; it supplies all structure and visuals. */
export declare function ResizeRoot({ render, ...props }: ResizeRootProps): import("@lynx-js/react").JSX.Element | null;
export declare const ResizeFrame: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const ResizeContainer: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export {};
