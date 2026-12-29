/** Source pixels must already have EXIF orientation baked in. uri is also used for preview. */
export type ImageEditorSource = Readonly<{
    uri: string;
    width: number;
    height: number;
}>;
export type ImageEditorMode = 'auto' | 'browser' | 'app' | 'none';
export type ImageEditorResult = Readonly<{
    tempFilePath: string;
    width: number;
    height: number;
    fileType: 'png' | 'jpg';
}>;
/** Rotate clockwise, flip in rotated-image axes, then crop; units are source pixels. */
export type ImageEditorExportRequest = Readonly<{
    version: 1;
    source: ImageEditorSource;
    rotation: 0 | 90 | 180 | 270;
    flipX: boolean;
    flipY: boolean;
    crop: Readonly<{
        x: number;
        y: number;
        width: number;
        height: number;
    }>;
    output: Readonly<{
        width: number;
        height: number;
        fileType: 'png' | 'jpg';
        quality: number;
    }>;
}>;
export type ImageEditorAdapter = {
    prepare: (request: {
        uri: string;
    }) => Promise<ImageEditorSource>;
    export: (request: ImageEditorExportRequest) => Promise<ImageEditorResult>;
    /** Release only adapter-owned temporary files. Confirmed results belong to the caller. */
    release?: (uri: string) => void | Promise<void>;
    /** Optional system picker; null means the user cancelled. */
    chooseImage?: () => Promise<string | null>;
};
export type ImageEditorHostCall = (method: string, params: Record<string, unknown>) => Promise<unknown>;
export declare function validateImageEditorSource(input: unknown): ImageEditorSource;
export declare function validateImageEditorResult(input: unknown, request: ImageEditorExportRequest): ImageEditorResult;
/** Use the application's request/reply bridge; this package does not assume a channel name. */
export declare function createImageEditorAdapter(call: ImageEditorHostCall): ImageEditorAdapter;
export declare function imageEditorMode(mode?: ImageEditorMode, platform?: string): Exclude<ImageEditorMode, 'auto'>;
