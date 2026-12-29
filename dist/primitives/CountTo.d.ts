import type { ReactNode } from '@lynx-js/react';
import type { Ref } from '@lynx-js/react';
import type { CountToProps, CountToRef } from "../CountTo.jsx";
declare function useCountToController({ startVal, endVal, duration, autoStart, decimals, decimal, separator, prefix, suffix, useEasing, fontSize, color, type, onMounted, onFinish, children, className, style, }: CountToProps, ref: Ref<CountToRef>): {
    readonly type: "error" | "primary" | "success" | "warning" | "alert" | "info" | "default";
    readonly className: string;
    readonly color: string | undefined;
    readonly fontSize: number | undefined;
    readonly style: import("@lynx-js/types").CSSProperties | undefined;
    readonly prefix: ReactNode;
    readonly children: ReactNode | ((value: number, formatted: string) => ReactNode);
    readonly value: number;
    readonly formatted: string;
    readonly suffix: ReactNode;
};
export type CountToRootState = NonNullable<ReturnType<typeof useCountToController>>;
export type CountToRootProps = CountToProps & {
    render: (state: CountToRootState) => ReactNode;
};
/** Unstyled state/interaction root. The render callback supplies structure and visuals. */
export declare const CountToRoot: (props: CountToProps & {
    render: (state: CountToRootState) => ReactNode;
} & import("react").RefAttributes<CountToRef>) => React.ReactElement | null;
export declare const CountToAffix: ((props: Omit<import("@lynx-js/types").TextProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const CountToFrame: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const CountToValue: ((props: Omit<import("@lynx-js/types").TextProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export {};
