import type { ReactNode } from '@lynx-js/react';
export declare const errorOf: (reason: unknown, fallback: string) => Error;
import type { UploadProps, UploadFile } from "../Upload.jsx";
declare function useUploadController({ fileList, onChange, adapter, disabled: disabledProp, readonly, limit, size, deletable, showLimitNum, reupload, previewFullImage, imageMode, uploadIcon, uploadText, loadingType, loadingSize, loadingColor, beforeChoose, beforePreview, beforeRemove, onSuccess, onFail, onProgress, onPreview, onRemove, renderPreviewCover, className, evokeClassName, previewClassName, style, children, }: UploadProps): {
    readonly disabled: boolean;
    readonly className: string;
    readonly dimension: number;
    readonly style: import("@lynx-js/types").CSSProperties | undefined;
    readonly fileList: readonly UploadFile[];
    readonly previewClassName: string;
    readonly preview: (file: UploadFile, index: number) => Promise<void>;
    readonly reupload: boolean;
    readonly readonly: boolean;
    readonly localeText: import("../locale.js").UiTranslate;
    readonly imageMode: "center" | "scaleToFill" | "aspectFit" | "aspectFill";
    readonly loadingType: import("../Loading.jsx").LoadingType;
    readonly loadingSize: number;
    readonly loadingColor: string;
    readonly deletable: boolean;
    readonly remove: (file: UploadFile, index: number) => Promise<void>;
    readonly renderPreviewCover: ((event: {
        file: UploadFile;
        index: number;
    }) => ReactNode) | undefined;
    readonly withinLimit: boolean;
    readonly children: ReactNode;
    readonly evokeClassName: string;
    readonly choose: (target?: UploadFile) => Promise<void>;
    readonly uploading: boolean;
    readonly progress: number;
    readonly uploadText: string | undefined;
    readonly uploadIcon: string;
    readonly limit: number;
    readonly showLimitNum: boolean;
};
export type UploadRootState = NonNullable<ReturnType<typeof useUploadController>>;
export type UploadRootProps = UploadProps & {
    render: (state: UploadRootState) => ReactNode;
};
/** Unstyled state/interaction root. The render callback supplies structure and visuals. */
export declare function UploadRoot({ render, ...props }: UploadRootProps): import("@lynx-js/react").JSX.Element | null;
export declare const emptyFiles: readonly UploadFile[];
export declare const UploadFrame: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const UploadPreview: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const UploadPicture: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const UploadImage: ((props: Omit<import("@lynx-js/types").ImageProps, "style"> & {
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const UploadBorder: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const UploadStatus: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const UploadRemove: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const UploadEvokeSlot: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const UploadCount: ((props: Omit<import("@lynx-js/types").TextProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export {};
