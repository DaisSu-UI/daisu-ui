import type { ReactNode } from '@lynx-js/react';
import type { CSSProperties } from '@lynx-js/types';
import type { FormError, FormModel, FormSchema, FormValidateResult, FormValidateTrigger } from './formModel.js';
export type FormRef = {
    validate: (prop?: string | readonly string[]) => Promise<FormValidateResult>;
    reset: (prop?: string | readonly string[]) => void;
};
export type FormLayout = {
    disabled?: boolean;
    border?: boolean;
    center?: boolean;
    size?: 'medium' | 'large';
    titleWidth?: number | string;
    layout?: 'horizontal' | 'vertical';
    valueAlign?: 'left' | 'center' | 'right';
    asteriskPosition?: 'start' | 'end';
    hideAsterisk?: boolean;
    ellipsis?: boolean;
};
export type FormProps = FormLayout & {
    model: FormModel;
    schema?: FormSchema;
    validateTrigger?: FormValidateTrigger | readonly FormValidateTrigger[];
    resetOnChange?: boolean;
    errorType?: 'message' | 'toast' | 'none' | readonly ('message' | 'toast')[];
    onValidate?: (result: FormValidateResult) => void;
    onValidateError?: (error: unknown) => void;
    className?: string;
    style?: CSSProperties;
    children?: ReactNode;
};
export type Field = {
    trigger?: FormProps['validateTrigger'];
    token: object;
};
export type Context = {
    props: FormProps;
    errors: FormError[];
    register: (path: string, field: Field) => () => void;
    blur: (path: string) => void;
};
export declare const Form: (props: FormLayout & {
    model: FormModel;
    schema?: FormSchema;
    validateTrigger?: FormValidateTrigger | readonly FormValidateTrigger[];
    resetOnChange?: boolean;
    errorType?: "message" | "toast" | "none" | readonly ("message" | "toast")[];
    onValidate?: (result: FormValidateResult) => void;
    onValidateError?: (error: unknown) => void;
    className?: string;
    style?: CSSProperties;
    children?: ReactNode;
} & import("react").RefAttributes<FormRef>) => React.ReactElement | null;
export type FormItemProps = FormLayout & {
    prop?: string;
    title?: ReactNode;
    value?: string | number;
    placeholder?: string;
    prefixIcon?: string;
    iconSize?: number;
    icon?: ReactNode;
    label?: string;
    required?: boolean;
    validateTrigger?: FormProps['validateTrigger'];
    clickable?: boolean;
    isLink?: boolean;
    onTap?: () => void;
    className?: string;
    style?: CSSProperties;
    children?: ReactNode;
};
export declare function FormItem(props: FormItemProps): import("@lynx-js/react").JSX.Element;
