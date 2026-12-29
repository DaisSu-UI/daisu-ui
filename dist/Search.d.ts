import type { ReactNode } from '@lynx-js/react';
import type { CSSProperties } from '@lynx-js/types';
import type { InputProps, InputRef, TextFieldEvent } from "./Input.jsx";
export type SearchRef = InputRef;
import type { GlassEffectProps } from './buttonEffect.js';
export type SearchProps = GlassEffectProps & {
    value?: string;
    defaultValue?: string;
    onChange?: (event: {
        value: string;
    }) => void;
    type?: InputProps['type'];
    placeholder?: string;
    cancelTxt?: string;
    variant?: 'plain' | 'filled' | 'light';
    hideCancel?: boolean;
    disabled?: boolean;
    maxlength?: number | string;
    placeholderLeft?: boolean;
    focus?: boolean;
    focusWhenClear?: boolean;
    placeholderColor?: string;
    prefix?: ReactNode;
    inputSuffix?: ReactNode;
    suffix?: ReactNode;
    onSearch?: (event: {
        value: string;
    }) => void;
    onCancel?: (event: {
        value: string;
    }) => void;
    onClear?: () => void;
    onFocus?: (event: TextFieldEvent) => void;
    onBlur?: (event: TextFieldEvent) => void;
    onTap?: () => void;
    inputClassName?: string;
    className?: string;
    style?: CSSProperties;
};
export declare const Search: (props: GlassEffectProps & {
    value?: string;
    defaultValue?: string;
    onChange?: (event: {
        value: string;
    }) => void;
    type?: InputProps["type"];
    placeholder?: string;
    cancelTxt?: string;
    variant?: "plain" | "filled" | "light";
    hideCancel?: boolean;
    disabled?: boolean;
    maxlength?: number | string;
    placeholderLeft?: boolean;
    focus?: boolean;
    focusWhenClear?: boolean;
    placeholderColor?: string;
    prefix?: ReactNode;
    inputSuffix?: ReactNode;
    suffix?: ReactNode;
    onSearch?: (event: {
        value: string;
    }) => void;
    onCancel?: (event: {
        value: string;
    }) => void;
    onClear?: () => void;
    onFocus?: (event: TextFieldEvent) => void;
    onBlur?: (event: TextFieldEvent) => void;
    onTap?: () => void;
    inputClassName?: string;
    className?: string;
    style?: CSSProperties;
} & import("react").RefAttributes<import("./TextField.jsx").TextFieldRef>) => React.ReactElement | null;
