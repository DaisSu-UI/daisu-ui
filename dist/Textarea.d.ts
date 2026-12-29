import type { TextFieldProps, TextFieldRef } from "./TextField.jsx";
export type TextareaProps = Omit<TextFieldProps, 'suffixIcon' | 'suffix'> & {
    autoHeight?: boolean;
    height?: number;
    minHeight?: number;
    maxHeight?: number;
    maxlines?: number;
    onLineChange?: (event: {
        lineCount: number;
    }) => void;
};
export type TextareaRef = TextFieldRef;
export declare const Textarea: (props: Omit<TextFieldProps, "suffixIcon" | "suffix"> & {
    autoHeight?: boolean;
    height?: number;
    minHeight?: number;
    maxHeight?: number;
    maxlines?: number;
    onLineChange?: (event: {
        lineCount: number;
    }) => void;
} & import("react").RefAttributes<TextFieldRef>) => React.ReactElement | null;
