import type { ReactNode } from '@lynx-js/react';
import type { LoadmoreProps } from "../Loadmore.jsx";
declare function useLoadmoreController({ state, loadingText, finishedText, errorText, loadingProps, loading, finished, error, onReload, className, style, }: LoadmoreProps): {
    readonly state: import("../Loadmore.jsx").LoadmoreState | undefined;
    readonly className: string;
    readonly style: import("@lynx-js/types").CSSProperties | undefined;
    readonly retry: () => void;
    readonly localeText: import("../locale.js").UiTranslate;
    readonly errorText: string;
    readonly loadingText: string;
    readonly finishedText: string;
    readonly loading: ReactNode;
    readonly loadingProps: import("../Loading.jsx").LoadingProps | undefined;
    readonly finished: ReactNode;
    readonly error: ReactNode;
};
export type LoadmoreRootState = NonNullable<ReturnType<typeof useLoadmoreController>>;
export type LoadmoreRootProps = LoadmoreProps & {
    render: (state: LoadmoreRootState) => ReactNode;
};
/** Headless controller. Render receives state/handlers; it supplies all structure and visuals. */
export declare function LoadmoreRoot({ render, ...props }: LoadmoreRootProps): import("@lynx-js/react").JSX.Element | null;
export declare const LoadmoreText: ((props: Omit<import("@lynx-js/types").TextProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const LoadmoreFrame: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const LoadmoreRetry: ((props: Omit<import("@lynx-js/types").TextProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export {};
