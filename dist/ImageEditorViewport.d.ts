import type { ImageEditorDraft } from './imageEditorModel.js';
export type ImageEditorViewportRef = {
    read: () => Promise<{
        draft: ImageEditorDraft;
        viewport: {
            width: number;
            height: number;
        };
    }>;
};
/** Main-thread feedback; only completed gestures cross to React history. */
export declare const ImageEditorViewport: (props: {
    source: Readonly<{
        uri: string;
        width: number;
        height: number;
    }>;
    value: ImageEditorDraft;
    disabled: boolean;
    maxScale: number;
    resizable?: boolean;
    onCommit: (draft: ImageEditorDraft) => void;
} & import("react").RefAttributes<ImageEditorViewportRef>) => React.ReactElement | null;
