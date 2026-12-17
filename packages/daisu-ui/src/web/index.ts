import { registerImageEditor } from './imageEditorProcessor.js';
export { pagedListWebStyleRules } from './pagedListStyles.js';
export { createBrowserHapticAdapter } from '../haptics.js';
export { registerImageEditor };
/** Browser-only registration, before mounting <lynx-view>. */
import { registerRichTextMedia } from './richTextMediaElement.js';
import { registerImgCropper } from './imgCropperElement.js';
import { registerQrCodeExport } from './qrCodeExportElement.js';
import { registerMapElement } from './mapElement.js';
import type { BrowserMapOptions } from './mapElement.js';
import { registerVideoElement } from './videoElement.js';
import { registerBackdropBlurElement } from './backdropBlurElement.js';
export { registerRichTextMedia, registerImgCropper, registerQrCodeExport };
export { registerMapElement, registerVideoElement };
export { resolveBrowserMapAddress, resolveBrowserMapLocation } from './mapElement.js';
export type { BrowserMapOptions } from './mapElement.js';
export function registerDaisuWebComponents(options: { map?: BrowserMapOptions } = {}) { registerRichTextMedia(); registerImgCropper(); registerImageEditor(); registerQrCodeExport(); registerMapElement(options.map); registerVideoElement(); registerBackdropBlurElement(); }
