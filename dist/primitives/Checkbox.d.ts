import type { ChoiceValue } from "../choice.jsx";
import type { ReactNode, Ref } from '@lynx-js/react';
export declare const Context: import("react").Context<{
    props: CheckboxGroupProps;
    value: readonly ChoiceValue[];
    toggle: (entry: Entry) => boolean;
    register: (entry: Entry) => () => void;
} | undefined>;
import type { CheckboxProps, CheckboxRef, CheckboxGroupRef, CheckboxGroupProps, Entry } from "../Checkbox.jsx";
declare function useCheckboxController(props: CheckboxProps, ref: Ref<CheckboxRef>): {
    readonly merged: {
        enableHapticFeedback?: boolean;
        hapticFeedbackType?: import("../haptics.js").HapticFeedbackType;
        type?: import("../choice.jsx").ChoiceType;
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
        }) => ReactNode;
        children?: ReactNode;
    };
    readonly checked: boolean;
    readonly indeterminate: boolean | undefined;
    readonly disabled: boolean;
    readonly readonly: boolean;
    readonly toggle: (userInteraction?: boolean) => void;
};
export type CheckboxRootState = NonNullable<ReturnType<typeof useCheckboxController>>;
export type CheckboxRootProps = CheckboxProps & {
    render: (state: CheckboxRootState) => ReactNode;
};
/** Unstyled state/interaction root. The render callback supplies structure and visuals. */
export declare const CheckboxRoot: (props: import("../haptics.js").HapticFeedbackProps & {
    type?: import("../choice.jsx").ChoiceType;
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
    }) => ReactNode;
    children?: ReactNode;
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
} & {
    render: (state: CheckboxRootState) => ReactNode;
} & import("react").RefAttributes<CheckboxRef>) => React.ReactElement | null;
declare function useCheckboxGroupController(props: CheckboxGroupProps, ref: Ref<CheckboxGroupRef>): {
    readonly props: CheckboxGroupProps;
    readonly field: import("../formContext.js").FormFieldState | undefined;
    readonly current: readonly ChoiceValue[];
    readonly toggle: (entry: Entry) => boolean;
    readonly register: (entry: Entry) => () => void;
    readonly direction: "vertical" | "horizontal";
    readonly className: string;
    readonly style: import("@lynx-js/types").CSSProperties | undefined;
    readonly children: ReactNode;
};
export type CheckboxGroupRootState = NonNullable<ReturnType<typeof useCheckboxGroupController>>;
export type CheckboxGroupRootProps = CheckboxGroupProps & {
    render: (state: CheckboxGroupRootState) => ReactNode;
};
/** Unstyled state/interaction root. The render callback supplies structure and visuals. */
export declare const CheckboxGroupRoot: (props: import("../haptics.js").HapticFeedbackProps & {
    type?: import("../choice.jsx").ChoiceType;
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
    }) => ReactNode;
    children?: ReactNode;
} & {
    value?: readonly ChoiceValue[];
    defaultValue?: readonly ChoiceValue[];
    min?: number;
    max?: number;
    onChange?: (event: {
        value: ChoiceValue[];
    }) => void;
} & {
    render: (state: CheckboxGroupRootState) => ReactNode;
} & import("react").RefAttributes<CheckboxGroupRef>) => React.ReactElement | null;
export declare const CheckboxGroupFrame: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export {};
