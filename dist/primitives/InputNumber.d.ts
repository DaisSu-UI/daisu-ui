import type { InputNumberValue } from '../inputNumberModel.js';
import type { ReactNode } from '@lynx-js/react';
import type { InputNumberProps } from "../InputNumber.jsx";
declare function useInputNumberController({ value, defaultValue, onChange, min, max, step, precision, stepStrictly, allowNull, disabled: disabledProp, disableInput, disableMinus, disablePlus, withoutInput, inputWidth, placeholder, avoidKeyboard, beforeChange, longPress, immediateChange, updateOnInit, inputType, theme, round, className, style, onFocus, onBlur, enableHapticFeedback, hapticFeedbackType, }: InputNumberProps): {
    readonly buttonDisabled: (direction: -1 | 1) => boolean;
    readonly localeText: import("../locale.js").UiTranslate;
    readonly tap: (direction: -1 | 1) => void;
    readonly start: (direction: -1 | 1) => void;
    readonly stop: () => void;
    readonly pressDirection: 1 | -1 | null;
    readonly theme: import("../InputNumber.jsx").InputNumberTheme;
    readonly disabled: boolean;
    readonly round: boolean;
    readonly withoutInput: boolean;
    readonly className: string;
    readonly style: import("@lynx-js/types").CSSProperties | undefined;
    readonly inputType: "number" | "digit";
    readonly inputWidth: string | number;
    readonly draft: string;
    readonly edit: (text: string) => void;
    readonly disableInput: boolean;
    readonly placeholder: string;
    readonly avoidKeyboard: boolean;
    readonly onFocus: ((event: import("../TextField.jsx").TextFieldEvent) => void) | undefined;
    readonly commit: (raw: InputNumberValue, preserveDraft?: boolean, userStep?: boolean) => Promise<void>;
    readonly onBlur: ((event: import("../TextField.jsx").TextFieldEvent) => void) | undefined;
};
export type InputNumberRootState = NonNullable<ReturnType<typeof useInputNumberController>>;
export type InputNumberRootProps = InputNumberProps & {
    render: (state: InputNumberRootState) => ReactNode;
};
/** Unstyled state/interaction root. The render callback supplies structure and visuals. */
export declare function InputNumberRoot({ render, ...props }: InputNumberRootProps): import("@lynx-js/react").JSX.Element | null;
export declare const InputNumberAction: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const InputNumberHorizontal: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const InputNumberVertical: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const InputNumberDivider: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const InputNumberFrame: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const InputNumberInner: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export {};
