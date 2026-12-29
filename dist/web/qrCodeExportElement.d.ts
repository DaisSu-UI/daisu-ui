/** Browser-only bitmap export. Inline raster assets before decoding the SVG;
 * browsers intentionally ignore external image URLs in SVG image contexts. */
export declare function qrCodePng(svg: string, size: number, document: Document): Promise<string>;
export declare function registerQrCodeExport(): void;
