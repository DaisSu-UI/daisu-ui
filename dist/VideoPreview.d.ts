import type { CSSProperties } from '@lynx-js/types';
import type { ElementMode } from './nativeElementBackend.js';
import type { ButtonEffect, ButtonGlassOptions } from "./Button.jsx";
export type PreviewVideo = {
    url: string;
    poster?: string;
    title?: string;
};
export type VideoPreviewOptions = PreviewVideo & {
    buttonEffect?: ButtonEffect;
    buttonGlass?: ButtonGlassOptions;
    closeIconColor?: string;
    zIndex?: number;
    fullScreen?: boolean;
    closePosition?: 'left-top' | 'right-top';
    onOpen?: () => void;
    onClose?: () => void;
};
export type VideoPreviewProps = Partial<VideoPreviewOptions> & {
    show?: boolean;
    onShowChange?: (show: boolean) => void;
    options?: VideoPreviewOptions;
    requestKey?: number;
    mode?: ElementMode;
    /** @deprecated 请使用 mode；保留旧调用的显式后端设置。 */
    mediaMode?: 'browser' | 'none';
    rootPortal?: boolean;
    duration?: number;
    onError?: (error: {
        src: string;
        message: string;
    }) => void;
    className?: string;
    style?: CSSProperties;
};
export type VideoPreviewRef = {
    open: (video: VideoPreviewOptions) => boolean;
    close: () => void;
};
export declare const VideoPreview: (props: Partial<VideoPreviewOptions> & {
    show?: boolean;
    onShowChange?: (show: boolean) => void;
    options?: VideoPreviewOptions;
    requestKey?: number;
    mode?: ElementMode;
    /** @deprecated 请使用 mode；保留旧调用的显式后端设置。 */
    mediaMode?: "browser" | "none";
    rootPortal?: boolean;
    duration?: number;
    onError?: (error: {
        src: string;
        message: string;
    }) => void;
    className?: string;
    style?: CSSProperties;
} & import("react").RefAttributes<VideoPreviewRef>) => React.ReactElement | null;
