export type FormFieldState = {
    disabled: boolean;
    compact: boolean;
    error: boolean;
    onBlur: () => void;
};
export declare const FormFieldContext: import("react").Context<FormFieldState | undefined>;
