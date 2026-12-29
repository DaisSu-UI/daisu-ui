import type { HapticFeedbackOptions, HapticFeedbackProps, HapticFeedbackType } from './haptics.js';
/** Call from background events, never from render or directly from main-thread scripts. */
export declare function useHapticFeedback(options?: HapticFeedbackOptions): (type?: HapticFeedbackType) => Promise<Readonly<{
    status: import("./haptics.js").HapticFeedbackStatus;
}>>;
/** Internal event helper; pending guards also see the latest scope/component opt-out. */
export declare function useComponentHapticFeedback(props: HapticFeedbackProps, defaultEnabled?: boolean): (type?: HapticFeedbackType) => Promise<Readonly<{
    status: import("./haptics.js").HapticFeedbackStatus;
}>>;
