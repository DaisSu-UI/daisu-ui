import type { ChoiceStyle, ChoiceValue } from "./choice.jsx";
export type RadioProps = ChoiceStyle & {
    value: ChoiceValue;
};
export type RadioGroupProps<T extends ChoiceValue = ChoiceValue> = ChoiceStyle & {
    value?: T | null;
    defaultValue?: T | null;
    onChange?: (value: T | null) => void;
    allowUncheck?: boolean;
};
export declare function RadioGroup<T extends ChoiceValue = ChoiceValue>(props: RadioGroupProps<T>): import("@lynx-js/react").JSX.Element;
export declare function Radio(props: RadioProps): import("@lynx-js/react").JSX.Element;
