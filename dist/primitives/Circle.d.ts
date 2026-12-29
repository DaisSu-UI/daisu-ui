import type { ReactNode } from '@lynx-js/react';
import type { CircleProps } from "../Circle.jsx";
declare function useCircleController({ value, size, color, layerColor, fill, speed, text, strokeWidth, strokeLinecap, clockwise, children, className, style, }: CircleProps): {
    readonly className: string;
    readonly diameter: number;
    readonly style: import("@lynx-js/types").CSSProperties | undefined;
    readonly text: string | undefined;
    readonly localeText: import("../locale.js").UiTranslate;
    readonly target: number;
    readonly svg: string;
    readonly color: import("../circleModel.js").CircleColor;
    readonly children: ReactNode;
};
export type CircleRootState = NonNullable<ReturnType<typeof useCircleController>>;
export type CircleRootProps = CircleProps & {
    render: (state: CircleRootState) => ReactNode;
};
/** Headless controller. Render receives state/handlers; it supplies all structure and visuals. */
export declare function CircleRoot({ render, ...props }: CircleRootProps): import("@lynx-js/react").JSX.Element | null;
export declare const CircleFrame: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const CircleSvg: ((props: Omit<import("@lynx-js/types").SVGProps, "style"> & {
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const CircleContent: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const CircleText: ((props: Omit<import("@lynx-js/types").TextProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export {};
