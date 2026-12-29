export { emptyFiles } from "./primitives/Upload.jsx";
import type { CSSProperties } from '@lynx-js/types';
import type { ReactNode } from '@lynx-js/react';
import type { LoadingProps } from "./Loading.jsx";
export type UploadFile = {
    url: string;
    name?: string;
    path?: string;
    status?: 'success' | 'loading' | 'fail';
    message?: string;
    percent?: number;
};
/** Selection, credentials, validation and transport belong to the adapter/host. */
export type UploadAdapter = {
    chooseAndUpload: (onProgress: (progress: number) => void) => Promise<UploadFile | null>;
    preview?: (files: readonly UploadFile[], index: number) => void | Promise<void>;
};
export type UploadProps = {
    fileList?: readonly UploadFile[];
    onChange?: (event: {
        fileList: UploadFile[];
    }) => void;
    adapter?: UploadAdapter;
    disabled?: boolean;
    readonly?: boolean;
    limit?: number;
    size?: number;
    deletable?: boolean;
    showLimitNum?: boolean;
    reupload?: boolean;
    previewFullImage?: boolean;
    imageMode?: 'aspectFit' | 'aspectFill' | 'scaleToFill' | 'center';
    uploadIcon?: string;
    uploadText?: string;
    loadingType?: LoadingProps['type'];
    loadingSize?: number;
    loadingColor?: string;
    beforeChoose?: (event: {
        fileList: readonly UploadFile[];
        reuploadIndex?: number;
    }) => boolean | Promise<boolean>;
    beforePreview?: (file: UploadFile, index: number) => boolean | Promise<boolean>;
    beforeRemove?: (file: UploadFile, index: number) => boolean | Promise<boolean>;
    onSuccess?: (file: UploadFile) => void;
    onFail?: (error: Error) => void;
    onProgress?: (progress: number) => void;
    onPreview?: (event: {
        file: UploadFile;
        index: number;
    }) => void;
    onRemove?: (event: {
        file: UploadFile;
        index: number;
    }) => void;
    renderPreviewCover?: (event: {
        file: UploadFile;
        index: number;
    }) => ReactNode;
    className?: string;
    evokeClassName?: string;
    previewClassName?: string;
    style?: CSSProperties;
    children?: ReactNode;
};
export declare function Upload(props: UploadProps): import("@lynx-js/react").JSX.Element;
