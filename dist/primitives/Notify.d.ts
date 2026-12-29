import type { ReactNode } from '@lynx-js/react';
export declare const palette: {
    primary: ("#f86100ff" | "#ff812eff")[];
    success: ("#12b886ff" | "#59cdaaff")[];
    danger: ("#f14646ff" | "#fb7c7cff")[];
    warning: ("#f14646ff" | "#fb7c7cff")[];
    alert: ("#f57f00ff" | "#ffa94dff")[];
};
import type { NotifyProps } from "../Notify.jsx";
declare function useNotifyController({ visible, onChange, requestKey, options, children, prefix, renderClose, ...defaults }: NotifyProps): {
    readonly position: import("../Notify.jsx").NotifyPosition;
    readonly floating: boolean;
    readonly zIndex: number;
    readonly visible: boolean;
    readonly bodyHeight: number;
    readonly safeHeight: string | number;
    readonly safeAreaBottom: number;
    readonly type: import("../Notify.jsx").NotifyType;
    readonly className: string;
    readonly color: string | undefined;
    readonly background: string | undefined;
    readonly style: import("@lynx-js/types").CSSProperties | undefined;
    readonly callbacks: import("react").MutableRefObject<{
        onChange: ((visible: boolean) => void) | undefined;
        onClick: ((event: import("@lynx-js/types").TouchEvent) => void) | undefined;
        onOpened: (() => void) | undefined;
        onClosed: (() => void) | undefined;
    }>;
    readonly setRetained: import("react").Dispatch<import("react").SetStateAction<boolean>>;
    readonly closing: import("react").MutableRefObject<boolean>;
    readonly children: ReactNode;
    readonly message: string | number;
    readonly setBodyHeight: import("react").Dispatch<import("react").SetStateAction<number>>;
    readonly prefix: ReactNode;
    readonly statusColor: string;
    readonly closable: boolean;
    readonly close: () => void;
    readonly localeText: import("../locale.js").UiTranslate;
    readonly renderClose: ((close: () => void) => ReactNode) | undefined;
    readonly foreground: string;
    readonly rootPortal: boolean;
} | null;
export type NotifyRootState = NonNullable<ReturnType<typeof useNotifyController>>;
export type NotifyRootProps = NotifyProps & {
    render: (state: NotifyRootState) => ReactNode;
};
/** Unstyled state/interaction root. The render callback supplies structure and visuals. */
export declare function NotifyRoot({ render, ...props }: NotifyRootProps): import("@lynx-js/react").JSX.Element | null;
export declare const NotifyAnchor: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const NotifyBody: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const NotifyMeasure: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const NotifyPrefix: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const NotifyContent: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const NotifyMessage: ((props: Omit<import("@lynx-js/types").TextProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const NotifyClose: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export {};
