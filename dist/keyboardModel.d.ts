export type KeyboardMode = 'default' | 'custom' | 'car';
export type CarKeyboardLang = 'zh' | 'en';
export type KeyboardKey = {
    text: string;
    type?: 'input' | 'extra' | 'delete' | 'close' | 'blank';
    wider?: boolean;
};
export declare const keyboardDigits: string[];
export declare function shuffleKeyboardDigits(random?: () => number): string[];
export declare function keyboardKeys(mode: KeyboardMode, digits: readonly string[], extraKey: string | readonly string[] | undefined, showDeleteKey: boolean, deleteText: string, lang: CarKeyboardLang): KeyboardKey[];
export declare function keyboardAppend(value: string, key: string, maxlength: number): string;
export declare function keyboardPrecisionLimitsKey(value: string, key: KeyboardKey, precision?: number): boolean;
