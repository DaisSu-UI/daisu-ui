import type { ImagePreviewOptions, ImagePreviewProps } from "./ImagePreview.jsx";
/** Every hook owns one preview; mount its props on a matching ImagePreview. */
export declare function useImagePreview(defaults?: ImagePreviewOptions): {
    props: ImagePreviewProps;
    previewImage: (input: readonly string[] | ImagePreviewOptions) => void;
    closeImagePreview: () => void;
};
