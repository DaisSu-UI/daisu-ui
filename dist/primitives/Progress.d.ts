import type { ReactNode } from '@lynx-js/react';
import type { ProgressProps } from "../Progress.jsx";
declare function useProgressController({ percentage, hideText, color, status, duration, percentPosition, className, style, }: ProgressProps): {
    readonly hideText: boolean;
    readonly status: "success" | "warning" | "alert" | "danger" | undefined;
    readonly inner: boolean;
    readonly icon: "check-circle-fill" | "exclamation-circle-fill" | "close-circle-fill";
    readonly color: import("../progressModel.js").ProgressColor | undefined;
    readonly iconColors: string[];
    readonly setLabelWidth: import("react").Dispatch<import("react").SetStateAction<number>>;
    readonly target: number;
    readonly className: string;
    readonly style: import("@lynx-js/types").CSSProperties | undefined;
    readonly localeText: import("../locale.js").UiTranslate;
    readonly align: "left" | "center" | "right";
    readonly bar: {
        value: number;
        duration: number;
        color?: string;
    };
    readonly statusColor: string;
    readonly labelWidth: number;
};
export type ProgressRootState = NonNullable<ReturnType<typeof useProgressController>>;
export type ProgressRootProps = ProgressProps & {
    render: (state: ProgressRootState) => ReactNode;
};
/** Unstyled state/interaction root. The render callback supplies structure and visuals. */
export declare function ProgressRoot({ render, ...props }: ProgressRootProps): import("@lynx-js/react").JSX.Element | null;
export declare const ProgressIcon: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const ProgressLabel: ((props: Omit<import("@lynx-js/types").TextProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const ProgressFrame: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const ProgressTrack: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const ProgressFill: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export {};
