import type { ReactNode } from '@lynx-js/react';
import type { Ref } from '@lynx-js/react';
export declare const emptyImages: readonly string[];
import type { ImagePreviewProps, ImagePreviewOptions, ImagePreviewRef } from "../ImagePreview.jsx";
declare function useImagePreviewController({ show, onShowChange, options, requestKey, rootPortal, duration: durationProp, renderClose, renderIndicator, renderContent, className, style, ...defaults }: ImagePreviewProps, ref: Ref<ImagePreviewRef>): {
    readonly visible: boolean;
    readonly duration: number;
    readonly rootPortal: boolean;
    readonly zIndex: number;
    readonly className: string;
    readonly style: import("@lynx-js/types").CSSProperties | undefined;
    readonly closing: import("react").MutableRefObject<boolean>;
    readonly setActive: import("react").Dispatch<import("react").SetStateAction<boolean>>;
    readonly active: boolean;
    readonly requestKey: number;
    readonly revision: number;
    readonly images: readonly string[];
    readonly index: number;
    readonly loop: boolean;
    readonly state: import("react").MutableRefObject<{
        visible: boolean;
        index: number;
        settings: {
            gestureConfig: {
                minScale?: number;
                initialScale?: number;
                animationMinScale?: number;
                animationMaxScale?: number;
                initialAlignment?: import("../imagePreviewConfig.js").ImagePreviewInitialAlignment;
                speed?: number;
                inertialSpeed?: number;
                cacheGesture?: boolean;
                animationDuration?: number;
            };
            slideConfig: {
                slideAxis?: "vertical" | "horizontal" | "both";
                slideDirection?: "positive" | "negative" | "both";
                slideType?: "onlyImage" | "wholePage";
                lockCrossAxis?: boolean;
                scaleAnchor?: "touch" | "center";
                minScale?: number;
                closeThreshold?: number;
                scaleDistance?: number;
                backgroundFadeDistance?: number;
                resetPageDuration?: number;
            };
            zoomable?: boolean;
            maxScale?: number;
            doubleTapScale?: number;
            swipeToClose?: boolean;
            onSlidingPage?: (event: import("../imagePreviewConfig.js").ImagePreviewSlideEvent) => void;
            statusBarHeight?: number;
            sharedTransition?: import("../ImagePreviewMotion.jsx").ImagePreviewSharedTransition;
            buttonEffect?: import("../buttonEffect.js").ButtonEffect;
            buttonGlass?: import("../buttonEffect.js").ButtonGlassOptions;
            closeIconColor?: string;
            images?: readonly string[];
            startPosition?: number;
            showIndex?: boolean;
            loop?: boolean;
            closeable?: boolean;
            closeIcon?: string;
            closeIconPosition?: "top-left" | "top-right";
            closeOnClick?: boolean;
            zIndex?: number;
            onOpen?: () => void;
            onClose?: () => void;
            onChange?: (index: number) => void;
            onClick?: (index: number) => void;
            onLongPress?: (index: number) => void;
            saveable?: boolean;
            saveAdapter?: import("../imageSave.js").ImageSaveAdapter | null;
            onSaveResult?: (event: import("../imageSave.js").ImageSaveResultEvent) => void;
            onSaveMenuChange?: (show: boolean) => void;
        };
        onShowChange: ((show: boolean) => void) | undefined;
    }>;
    readonly setCurrent: import("react").Dispatch<import("react").SetStateAction<number>>;
    readonly closeOnClick: boolean;
    readonly close: () => void;
    readonly renderIndicator: ((info: {
        current: number;
        total: number;
    }) => ReactNode) | undefined;
    readonly showIndex: boolean;
    readonly renderClose: ((close: () => void) => ReactNode) | undefined;
    readonly closeable: boolean;
    readonly closeIconPosition: "top-left" | "top-right";
    readonly localeText: import("../locale.js").UiTranslate;
    readonly closeIcon: string;
    readonly renderContent: ((info: import("../ImagePreview.jsx").ImagePreviewSlot) => ReactNode) | undefined;
    readonly sharedTransition: import("../ImagePreviewMotion.jsx").ImagePreviewSharedTransition | undefined;
    readonly zoomable: boolean;
    readonly maxScale: number;
    readonly doubleTapScale: number;
    readonly swipeToClose: boolean;
    readonly statusBarHeight: number | undefined;
    readonly gestureConfig: {
        minScale?: number;
        initialScale?: number;
        animationMinScale?: number;
        animationMaxScale?: number;
        initialAlignment?: import("../imagePreviewConfig.js").ImagePreviewInitialAlignment;
        speed?: number;
        inertialSpeed?: number;
        cacheGesture?: boolean;
        animationDuration?: number;
    };
    readonly slideConfig: {
        slideAxis?: "vertical" | "horizontal" | "both";
        slideDirection?: "positive" | "negative" | "both";
        slideType?: "onlyImage" | "wholePage";
        lockCrossAxis?: boolean;
        scaleAnchor?: "touch" | "center";
        minScale?: number;
        closeThreshold?: number;
        scaleDistance?: number;
        backgroundFadeDistance?: number;
        resetPageDuration?: number;
    };
    readonly onSlidingPage: ((event: import("../imagePreviewConfig.js").ImagePreviewSlideEvent) => void) | undefined;
    readonly buttonEffect: import("../buttonEffect.js").ButtonEffect | undefined;
    readonly buttonGlass: import("../buttonEffect.js").ButtonGlassOptions | undefined;
    readonly closeIconColor: string | undefined;
    readonly saveEnabled: boolean;
    readonly isSaveMenuOpen: () => boolean;
    readonly saveMenuVisible: boolean;
    readonly saving: boolean;
    readonly saveResult: Readonly<{
        status: import("../imageSave.js").ImageSaveStatus;
    }> | null;
    readonly resultKey: number;
    readonly openSaveMenu: (index: number) => void;
    readonly closeSaveMenu: () => boolean;
    readonly saveImage: () => Promise<void>;
    readonly resetSave: () => void;
    readonly dismissSaveResult: () => void;
};
export type ImagePreviewRootState = NonNullable<ReturnType<typeof useImagePreviewController>>;
export type ImagePreviewRootProps = ImagePreviewProps & {
    render: (state: ImagePreviewRootState) => ReactNode;
};
/** Unstyled state/interaction root. The render callback supplies structure and visuals. */
export declare const ImagePreviewRoot: (props: ImagePreviewOptions & {
    show?: boolean;
    onShowChange?: (show: boolean) => void;
    options?: ImagePreviewOptions;
    requestKey?: number;
    rootPortal?: boolean;
    duration?: number;
    renderClose?: (close: () => void) => ReactNode;
    renderIndicator?: (info: {
        current: number;
        total: number;
    }) => ReactNode;
    renderContent?: (info: import("../ImagePreview.jsx").ImagePreviewSlot) => ReactNode;
    className?: string;
    style?: import("@lynx-js/types").CSSProperties;
} & {
    render: (state: ImagePreviewRootState) => ReactNode;
} & import("react").RefAttributes<ImagePreviewRef>) => React.ReactElement | null;
export declare const ImagePreviewItem: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const ImagePreviewCustomIndicator: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const ImagePreviewIndex: ((props: Omit<import("@lynx-js/types").TextProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const ImagePreviewCustomClose: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const ImagePreviewContent: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export {};
