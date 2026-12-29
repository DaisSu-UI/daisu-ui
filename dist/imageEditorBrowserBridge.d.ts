import type { NodesRef, StandardProps } from '@lynx-js/types';
export type ImageEditorProcessorReply = {
    id: number;
    result?: unknown;
    error?: string;
};
export type ImageEditorProcessorProps = StandardProps & {
    ref?: {
        current: NodesRef | null;
    };
    bindprocessorreply?: (event: {
        detail: ImageEditorProcessorReply;
    }) => void;
};
declare module '@lynx-js/types' {
    interface IntrinsicElements {
        'daisu-image-editor-processor': ImageEditorProcessorProps;
    }
}
declare global {
    namespace JSX {
        interface IntrinsicElements {
            'daisu-image-editor-processor': ImageEditorProcessorProps;
        }
    }
}
/** Async custom-element operations reply by id; invoke itself returns a cloneable boolean. */
export declare function useImageEditorBrowserBridge(): {
    node: import("react").MutableRefObject<NodesRef | null>;
    adapter: import("./imageEditorAdapter.js").ImageEditorAdapter;
    reply: ({ detail }: {
        detail: ImageEditorProcessorReply;
    }) => void;
};
