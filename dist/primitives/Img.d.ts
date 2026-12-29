import type { ReactNode } from '@lynx-js/react';
import type { ImgProps } from "../Img.jsx";
declare function useImgController({ src, previewSrc, width, height, mode, round, radius, showLoading, showError, loading, error, enablePreview, onPreview, onPreviewError, onClick, onLoad, onError, alt, customImage, className, style, }: ImgProps): {
    readonly round: boolean;
    readonly status: "error" | "loading" | "success";
    readonly className: string;
    readonly autoWidth: number | undefined;
    readonly width: string | number | undefined;
    readonly autoHeight: number | undefined;
    readonly height: string | number | undefined;
    readonly radius: string | number | undefined;
    readonly style: import("@lynx-js/types").CSSProperties | undefined;
    readonly tap: () => void;
    readonly alt: string;
    readonly enablePreview: boolean;
    readonly localeText: import("../locale.js").UiTranslate;
    readonly src: string;
    readonly customImage: string;
    readonly frame: {
        width: number;
        height: number;
        left: number;
        top: number;
        mode: "scaleToFill" | "aspectFit" | "aspectFill";
    } | null;
    readonly mode: import("../imgModel.js").ImgMode;
    readonly showLoading: boolean;
    readonly loading: ReactNode;
    readonly showError: boolean;
    readonly error: ReactNode;
    readonly handleImgFrameLayoutchange: import("@lynx-js/types").EventHandler<import("@lynx-js/types").LayoutChangeDetailEvent<import("@lynx-js/types").Target>>;
    readonly handleImgImageLoad: (e: import("@lynx-js/types").LoadEvent) => void;
    readonly handleImgImageError: (e: import("@lynx-js/types").ErrorEvent) => void;
};
export type ImgRootState = NonNullable<ReturnType<typeof useImgController>>;
export type ImgRootProps = ImgProps & {
    render: (state: ImgRootState) => ReactNode;
};
/** Headless controller. Render receives state/handlers; it supplies all structure and visuals. */
export declare function ImgRoot(props: ImgRootProps): import("@lynx-js/react").JSX.Element;
export declare const ImgFrame: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const ImgImage: ((props: Omit<import("@lynx-js/types").ImageProps, "style"> & {
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const ImgPlaceholder: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export {};
