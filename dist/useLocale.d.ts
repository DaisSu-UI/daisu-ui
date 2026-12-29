import type { UiTranslate } from './locale.js';
/** The nearest Provider owns language; no global mutable translator or browser detection. */
export declare function useLocale(): {
    locale: import("./locale.js").UiLocale;
    t: UiTranslate;
};
