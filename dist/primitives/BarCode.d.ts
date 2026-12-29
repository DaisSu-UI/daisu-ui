import type { ReactNode, Ref } from '@lynx-js/react';
import type { BarCodeProps, BarCodeRef } from "../BarCode.jsx";
declare function useBarCodeController({ onValid, onError, className, style, ...props }: BarCodeProps, ref: Ref<BarCodeRef>): {
    readonly className: string;
    readonly encoded: {
        options: Required<Omit<import("../barCodeModel.js").BarCodeOptions, "value">> & {
            value?: string | number;
        };
        encodings: never[];
        empty: boolean;
        valid?: undefined;
        error?: undefined;
    } | {
        options: Required<Omit<import("../barCodeModel.js").BarCodeOptions, "value">> & {
            value?: string | number;
        };
        encodings: {
            data: string;
            text?: string;
            options?: {
                height?: number;
            };
        }[];
        valid: true;
        empty: boolean;
        error?: undefined;
    } | {
        options: Required<Omit<import("../barCodeModel.js").BarCodeOptions, "value">> & {
            value?: string | number;
        };
        encodings: never[];
        valid: boolean | undefined;
        empty: boolean;
        error: Error;
    };
    readonly o: Required<Omit<import("../barCodeModel.js").BarCodeOptions, "value">> & {
        value?: string | number;
    };
    readonly style: import("@lynx-js/types").CSSProperties | undefined;
    readonly value: string | number | undefined;
    readonly layout: {
        svg: string;
        texts: never[];
        error: Error | undefined;
        barSvg?: undefined;
        fontSize?: undefined;
        barHeight?: undefined;
        textY?: undefined;
        segmented?: undefined;
    } | {
        svg: string;
        barSvg: string;
        texts: {
            text: string;
            x: number;
            width: number;
        }[];
        fontSize: number;
        barHeight: number;
        textY: number;
        segmented: boolean;
        error?: undefined;
    };
    readonly metricKey: string;
    readonly setMetrics: import("react").Dispatch<import("react").SetStateAction<{
        key: string;
        widths: Record<string, number>;
    }>>;
};
export type BarCodeRootState = NonNullable<ReturnType<typeof useBarCodeController>>;
export type BarCodeRootProps = BarCodeProps & {
    render: (state: BarCodeRootState) => ReactNode;
};
/** Unstyled state/interaction root. The render callback supplies structure and visuals. */
export declare const BarCodeRoot: (props: import("../barCodeModel.js").BarCodeOptions & {
    onValid?: (valid: boolean) => void;
    onError?: (error: Error) => void;
    className?: string;
    style?: import("@lynx-js/types").CSSProperties;
} & {
    render: (state: BarCodeRootState) => ReactNode;
} & import("react").RefAttributes<BarCodeRef>) => React.ReactElement | null;
export declare const BarCodeFrame: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const BarCodeSvg: ((props: Omit<import("@lynx-js/types").SVGProps, "style"> & {
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const BarCodeLabel: ((props: Omit<import("@lynx-js/types").TextProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const BarCodeMeasure: ((props: Omit<import("@lynx-js/types").TextProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export {};
