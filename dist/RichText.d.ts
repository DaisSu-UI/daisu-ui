import type { ReactNode } from '@lynx-js/react';
import type { CSSProperties, NodesRef, StandardProps } from '@lynx-js/types';
import type { RichTextHeading, RichTextParseOptions } from './richTextModel.js';
import type { RichTextMediaEvent, RichTextMediaSignal, RichTextMediaTimeUpdate } from './richTextMedia.js';
export type { RichTextMediaEvent, RichTextMediaTimeUpdate } from './richTextMedia.js';
export type { RichTextHeading } from './richTextModel.js';
export type RichTextError = {
    source: 'parse' | 'image' | 'audio' | 'video';
    message?: string;
    code?: string;
    src?: string;
    index?: number;
};
export type RichTextRect = {
    top: number;
    left: number;
    width: number;
    height: number;
};
export type RichTextRef = {
    playMedia: (id: string) => boolean;
    pauseMedia: (id?: string) => boolean;
    seekMedia: (id: string, seconds: number) => boolean;
    getText: () => string;
    getHeadings: () => RichTextHeading[];
    getAnchorRect: (id: string) => Promise<RichTextRect>;
    scrollToAnchor: (id: string, options?: {
        offset?: number;
        duration?: number;
    }) => Promise<void>;
};
export type RichTextProps = Omit<RichTextParseOptions, 'enableMedia'> & {
    /** Browser only: first register the custom element from daisu-ui/web. */
    mediaMode?: 'none' | 'browser';
    onMediaPlay?: (event: RichTextMediaEvent) => void;
    onMediaPause?: (event: RichTextMediaEvent) => void;
    onMediaEnded?: (event: RichTextMediaEvent) => void;
    onMediaTimeUpdate?: (event: RichTextMediaTimeUpdate) => void;
    content?: string;
    selectable?: boolean;
    previewImage?: boolean;
    loadingImage?: string;
    errorImage?: string;
    children?: ReactNode;
    onLoad?: (event: {
        imageCount: number;
    }) => void;
    onError?: (error: RichTextError) => void;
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
    /** Scroll the actual parent container using the measured viewport rect. */
    onScrollToAnchor?: (target: {
        id: string;
        rect: RichTextRect;
        offset: number;
        duration: number;
    }) => void | Promise<void>;
    className?: string;
    style?: CSSProperties;
};
export type BrowserMediaProps = StandardProps & {
    'media-config': string;
    ref?: ((node: NodesRef | null) => void) | {
        current: NodesRef | null;
    };
    bindmediaevent?: (event: {
        detail: RichTextMediaSignal;
    }) => void;
};
declare module '@lynx-js/types' {
    interface IntrinsicElements {
        'daisu-rich-media': BrowserMediaProps;
    }
}
declare global {
    namespace JSX {
        interface IntrinsicElements {
            'daisu-rich-media': BrowserMediaProps;
        }
    }
}
/** HTML is parsed into native views, nested text, images and the public Table. */
export declare const RichText: (props: Omit<RichTextParseOptions, "enableMedia"> & {
    /** Browser only: first register the custom element from daisu-ui/web. */
    mediaMode?: "none" | "browser";
    onMediaPlay?: (event: RichTextMediaEvent) => void;
    onMediaPause?: (event: RichTextMediaEvent) => void;
    onMediaEnded?: (event: RichTextMediaEvent) => void;
    onMediaTimeUpdate?: (event: RichTextMediaTimeUpdate) => void;
    content?: string;
    selectable?: boolean;
    previewImage?: boolean;
    loadingImage?: string;
    errorImage?: string;
    children?: ReactNode;
    onLoad?: (event: {
        imageCount: number;
    }) => void;
    onError?: (error: RichTextError) => void;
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
    /** Scroll the actual parent container using the measured viewport rect. */
    onScrollToAnchor?: (target: {
        id: string;
        rect: RichTextRect;
        offset: number;
        duration: number;
    }) => void | Promise<void>;
    className?: string;
    style?: CSSProperties;
} & import("react").RefAttributes<RichTextRef>) => React.ReactElement | null;
