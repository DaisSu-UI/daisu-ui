export type SignaturePoint = {
    x: number;
    y: number;
    time: number;
    width: number;
};
export type SignatureStroke = {
    color: string;
    points: SignaturePoint[];
};
export type SignatureResult = {
    success: boolean;
    dataUrl: string;
    width: number;
    height: number;
    error?: string;
};
export declare const signatureNumber: (value: number, fallback: number, min?: number) => number;
export declare function signatureWidth(speed: number, previous: number, min: number, max: number, threshold: number): number;
export declare function signatureColor(value: string): [number, number, number, number];
export declare function signatureSvg(strokes: readonly SignatureStroke[], width: number, height: number, background?: string): string;
/** Each slice continues from its previous point without duplicating that point's ink. */
export declare function signatureSvgRange(stroke: SignatureStroke, start: number, end: number, width: number, height: number): string;
/** Portable PNG export from the same vector samples; no Canvas, DOM, Buffer or native file path. */
export declare function signaturePng(strokes: readonly SignatureStroke[], width: number, height: number, scale?: number, background?: string): SignatureResult;
