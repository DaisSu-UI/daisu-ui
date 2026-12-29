import type { ImagePreviewOptions } from "./ImagePreview.jsx";
import type { ImageSaveAdapter } from './imageSave.js';
/** Internal controller shared by the styled preview and its unstyled root. */
export declare function useImagePreviewSave(input: {
    visible: boolean;
    requestKey: number;
    revision: number;
    images: readonly string[];
    adapter: ImageSaveAdapter | null | undefined;
    settings: ImagePreviewOptions;
}): {
    saveEnabled: boolean;
    isSaveMenuOpen: () => boolean;
    saveMenuVisible: boolean;
    saving: boolean;
    saveResult: Readonly<{
        status: import("./imageSave.js").ImageSaveStatus;
    }> | null;
    resultKey: number;
    openSaveMenu: (index: number) => void;
    closeSaveMenu: () => boolean;
    saveImage: () => Promise<void>;
    resetSave: () => void;
    dismissSaveResult: () => void;
};
