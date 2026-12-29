import type { NodesRef } from '@lynx-js/types';
import type { ImgCropperConfig } from '../imgCropperModel.js';
import type { ReactNode, Ref } from '@lynx-js/react';
import type { ImgCropperProps, ImgCropperRef } from "../ImgCropper.jsx";
import type { ImageEditorRef } from "../ImageEditor.jsx";
declare function useImgCropperController({ show, onShowChange, imgSrc, imgWidth, imgHeight, aspectRatio, disabledRotate, exportScale, maxScale, quality, fileType, cancelButtonText, confirmButtonText, autoChoose, mode: modeInput, adapter, rootPortal, topInset, zIndex, onConfirm, onCancel, onImgLoaded, onImgLoadError, onError, className, style, }: ImgCropperProps, ref: Ref<ImgCropperRef>): {
    readonly visible: boolean;
    readonly mode: "browser" | "app" | "none";
    readonly error: string;
    readonly rootPortal: boolean;
    readonly zIndex: number;
    readonly inset: number;
    readonly node: import("react").MutableRefObject<NodesRef | null>;
    readonly className: string;
    readonly style: import("@lynx-js/types").CSSProperties | undefined;
    readonly config: ImgCropperConfig & {
        topInset: number;
        autoChoose: boolean;
    };
    readonly state: import("react").MutableRefObject<{
        visible: boolean;
        onShowChange: ((show: boolean) => void) | undefined;
        onConfirm: ((result: import("../imgCropperModel.js").ImgCropperResult) => void) | undefined;
        onCancel: (() => void) | undefined;
        onImgLoaded: ((event: {
            res: {
                width: number;
                height: number;
            };
        }) => void) | undefined;
        onImgLoadError: ((event: {
            err: string;
        }) => void) | undefined;
        onError: ((error: {
            message: string;
            phase?: string;
        }) => void) | undefined;
        mode: "browser" | "app" | "none";
        error: string;
    }>;
    readonly closing: import("react").MutableRefObject<boolean>;
    readonly change: (value: boolean) => void;
    readonly cancel: () => void;
    readonly localeText: import("../locale.js").UiTranslate;
    readonly appEditor: import("react").RefObject<ImageEditorRef>;
};
export type ImgCropperRootState = NonNullable<ReturnType<typeof useImgCropperController>>;
export type ImgCropperRootProps = ImgCropperProps & {
    render: (state: ImgCropperRootState) => ReactNode;
};
/** Unstyled state/interaction root. The render callback supplies structure and visuals. */
export declare const ImgCropperRoot: (props: ImgCropperProps & {
    render: (state: ImgCropperRootState) => ReactNode;
} & import("react").RefAttributes<ImgCropperRef>) => React.ReactElement | null;
export {};
