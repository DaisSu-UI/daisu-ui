import type { CSSProperties, NodesRef, StandardProps } from '@lynx-js/types';
import type { ImageEditorAdapter } from './imageEditorAdapter.js';
import type { ImgCropperResult, ImgCropperSignal } from './imgCropperModel.js';
export type { ImgCropperResult } from './imgCropperModel.js';
export type BrowserCropperProps = StandardProps & {
    'cropper-config': string;
    ref?: {
        current: NodesRef | null;
    };
    bindcropperevent?: (event: {
        detail: ImgCropperSignal;
    }) => void;
};
declare module '@lynx-js/types' {
    interface IntrinsicElements {
        'daisu-img-cropper': BrowserCropperProps;
    }
}
declare global {
    namespace JSX {
        interface IntrinsicElements {
            'daisu-img-cropper': BrowserCropperProps;
        }
    }
}
export type ImgCropperProps = {
    show?: boolean;
    onShowChange?: (show: boolean) => void;
    imgSrc?: string;
    imgWidth?: number | string;
    imgHeight?: number | string;
    aspectRatio?: string;
    disabledRotate?: boolean;
    exportScale?: number;
    maxScale?: number;
    quality?: number;
    fileType?: 'png' | 'jpg' | 'jpeg';
    cancelButtonText?: string;
    confirmButtonText?: string;
    autoChoose?: boolean;
    /** auto selects browser Canvas or the App adapter. native is an alias for app. */
    mode?: 'auto' | 'browser' | 'app' | 'native' | 'none';
    adapter?: ImageEditorAdapter | null;
    rootPortal?: boolean;
    topInset?: number;
    zIndex?: number;
    onConfirm?: (result: ImgCropperResult) => void;
    onCancel?: () => void;
    onImgLoaded?: (event: {
        res: {
            width: number;
            height: number;
        };
    }) => void;
    onImgLoadError?: (event: {
        err: string;
    }) => void;
    onError?: (error: {
        message: string;
        phase?: string;
    }) => void;
    className?: string;
    style?: CSSProperties;
};
export type ImgCropperRef = {
    open: (src?: string) => boolean;
    close: () => void;
    chooseImage: () => boolean;
    confirm: () => boolean;
    setRotate: (deg: number) => boolean;
    resetImg: () => boolean;
    revertIsAnimation: (animation: boolean) => boolean;
    downloadResult: (url: string) => boolean;
    revokeResult: (url: string) => void;
};
/** Avatar cropper. Browser host registers Canvas; App shares the ImageEditor engine. */
export declare const ImgCropper: (props: ImgCropperProps & import("react").RefAttributes<ImgCropperRef>) => React.ReactElement | null;
