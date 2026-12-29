import type { ReactNode } from '@lynx-js/react';
import type { CSSProperties } from '@lynx-js/types';
export type TextFieldEvent = {
    value: string;
    selectionStart?: number;
    selectionEnd?: number;
    isComposing?: boolean;
};
export type TextFieldRef = {
    focus: () => void;
    blur: () => void;
    setSelectionRange: (start: number, end: number) => void;
};
export type TextFieldProps = {
    value?: string | number;
    defaultValue?: string | number;
    onChange?: (value: string) => void;
    onInput?: (event: TextFieldEvent) => void;
    placeholder?: string;
    maxlength?: number;
    disabled?: boolean;
    readonly?: boolean;
    clearable?: boolean;
    clearTrigger?: 'always' | 'focus';
    focusWhenClear?: boolean;
    error?: boolean;
    compact?: boolean;
    alignRight?: boolean;
    prefixIcon?: string;
    suffixIcon?: string;
    prefix?: ReactNode;
    suffix?: ReactNode;
    showWordLimit?: boolean;
    focus?: boolean;
    confirmType?: 'done' | 'go' | 'next' | 'search' | 'send';
    confirmHold?: boolean;
    avoidKeyboard?: boolean;
    cursorSpacing?: number;
    softInputMode?: 'unspecified' | 'nothing' | 'pan' | 'resize';
    holdKeyboard?: boolean;
    selectionStart?: number;
    selectionEnd?: number;
    placeholderColor?: string;
    inputFilter?: string;
    showSoftInputOnFocus?: boolean;
    ignoreCompositionEvent?: boolean;
    onFocus?: (event: TextFieldEvent) => void;
    onBlur?: (event: TextFieldEvent) => void;
    onConfirm?: (event: TextFieldEvent) => void;
    onClear?: () => void;
    onClickPrefixIcon?: () => void;
    onClickSuffixIcon?: () => void;
    onTap?: () => void;
    onKeyboardHeightChange?: (event: {
        height: number;
    }) => void;
    className?: string;
    inputClassName?: string;
    style?: CSSProperties;
};
export type InternalTextFieldProps = TextFieldProps & {
    multiline?: boolean;
    type?: 'text' | 'number' | 'digit' | 'password' | 'tel' | 'email';
    showPassword?: boolean;
    textAlign?: 'left' | 'center' | 'right';
    autoHeight?: boolean;
    height?: number;
    minHeight?: number;
    maxHeight?: number;
    maxlines?: number;
    onLineChange?: (event: {
        lineCount: number;
    }) => void;
};
/** Shared native editing/synchronization; browser APIs belong only in the H5 host. */
export declare const TextField: (props: TextFieldProps & {
    multiline?: boolean;
    type?: "text" | "number" | "digit" | "password" | "tel" | "email";
    showPassword?: boolean;
    textAlign?: "left" | "center" | "right";
    autoHeight?: boolean;
    height?: number;
    minHeight?: number;
    maxHeight?: number;
    maxlines?: number;
    onLineChange?: (event: {
        lineCount: number;
    }) => void;
} & import("react").RefAttributes<TextFieldRef>) => React.ReactElement | null;
