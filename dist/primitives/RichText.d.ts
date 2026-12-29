import type { ReactNode } from '@lynx-js/react';
import type { NodesRef } from '@lynx-js/types';
import type { RichTextNode } from '../richTextModel.js';
import type { Ref } from '@lynx-js/react';
import type { RichTextProps, RichTextRect, RichTextRef } from "../RichText.jsx";
declare function useRichTextController({ content, mediaMode, onMediaPlay, onMediaPause, onMediaEnded, onMediaTimeUpdate, baseUrl, allowDataImage, enableAnchor, selectable, tagStyle, classStyles, previewImage, loadingImage, errorImage, children, onLoad, onError, onLinkClick, onImageClick, onImageLoad, onScrollToAnchor, className, style, }: RichTextProps, ref: Ref<RichTextRef>): {
    readonly children: ReactNode;
    readonly anchor: (node: RichTextNode) => {
        ref: (ref: NodesRef | null) => void;
    } | {
        ref?: undefined;
    };
    readonly loadingImage: string | undefined;
    readonly localeText: import("../locale.js").UiTranslate;
    readonly errorImage: string | undefined;
    readonly current: import("react").MutableRefObject<{
        error: undefined;
        nodes: RichTextNode[];
        images: RichTextNode[];
        media: RichTextNode[];
        headings: import("../richTextModel.js").RichTextHeading[];
        text: string;
    } | {
        nodes: never[];
        images: never[];
        media: RichTextNode[];
        headings: never[];
        text: string;
        error: {
            source: "parse";
            message: string;
            code: string | undefined;
        };
    }>;
    readonly parsed: {
        error: undefined;
        nodes: RichTextNode[];
        images: RichTextNode[];
        media: RichTextNode[];
        headings: import("../richTextModel.js").RichTextHeading[];
        text: string;
    } | {
        nodes: never[];
        images: never[];
        media: RichTextNode[];
        headings: never[];
        text: string;
        error: {
            source: "parse";
            message: string;
            code: string | undefined;
        };
    };
    readonly alive: import("react").MutableRefObject<boolean>;
    readonly callbacks: import("react").MutableRefObject<{
        onLoad: ((event: {
            imageCount: number;
        }) => void) | undefined;
        onError: ((error: import("../RichText.jsx").RichTextError) => void) | undefined;
        onLinkClick: ((event: {
            href: string;
        }) => void) | undefined;
        onImageClick: ((event: {
            src: string;
            index: number;
        }) => void) | undefined;
        onImageLoad: ((event: {
            src: string;
            index: number;
            width: number;
            height: number;
        }) => void) | undefined;
        onScrollToAnchor: ((target: {
            id: string;
            rect: RichTextRect;
            offset: number;
            duration: number;
        }) => void | Promise<void>) | undefined;
        onMediaPlay: ((event: import("../richTextMedia.js").RichTextMediaEvent) => void) | undefined;
        onMediaPause: ((event: import("../richTextMedia.js").RichTextMediaEvent) => void) | undefined;
        onMediaEnded: ((event: import("../richTextMedia.js").RichTextMediaEvent) => void) | undefined;
        onMediaTimeUpdate: ((event: import("../richTextMedia.js").RichTextMediaTimeUpdate) => void) | undefined;
    }>;
    readonly previewImage: boolean;
    readonly setPreviewMounted: import("react").Dispatch<import("react").SetStateAction<boolean>>;
    readonly preview: {
        props: import("../ImagePreview.jsx").ImagePreviewProps;
        previewImage: (input: readonly string[] | import("../ImagePreview.jsx").ImagePreviewOptions) => void;
        closeImagePreview: () => void;
    };
    readonly width: number;
    readonly Object: ObjectConstructor;
    readonly mediaRefs: import("react").MutableRefObject<Map<RichTextNode, {
        node: NodesRef;
        failed: boolean;
    }>>;
    readonly failedMedia: import("react").MutableRefObject<WeakSet<RichTextNode>>;
    readonly sendMedia: (target: ReturnType<(id: string) => {
        node: NodesRef;
        failed: boolean;
    } | undefined>, method: string, params?: Record<string, unknown>) => boolean;
    readonly locale: import("../locale.js").UiLocale;
    readonly selectable: boolean;
    readonly className: string;
    readonly style: import("@lynx-js/types").CSSProperties | undefined;
    readonly setWidth: import("react").Dispatch<import("react").SetStateAction<number>>;
    readonly previewMounted: boolean;
};
export type RichTextRootState = NonNullable<ReturnType<typeof useRichTextController>>;
export type RichTextRootProps = RichTextProps & {
    render: (state: RichTextRootState) => ReactNode;
};
/** Unstyled state/interaction root. The render callback supplies structure and visuals. */
export declare const RichTextRoot: (props: Omit<import("../richTextModel.js").RichTextParseOptions, "enableMedia"> & {
    mediaMode?: "none" | "browser";
    onMediaPlay?: (event: import("../richTextMedia.js").RichTextMediaEvent) => void;
    onMediaPause?: (event: import("../richTextMedia.js").RichTextMediaEvent) => void;
    onMediaEnded?: (event: import("../richTextMedia.js").RichTextMediaEvent) => void;
    onMediaTimeUpdate?: (event: import("../richTextMedia.js").RichTextMediaTimeUpdate) => void;
    content?: string;
    selectable?: boolean;
    previewImage?: boolean;
    loadingImage?: string;
    errorImage?: string;
    children?: ReactNode;
    onLoad?: (event: {
        imageCount: number;
    }) => void;
    onError?: (error: import("../RichText.jsx").RichTextError) => void;
    onLinkClick?: (event: {
        href: string;
    }) => void;
    onImageClick?: (event: {
        src: string;
        index: number;
    }) => void;
    onImageLoad?: (event: {
        src: string;
        index: number;
        width: number;
        height: number;
    }) => void;
    onScrollToAnchor?: (target: {
        id: string;
        rect: RichTextRect;
        offset: number;
        duration: number;
    }) => void | Promise<void>;
    className?: string;
    style?: import("@lynx-js/types").CSSProperties;
} & {
    render: (state: RichTextRootState) => ReactNode;
} & import("react").RefAttributes<RichTextRef>) => React.ReactElement | null;
export declare const RichTextImageAlt: ((props: Omit<import("@lynx-js/types").TextProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const RichTextMissingImage: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const RichTextLine: ((props: Omit<import("@lynx-js/types").TextProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const RichTextTable: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const RichTextCell: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const RichTextMedia: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const RichTextHr: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const RichTextList: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const RichTextLi: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const RichTextMarker: ((props: Omit<import("@lynx-js/types").TextProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const RichTextLiContent: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const RichTextBlock: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const RichTextFrame: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export {};
