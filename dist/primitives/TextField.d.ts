import type { ReactNode } from '@lynx-js/react';
import type { NodesRef } from '@lynx-js/types';
import type { Ref } from '@lynx-js/react';
export declare const textValue: (value: string | number | undefined) => string;
export declare const nonnegative: (n: number, fallback: number) => number;
import type { InternalTextFieldProps, TextFieldEvent, TextFieldRef } from "../TextField.jsx";
declare function useTextFieldController({ value, defaultValue, onChange, onInput, placeholder, maxlength, disabled: disabledProp, readonly, clearable, clearTrigger, focusWhenClear, error: errorProp, compact: compactProp, alignRight, prefixIcon, suffixIcon, prefix, suffix, showWordLimit, focus, confirmType, confirmHold, avoidKeyboard, cursorSpacing, softInputMode, holdKeyboard, selectionStart, selectionEnd, placeholderColor, inputFilter, showSoftInputOnFocus, ignoreCompositionEvent, onFocus, onBlur, onConfirm, onClear, onClickPrefixIcon, onClickSuffixIcon, onTap, onKeyboardHeightChange, className, inputClassName, style, multiline, type, textAlign, showPassword, autoHeight, height, minHeight, maxHeight, maxlines, onLineChange, }: InternalTextFieldProps, ref: Ref<TextFieldRef>): {
    readonly multiline: boolean;
    readonly compact: boolean;
    readonly disabled: boolean;
    readonly readonly: boolean;
    readonly error: boolean;
    readonly className: string;
    readonly style: import("@lynx-js/types").CSSProperties | undefined;
    readonly placeholderColor: string | undefined;
    readonly onTap: (() => void) | undefined;
    readonly prefix: ReactNode;
    readonly prefixIcon: string | undefined;
    readonly onClickPrefixIcon: (() => void) | undefined;
    readonly common: {
        ref: import("react").MutableRefObject<NodesRef | null>;
        'default-value': string;
        value: string;
        placeholder: string;
        maxlength: number;
        disabled: boolean;
        readonly: boolean;
        'input-filter': string | undefined;
        'confirm-type': "search" | "send" | "go" | "done" | "next" | undefined;
        'confirm-enter': boolean;
        'hold-keyboard': boolean;
        'show-soft-input-on-focus': boolean;
        'set-soft-input-mode': "resize" | "pan" | "unspecified" | "nothing";
        'avoid-keyboard': boolean;
        'avoid-keyboard-spacing': string;
        bindinput: (event: {
            detail: TextFieldEvent;
        }) => void;
        bindfocus: (event: {
            detail: TextFieldEvent;
        }) => void;
        bindblur: (event: {
            detail: TextFieldEvent;
        }) => void;
        bindconfirm: (event: {
            detail: TextFieldEvent;
        }) => void;
        bindkeyboardheightchange: ((event: {
            detail: {
                height: number;
            };
        }) => void) | undefined;
        className: string;
    };
    readonly type: "number" | "text" | "digit" | "password" | "tel" | "email";
    readonly maxlines: number;
    readonly textareaHeight: number;
    readonly textAlign: "left" | "center" | "right" | undefined;
    readonly alignRight: boolean;
    readonly lineBinding: {
        bindline: (event: {
            detail: {
                line: number;
            };
        }) => void;
    } | {
        bindline?: undefined;
    };
    readonly showPassword: boolean;
    readonly visiblePassword: boolean;
    readonly autoHeight: boolean;
    readonly setMeasuredHeight: import("react").Dispatch<import("react").SetStateAction<number>>;
    readonly text: string;
    readonly canClear: boolean;
    readonly showClear: boolean;
    readonly clear: () => void;
    readonly localeText: import("../locale.js").UiTranslate;
    readonly setVisiblePassword: import("react").Dispatch<import("react").SetStateAction<boolean>>;
    readonly suffix: ReactNode;
    readonly suffixIcon: string | undefined;
    readonly onClickSuffixIcon: (() => void) | undefined;
    readonly count: boolean;
    readonly maxlength: number;
};
export type TextFieldRootState = NonNullable<ReturnType<typeof useTextFieldController>>;
export type TextFieldRootProps = InternalTextFieldProps & {
    render: (state: TextFieldRootState) => ReactNode;
};
/** Unstyled state/interaction root. The render callback supplies structure and visuals. */
export declare const TextFieldRoot: (props: import("../TextField.jsx").TextFieldProps & {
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
} & {
    render: (state: TextFieldRootState) => ReactNode;
} & import("react").RefAttributes<TextFieldRef>) => React.ReactElement | null;
export declare const TextFieldFrame: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const TextFieldBody: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const TextFieldPrefix: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const TextFieldEditor: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const TextFieldTextarea: ((props: Omit<import("@lynx-js/types").TextAreaProps, "style"> & {
    value?: string;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const TextFieldInput: ((props: Omit<import("@lynx-js/types").InputProps, "style"> & {
    value?: string;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const TextFieldMirror: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const TextFieldMirrorLine: ((props: Omit<import("@lynx-js/types").TextProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const TextFieldFooter: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const TextFieldClear: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const TextFieldEye: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const TextFieldSuffix: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const TextFieldCount: ((props: Omit<import("@lynx-js/types").TextProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export {};
