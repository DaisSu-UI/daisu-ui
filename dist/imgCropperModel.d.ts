import type { UiLocaleOverride } from './locale.js';
export type CropperSize = {
    width: number;
    height: number;
};
export type CropperTransform = {
    rotation: number;
    zoom: number;
    offsetX: number;
    offsetY: number;
};
export type ImgCropperConfig = {
    locale?: UiLocaleOverride;
    show: boolean;
    imgSrc: string;
    aspectRatio: string;
    imgWidth?: number | string;
    imgHeight?: number | string;
    disabledRotate: boolean;
    exportScale: number;
    maxScale: number;
    quality: number;
    fileType: 'png' | 'jpg';
    cancelButtonText: string;
    confirmButtonText: string;
};
export type ImgCropperResult = {
    tempFilePath: string;
    width: number;
    height: number;
    fileType: 'png' | 'jpg';
};
export type ImgCropperSignal = {
    kind: 'confirm' | 'cancel' | 'loaded' | 'error';
    phase?: 'load' | 'export' | 'config';
    result?: ImgCropperResult;
    width?: number;
    height?: number;
    message?: string;
};
export declare const initialCropperTransform: CropperTransform;
export declare function cropperAspect(value?: string): number;
export declare function cropperFrame(viewport: CropperSize, aspect: string): CropperSize;
/** Clamp the crop corners in the rotated image's coordinate system. */
export declare function cropperGeometry(source: CropperSize, crop: CropperSize, input: CropperTransform, maxScale?: number): {
    rotation: number;
    zoom: number;
    offsetX: number;
    offsetY: number;
    scale: number;
    coverScale: number;
};
export declare function cropperExportSize(frame: CropperSize, exportScale: number): {
    width: number;
    height: number;
};
export declare function cropperInitialZoom(source: CropperSize, viewport: CropperSize, cover: number, width?: number | string, height?: number | string): number;
