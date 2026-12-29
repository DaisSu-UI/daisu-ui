import type { ElementBackend, ElementMode } from '../nativeElementBackend.js';
import type { StandardProps } from '@lynx-js/types';
import type { VideoProps } from "../Video.jsx";
import type { VideoSignal } from '../nativeElementModel.js';
export type NativeVideoProps = StandardProps & {
    'video-config': string;
    bindvideoevent?: (event: {
        detail: VideoSignal;
    }) => void;
};
declare module '@lynx-js/types' {
    interface IntrinsicElements {
        'daisu-video': NativeVideoProps;
    }
}
declare global {
    namespace JSX {
        interface IntrinsicElements {
            'daisu-video': NativeVideoProps;
        }
    }
}
export declare function useVideoBackend(requested?: ElementMode): {
    readonly mode: ElementBackend;
    readonly official: boolean;
};
export declare function VideoRoot({ render, ...props }: VideoProps & {
    render: (state: {
        mode: ElementBackend;
        config: string;
        src: string;
        valid: boolean;
        official: boolean;
        handleEvent: (event: {
            detail: VideoSignal;
        }) => void;
    }) => import('@lynx-js/react').ReactNode;
}): import("react").ReactNode;
export declare function VideoSurface(props: NativeVideoProps): import("@lynx-js/react").JSX.Element;
export declare const VideoFrame: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: import("react").ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const VideoFallback: ((props: Omit<import("@lynx-js/types").TextProps, "style" | "children"> & {
    children?: import("react").ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
