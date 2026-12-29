import type { ReactNode, Ref } from '@lynx-js/react';
import type { VideoPreviewProps, VideoPreviewOptions, VideoPreviewRef } from "../VideoPreview.jsx";
declare function useVideoPreviewController({ show, onShowChange, options, requestKey, mode: requestedMode, mediaMode, rootPortal, duration: durationProp, onError, className, style, ...defaults }: VideoPreviewProps, ref: Ref<VideoPreviewRef>): {
    readonly active: boolean;
    readonly rootPortal: boolean;
    readonly duration: number;
    readonly close: () => void;
    readonly settings: {
        url?: string | undefined;
        poster?: string;
        title?: string;
        buttonEffect?: import("../buttonEffect.js").ButtonEffect;
        buttonGlass?: import("../buttonEffect.js").ButtonGlassOptions;
        closeIconColor?: string;
        zIndex?: number;
        fullScreen?: boolean;
        closePosition?: "left-top" | "right-top";
        onOpen?: () => void;
        onClose?: () => void;
    };
    readonly className: string;
    readonly style: import("@lynx-js/types").CSSProperties | undefined;
    readonly requestKey: number;
    readonly revision: number;
    readonly mode: import("../nativeElementBackend.js").ElementBackend;
    readonly src: string;
    readonly state: import("react").MutableRefObject<{
        visible: boolean;
        settings: {
            url?: string | undefined;
            poster?: string;
            title?: string;
            buttonEffect?: import("../buttonEffect.js").ButtonEffect;
            buttonGlass?: import("../buttonEffect.js").ButtonGlassOptions;
            closeIconColor?: string;
            zIndex?: number;
            fullScreen?: boolean;
            closePosition?: "left-top" | "right-top";
            onOpen?: () => void;
            onClose?: () => void;
        };
        onShowChange: ((show: boolean) => void) | undefined;
        onError: ((error: {
            src: string;
            message: string;
        }) => void) | undefined;
        mode: import("../nativeElementBackend.js").ElementBackend;
        requestKey: number;
    }>;
    readonly localeText: import("../locale.js").UiTranslate;
};
export type VideoPreviewRootState = NonNullable<ReturnType<typeof useVideoPreviewController>>;
export type VideoPreviewRootProps = VideoPreviewProps & {
    render: (state: VideoPreviewRootState) => ReactNode;
};
/** 无样式的预览状态；媒体播放统一交给 Video。 */
export declare const VideoPreviewRoot: (props: Partial<VideoPreviewOptions> & {
    show?: boolean;
    onShowChange?: (show: boolean) => void;
    options?: VideoPreviewOptions;
    requestKey?: number;
    mode?: import("../nativeElementBackend.js").ElementMode;
    mediaMode?: "browser" | "none";
    rootPortal?: boolean;
    duration?: number;
    onError?: (error: {
        src: string;
        message: string;
    }) => void;
    className?: string;
    style?: import("@lynx-js/types").CSSProperties;
} & {
    render: (state: VideoPreviewRootState) => ReactNode;
} & import("react").RefAttributes<VideoPreviewRef>) => React.ReactElement | null;
export declare const VideoPreviewStage: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export {};
