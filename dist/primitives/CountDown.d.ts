import type { ReactNode } from '@lynx-js/react';
import type { Ref } from '@lynx-js/react';
import type { CountDownProps, CountDownRef } from "../CountDown.jsx";
declare function useCountDownController({ time, millisecond, autoStart, format, onChange, onFinish, children, className, style, }: CountDownProps, ref: Ref<CountDownRef>): {
    readonly className: string;
    readonly style: import("@lynx-js/types").CSSProperties | undefined;
    readonly children: ReactNode | ((current: import("../countDownModel.js").TimeData) => ReactNode);
    readonly timer: {
        current: import("../countDownModel.js").TimeData;
        start: () => void;
        pause: () => void;
        reset: (time?: number) => void;
    };
    readonly format: string;
};
export type CountDownRootState = NonNullable<ReturnType<typeof useCountDownController>>;
export type CountDownRootProps = CountDownProps & {
    render: (state: CountDownRootState) => ReactNode;
};
/** Unstyled state/interaction root. The render callback supplies structure and visuals. */
export declare const CountDownRoot: (props: CountDownProps & {
    render: (state: CountDownRootState) => ReactNode;
} & import("react").RefAttributes<CountDownRef>) => React.ReactElement | null;
export declare const CountDownFrame: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const CountDownText: ((props: Omit<import("@lynx-js/types").TextProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export {};
