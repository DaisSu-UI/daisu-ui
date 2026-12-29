import type { SignatureStroke } from './signatureModel.js';
export declare const SIGNATURE_LAYER_POINTS = 256;
export declare function SignatureLayers({ strokes, width, height, background }: {
    strokes: readonly SignatureStroke[];
    width: number;
    height: number;
    background: string;
}): import("@lynx-js/react").JSX.Element;
