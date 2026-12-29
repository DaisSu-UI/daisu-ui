import type { ReactNode } from '@lynx-js/react';
import type { ToastProps } from "../Toast.jsx";
declare function useToastController({ show, onChange, options, requestKey, rootPortal, className, style, ...defaults }: ToastProps): {
    readonly effect: import("../buttonEffect.js").ButtonEffect | undefined;
    readonly glass: import("../buttonEffect.js").ButtonGlassOptions | undefined;
    readonly iconNode: ReactNode;
    readonly iconClass: string | undefined;
    readonly iconSize: number;
    readonly iconColor: string;
    readonly iconName: import("../Toast.jsx").ToastIconType | undefined;
    readonly loadingSize: number;
    readonly loadingType: import("../Toast.jsx").ToastLoadingType;
    readonly loadingColor: string;
    readonly cover: boolean;
    readonly show: boolean;
    readonly zIndex: number;
    readonly position: import("../Toast.jsx").ToastPosition;
    readonly direction: import("../Toast.jsx").ToastDirection;
    readonly className: string;
    readonly style: import("@lynx-js/types").CSSProperties | undefined;
    readonly callbacks: import("react").MutableRefObject<{
        onChange: ((show: boolean) => void) | undefined;
        opened: (() => void) | undefined;
        closed: (() => void) | undefined;
    }>;
    readonly msg: string;
    readonly rootPortal: boolean;
};
export type ToastRootState = NonNullable<ReturnType<typeof useToastController>>;
export type ToastRootProps = ToastProps & {
    render: (state: ToastRootState) => ReactNode;
};
/** Unstyled state/interaction root. The render callback supplies structure and visuals. */
export declare function ToastRoot({ render, ...props }: ToastRootProps): import("@lynx-js/react").JSX.Element | null;
export declare const ToastPositionPart: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const ToastIcon: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const ToastMsg: ((props: Omit<import("@lynx-js/types").TextProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export {};
