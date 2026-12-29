import type { ReactNode } from '@lynx-js/react';
import type { FormError, FormValidateTrigger } from '../formModel.js';
import type { Ref } from '@lynx-js/react';
export declare const displays: (value: FormProps["errorType"], target: "message" | "toast") => boolean;
export declare const triggers: (value: FormProps["validateTrigger"], target: FormValidateTrigger) => boolean;
export declare const FormContext: import("react").Context<Context | undefined>;
import type { FormProps, FormRef, Field, Context, FormItemProps } from "../Form.jsx";
declare function useFormController(props: FormProps, ref: Ref<FormRef>): {
    readonly props: FormProps;
    readonly showMessages: boolean;
    readonly errors: FormError[];
    readonly register: (path: string, field: Field) => () => void;
    readonly blur: (path: string) => void;
    readonly className: string;
    readonly style: import("@lynx-js/types").CSSProperties | undefined;
    readonly children: ReactNode;
    readonly showToast: boolean;
    readonly toast: {
        props: import("../Toast.jsx").ToastProps;
        show: (input: string | import("../Toast.jsx").ToastOptions) => void;
        close: () => void;
        success: (input: string | import("../Toast.jsx").ToastOptions) => void;
        error: (input: string | import("../Toast.jsx").ToastOptions) => void;
        alert: (input: string | import("../Toast.jsx").ToastOptions) => void;
        warning: (input: string | import("../Toast.jsx").ToastOptions) => void;
        info: (input: string | import("../Toast.jsx").ToastOptions) => void;
        loading: (input: string | import("../Toast.jsx").ToastOptions) => void;
    };
};
export type FormRootState = NonNullable<ReturnType<typeof useFormController>>;
export type FormRootProps = FormProps & {
    render: (state: FormRootState) => ReactNode;
};
/** Unstyled state/interaction root. The render callback supplies structure and visuals. */
export declare const FormRoot: (props: import("../Form.jsx").FormLayout & {
    model: import("../formModel.js").FormModel;
    schema?: import("../formModel.js").FormSchema;
    validateTrigger?: FormValidateTrigger | readonly FormValidateTrigger[];
    resetOnChange?: boolean;
    errorType?: "message" | "toast" | "none" | readonly ("message" | "toast")[];
    onValidate?: (result: import("../formModel.js").FormValidateResult) => void;
    onValidateError?: (error: unknown) => void;
    className?: string;
    style?: import("@lynx-js/types").CSSProperties;
    children?: ReactNode;
} & {
    render: (state: FormRootState) => ReactNode;
} & import("react").RefAttributes<FormRef>) => React.ReactElement | null;
declare function useFormItemController({ prop, title, value, placeholder, prefixIcon, iconSize, icon, label, required, validateTrigger, clickable, isLink, onTap, className, style, children, ...layout }: FormItemProps): {
    readonly disabled: boolean;
    readonly error: string | undefined;
    readonly path: string | undefined;
    readonly formRef: import("react").MutableRefObject<Context | undefined>;
    readonly className: string;
    readonly style: import("@lynx-js/types").CSSProperties | undefined;
    readonly title: ReactNode;
    readonly label: string | undefined;
    readonly value: string | number | undefined;
    readonly placeholder: string | undefined;
    readonly icon: ReactNode;
    readonly prefixIcon: string | undefined;
    readonly iconSize: number;
    readonly settings: {
        disabled?: boolean;
        border?: boolean;
        center?: boolean;
        size?: "medium" | "large";
        titleWidth?: number | string;
        layout?: "horizontal" | "vertical";
        valueAlign?: "left" | "center" | "right";
        asteriskPosition?: "start" | "end";
        hideAsterisk?: boolean;
        ellipsis?: boolean;
        model?: import("../formModel.js").FormModel | undefined;
        schema?: import("../formModel.js").FormSchema;
        validateTrigger?: FormValidateTrigger | readonly FormValidateTrigger[];
        resetOnChange?: boolean;
        errorType?: "message" | "toast" | "none" | readonly ("message" | "toast")[];
        onValidate?: (result: import("../formModel.js").FormValidateResult) => void;
        onValidateError?: (error: unknown) => void;
        className?: string;
        style?: import("@lynx-js/types").CSSProperties;
        children?: ReactNode;
    };
    readonly required: boolean | undefined;
    readonly form: Context | undefined;
    readonly width: string | number;
    readonly clickable: boolean | undefined;
    readonly isLink: boolean | undefined;
    readonly onTap: (() => void) | undefined;
    readonly children: ReactNode;
};
export type FormItemRootState = NonNullable<ReturnType<typeof useFormItemController>>;
export type FormItemRootProps = FormItemProps & {
    render: (state: FormItemRootState) => ReactNode;
};
/** Unstyled state/interaction root. The render callback supplies structure and visuals. */
export declare function FormItemRoot({ render, ...props }: FormItemRootProps): import("@lynx-js/react").JSX.Element | null;
export declare const FormFrame: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const FormItemFrame: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const FormItemContent: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const FormItemPlaceholder: ((props: Omit<import("@lynx-js/types").TextProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const FormItemError: ((props: Omit<import("@lynx-js/types").TextProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export {};
