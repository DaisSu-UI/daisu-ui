import type { CSSProperties } from '@lynx-js/types';
import type { ReactNode } from '@lynx-js/react';
export declare const number: (value: number, fallback: number, min?: number, max?: number) => number;
import type { WatermarkProps } from "../Watermark.jsx";
declare function useWatermarkController({ content, image, imageWidth, imageHeight, gutterX, gutterY, width, height, fullScreen, color, size, fontStyle, fontWeight, fontFamily, rotate, zIndex, opacity, layout, rootPortal, className, style, }: WatermarkProps): {
    readonly fullScreen: boolean;
    readonly className: string;
    readonly zIndex: number;
    readonly opacity: number;
    readonly style: CSSProperties | undefined;
    readonly setViewport: import("react").Dispatch<import("react").SetStateAction<{
        width: number;
        height: number;
    }>>;
    readonly grid: {
        cellWidth: number;
        cellHeight: number;
        columns: number;
        rows: number;
        count: number;
    };
    readonly layout: "grid" | "staggered";
    readonly tileWidth: number;
    readonly tileHeight: number;
    readonly rotate: number;
    readonly image: string;
    readonly svg: boolean;
    readonly imageWidth: number;
    readonly imageHeight: number;
    readonly color: string;
    readonly fontSize: number;
    readonly fontStyle: "normal" | "italic" | "oblique";
    readonly weight: "normal" | "bold" | "300" | "700" | "500" | "400" | "100" | "200" | "600" | "800" | "900" | undefined;
    readonly fontFamily: string;
    readonly content: string;
    readonly rootPortal: boolean;
};
export type WatermarkRootState = NonNullable<ReturnType<typeof useWatermarkController>>;
export type WatermarkRootProps = WatermarkProps & {
    render: (state: WatermarkRootState) => ReactNode;
};
/** Unstyled state/interaction root. The render callback supplies structure and visuals. */
export declare function WatermarkRoot({ render, ...props }: WatermarkRootProps): import("@lynx-js/react").JSX.Element | null;
export declare function watermarkGrid(viewport: {
    width: number;
    height: number;
}, width: number, height: number, gutterX: number, gutterY: number): {
    cellWidth: number;
    cellHeight: number;
    columns: number;
    rows: number;
    count: number;
};
export declare const WatermarkFrame: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const WatermarkTile: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const WatermarkMark: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const WatermarkImage: ((props: Omit<import("@lynx-js/types").SVGProps, "style"> & {
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const WatermarkImageImage: ((props: Omit<import("@lynx-js/types").ImageProps, "style"> & {
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const WatermarkText: ((props: Omit<import("@lynx-js/types").TextProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export {};
