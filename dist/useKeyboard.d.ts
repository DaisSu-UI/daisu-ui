import type { InputKeyboardAvoidance } from './configContext.js';
export declare function useKeyboardStore(): {
    getHeight: () => number;
    claim(id: object): void;
    publish(id: object, next: number): void;
    release(id: object): void;
    reset(): void;
    subscribe(listener: (height: number) => void): () => void;
};
export type KeyboardState = {
    /** Current keyboard height in CSS pixels. */
    height: number;
    visible: boolean;
    /** Clear layout state after a host keyboard-hidden event; does not close the OS keyboard. */
    reset: () => void;
};
export declare function useKeyboard(): KeyboardState;
export declare function nativeKeyboardHeight(height: number, browser: boolean): number;
/** Fallback for fields outside a KeyboardScrollView. Use a KeyboardProvider or ConfigProvider scope. */
export declare function useKeyboardAvoidance(): InputKeyboardAvoidance;
