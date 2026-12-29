import type { ChoiceStyle, ChoiceValue } from "./choice.jsx";
export type CheckboxRef = {
    toggle: () => void;
};
export type CheckboxGroupRef = {
    toggleAll: (options?: boolean | {
        checked?: boolean;
        skipDisabled?: boolean;
    }) => void;
};
export type CheckboxProps = ChoiceStyle & {
    name?: ChoiceValue;
    value?: ChoiceValue;
    defaultValue?: ChoiceValue;
    trueValue?: ChoiceValue;
    falseValue?: ChoiceValue;
    indeterminate?: boolean;
    onChange?: (event: {
        value: ChoiceValue;
    }) => void;
};
export type CheckboxGroupProps = ChoiceStyle & {
    value?: readonly ChoiceValue[];
    defaultValue?: readonly ChoiceValue[];
    min?: number;
    max?: number;
    onChange?: (event: {
        value: ChoiceValue[];
    }) => void;
};
export type Entry = {
    name: ChoiceValue;
    disabled: boolean;
    readonly: boolean;
};
export declare const CheckboxGroup: (props: import("./haptics.js").HapticFeedbackProps & {
    type?: import("./choice.jsx").ChoiceType;
    checkedColor?: string;
    uncheckedColor?: string;
    disabled?: boolean | null;
    readonly?: boolean | null;
    placement?: "left" | "right";
    direction?: "horizontal" | "vertical";
    size?: "large";
    maxWidth?: string;
    labelClassName?: string;
    className?: string;
    style?: import("@lynx-js/types").CSSProperties;
    renderIcon?: (state: {
        isChecked: boolean;
    }) => import("react").ReactNode;
    children?: import("react").ReactNode;
} & {
    value?: readonly ChoiceValue[];
    defaultValue?: readonly ChoiceValue[];
    min?: number;
    max?: number;
    onChange?: (event: {
        value: ChoiceValue[];
    }) => void;
} & import("react").RefAttributes<CheckboxGroupRef>) => React.ReactElement | null;
export declare const Checkbox: (props: import("./haptics.js").HapticFeedbackProps & {
    type?: import("./choice.jsx").ChoiceType;
    checkedColor?: string;
    uncheckedColor?: string;
    disabled?: boolean | null;
    readonly?: boolean | null;
    placement?: "left" | "right";
    direction?: "horizontal" | "vertical";
    size?: "large";
    maxWidth?: string;
    labelClassName?: string;
    className?: string;
    style?: import("@lynx-js/types").CSSProperties;
    renderIcon?: (state: {
        isChecked: boolean;
    }) => import("react").ReactNode;
    children?: import("react").ReactNode;
} & {
    name?: ChoiceValue;
    value?: ChoiceValue;
    defaultValue?: ChoiceValue;
    trueValue?: ChoiceValue;
    falseValue?: ChoiceValue;
    indeterminate?: boolean;
    onChange?: (event: {
        value: ChoiceValue;
    }) => void;
} & import("react").RefAttributes<CheckboxRef>) => React.ReactElement | null;
