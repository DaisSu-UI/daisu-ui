export { watermarkGrid } from "./primitives/Watermark.jsx";
import type { CSSProperties } from '@lynx-js/types';
export type WatermarkProps = {
    content?: string;
    image?: string;
    imageWidth?: number;
    imageHeight?: number;
    gutterX?: number;
    gutterY?: number;
    width?: number;
    height?: number;
    fullScreen?: boolean;
    color?: string;
    size?: number;
    fontStyle?: 'normal' | 'italic' | 'oblique';
    fontWeight?: CSSProperties['fontWeight'] | 'bolder' | number;
    fontFamily?: string;
    rotate?: number;
    zIndex?: number;
    opacity?: number;
    layout?: 'grid' | 'staggered';
    rootPortal?: boolean;
    className?: string;
    style?: CSSProperties;
};
/** Repeated native content. No Canvas, DOM, downloaded executable code or touch interception. */
export declare function Watermark(props: WatermarkProps): import("@lynx-js/react").JSX.Element;
