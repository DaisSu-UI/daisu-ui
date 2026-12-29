import type { ChoiceStyle } from "../choice.jsx";
import type { ChoiceValue } from "../choice.jsx";
import type { ReactNode } from '@lynx-js/react';
export declare const Context: import("react").Context<{
    props: ChoiceStyle;
    value: ChoiceValue | null | undefined;
    select: (value: ChoiceValue) => boolean;
} | undefined>;
import type { RadioProps, RadioGroupProps } from "../Radio.jsx";
declare function useRadioController(props: RadioProps): {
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
    readonly disabled: boolean;
    readonly readonly: boolean;
    readonly checked: boolean;
    readonly tap: () => void;
};
export type RadioRootState = NonNullable<ReturnType<typeof useRadioController>>;
export type RadioRootProps = RadioProps & {
    render: (state: RadioRootState) => ReactNode;
};
/** Unstyled state/interaction root. The render callback supplies structure and visuals. */
export declare function RadioRoot({ render, ...props }: RadioRootProps): import("@lynx-js/react").JSX.Element | null;
declare function useRadioGroupController<T extends ChoiceValue = ChoiceValue>(props: RadioGroupProps<T>): {
    readonly props: RadioGroupProps<T>;
    readonly field: import("../formContext.js").FormFieldState | undefined;
    readonly current: ChoiceValue | null | undefined;
    readonly select: (next: ChoiceValue) => boolean;
    readonly direction: "vertical" | "horizontal";
    readonly className: string;
    readonly style: import("@lynx-js/types").CSSProperties | undefined;
    readonly children: ReactNode;
};
export type RadioGroupRootState<T extends ChoiceValue = ChoiceValue> = ReturnType<typeof useRadioGroupController<T>>;
export type RadioGroupRootProps<T extends ChoiceValue = ChoiceValue> = RadioGroupProps<T> & {
    render: (state: RadioGroupRootState<T>) => ReactNode;
};
export declare function RadioGroupRoot<T extends ChoiceValue = ChoiceValue>({ render, ...props }: RadioGroupRootProps<T>): import("@lynx-js/react").JSX.Element;
export declare const RadioGroupFrame: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export {};
