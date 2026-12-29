import type { CSSProperties } from '@lynx-js/types';
import type { ImageEditorAdapter, ImageEditorExportRequest, ImageEditorMode, ImageEditorResult } from './imageEditorAdapter.js';
import type { ImageEditorDraft } from './imageEditorModel.js';
export type ImageEditorProps = {
    src: string;
    show?: boolean;
    mode?: ImageEditorMode;
    /** undefined inherits ConfigProvider; null explicitly disables export. Browser uses Canvas automatically. */
    adapter?: ImageEditorAdapter | null;
    aspectRatio?: string;
    aspectRatios?: readonly string[];
    maxScale?: number;
    maxOutputSize?: number;
    /** Optional viewport-based output size; omitted exports source pixels up to maxOutputSize. */
    exportScale?: number;
    quality?: number;
    fileType?: 'png' | 'jpg';
    timeout?: number;
    rootPortal?: boolean;
    zIndex?: number;
    topInset?: number;
    disabledRotate?: boolean;
    /** Avatar workflow: fixed crop frame and only rotate/reset controls. */
    cropOnly?: boolean;
    confirmButtonText?: string;
    cancelButtonText?: string;
    onShowChange?: (show: boolean) => void;
    onConfirm?: (result: ImageEditorResult, request: ImageEditorExportRequest) => void;
    onCancel?: () => void;
    onChange?: (draft: ImageEditorDraft) => void;
    onImgLoaded?: (event: {
        res: {
            width: number;
            height: number;
        };
    }) => void;
    onError?: (error: {
        message: string;
        phase: 'prepare' | 'export' | 'config';
    }) => void;
    className?: string;
    style?: CSSProperties;
};
export type ImageEditorRef = {
    confirm: () => boolean;
    cancel: () => void;
    chooseImage: () => boolean;
    rotate: (degrees?: number) => boolean;
    setRotate: (degrees: number) => boolean;
    zoom: (factor: number) => boolean;
    flip: (axis: 'horizontal' | 'vertical') => boolean;
    setAspectRatio: (aspectRatio: string) => boolean;
    undo: () => boolean;
    redo: () => boolean;
    reset: () => boolean;
    releaseResult: (result: Pick<ImageEditorResult, 'tempFilePath'>) => void;
};
export declare const ImageEditor: (props: ImageEditorProps & import("react").RefAttributes<ImageEditorRef>) => React.ReactElement | null;
