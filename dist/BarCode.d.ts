import type { CSSProperties } from '@lynx-js/types';
import type { BarCodeOptions } from './barCodeModel.js';
export type { BarCodeFormat } from './barCodeModel.js';
export type BarCodeProps = BarCodeOptions & {
    onValid?: (valid: boolean) => void;
    onError?: (error: Error) => void;
    className?: string;
    style?: CSSProperties;
};
export type BarCodeRef = {
    exportImage: () => Promise<string>;
    getSvg: () => string;
};
/** Standard barcode encoders and native SVG; no DOM, Canvas, filesystem or host business API. */
export declare const BarCode: (props: BarCodeOptions & {
    onValid?: (valid: boolean) => void;
    onError?: (error: Error) => void;
    className?: string;
    style?: CSSProperties;
} & import("react").RefAttributes<BarCodeRef>) => React.ReactElement | null;
