import type { ReactNode } from '@lynx-js/react';
import type { ImageEditorAdapter } from '../imageEditorAdapter.js';
import type { ImageEditorDraft } from '../imageEditorModel.js';
import type { ImageEditorProps, ImageEditorRef } from "../ImageEditor.jsx";
import type { ImageEditorViewportRef } from "../ImageEditorViewport.jsx";
declare function useImageEditorController(props: ImageEditorProps, ref: import('@lynx-js/react').Ref<ImageEditorRef>): {
    props: ImageEditorProps;
    show: boolean;
    mode: "browser" | "app" | "none";
    adapter: ImageEditorAdapter | null | undefined;
    browser: {
        node: import("react").MutableRefObject<import("@lynx-js/types").NodesRef | null>;
        adapter: ImageEditorAdapter;
        reply: ({ detail }: {
            detail: import("../imageEditorBrowserBridge.js").ImageEditorProcessorReply;
        }) => void;
    };
    viewport: import("react").RefObject<ImageEditorViewportRef>;
    source: Readonly<{
        uri: string;
        width: number;
        height: number;
    }> | undefined;
    draft: ImageEditorDraft;
    error: string;
    loading: boolean;
    busy: boolean;
    methods: ImageEditorRef;
    commit: (value: ImageEditorDraft) => void;
    t: import("../locale.js").UiTranslate;
    canUndo: boolean;
    canRedo: boolean;
    retry: () => void;
};
export type ImageEditorRootState = ReturnType<typeof useImageEditorController>;
export type ImageEditorRootProps = ImageEditorProps & {
    render: (state: ImageEditorRootState) => ReactNode;
};
export declare const ImageEditorRoot: import("react").ForwardRefExoticComponent<ImageEditorProps & {
    render: (state: ImageEditorRootState) => ReactNode;
} & import("react").RefAttributes<ImageEditorRef>>;
export {};
