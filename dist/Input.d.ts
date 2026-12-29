import type { TextFieldProps, TextFieldRef } from "./TextField.jsx";
export type InputProps = TextFieldProps & {
    type?: 'text' | 'number' | 'digit' | 'password' | 'tel' | 'email';
    showPassword?: boolean;
};
export type InputRef = TextFieldRef;
export declare const Input: (props: TextFieldProps & {
    type?: "text" | "number" | "digit" | "password" | "tel" | "email";
    showPassword?: boolean;
} & import("react").RefAttributes<TextFieldRef>) => React.ReactElement | null;
export type { TextFieldEvent } from "./TextField.jsx";
