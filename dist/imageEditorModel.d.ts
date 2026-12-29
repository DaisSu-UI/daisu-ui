import type { CropperSize } from './imgCropperModel.js';
import type { ImageEditorExportRequest, ImageEditorSource } from './imageEditorAdapter.js';
export type ImageEditorDraft = {
    rotation: 0 | 90 | 180 | 270;
    flipX: boolean;
    flipY: boolean;
    aspectRatio: string;
    frameX: number;
    frameY: number;
    zoom: number;
    panX: number;
    panY: number;
};
export type ImageEditorPoint = {
    x: number;
    y: number;
};
export type ImageEditorGesture = {
    points: ImageEditorPoint[];
    start: ImageEditorDraft;
    corner?: number;
};
export declare function newImageEditorDraft(aspectRatio?: string): ImageEditorDraft;
export declare function imageEditorAspect(value: string): string;
export declare function imageEditorGeometry(source: ImageEditorSource, viewport: CropperSize, draft: ImageEditorDraft, maxScale?: number): {
    frame: {
        width: number;
        height: number;
    };
    base: CropperSize;
    rotatedWidth: number;
    rotatedHeight: number;
    x: number;
    y: number;
    rotation: number;
    zoom: number;
    offsetX: number;
    offsetY: number;
    scale: number;
    coverScale: number;
};
export declare function constrainImageEditor(source: ImageEditorSource, viewport: CropperSize, draft: ImageEditorDraft, maxScale?: number): ImageEditorDraft;
export declare function moveImageEditor(source: ImageEditorSource, viewport: CropperSize, gesture: ImageEditorGesture, points: ImageEditorPoint[], maxScale?: number): ImageEditorDraft;
export declare function imageEditorRequest(source: ImageEditorSource, viewport: CropperSize, draft: ImageEditorDraft, options?: {
    maxScale?: number;
    maxOutputSize?: number;
    exportScale?: number;
    fileType?: 'png' | 'jpg';
    quality?: number;
}): ImageEditorExportRequest;
