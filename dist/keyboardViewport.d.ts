export type KeyboardRect = {
    top: number;
    bottom: number;
};
/** Keep a overlay viewport's frame fixed; only the part above the keyboard remains scrollable. */
export declare function keyboardOverlayLayout(frame: KeyboardRect, screenHeight: number, keyboardHeight: number): {
    height: number;
    visible: number;
    covered: number;
};
/** Android's input event reports physical pixels; layout methods return CSS pixels. */
export declare function keyboardHeightInCssPixels(height: number, platform: string, ratio?: number, browser?: boolean): number;
export declare function keyboardScrollOffset(field: KeyboardRect, viewport: KeyboardRect): number;
/** Keeps keyboard motion inside a scroll viewport; late native measurements cannot move a newer focus. */
export declare function createKeyboardViewport<T>(port: {
    field: (input: T) => Promise<KeyboardRect>;
    viewport: () => Promise<KeyboardRect>;
    offset: () => Promise<number>;
    screenHeight: () => number;
    scroll: (offset: number) => void;
    inset: (height: number) => void;
}): {
    onFocus(input: T): void;
    onBlur(input: T): void;
    onInput(input: T): void;
    onKeyboardHeightChange(event: {
        height: number;
    }): void;
    hide(): void;
    dispose(): void;
};
