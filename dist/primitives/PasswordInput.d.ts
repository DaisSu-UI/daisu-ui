import type { ReactNode } from '@lynx-js/react';
import type { PasswordInputProps } from "../PasswordInput.jsx";
declare function usePasswordInputController({ value, mask, info, errorInfo, gutter, length, focused, disabled: disabledProp, onFocus, className, style, }: PasswordInputProps): {
    readonly disabled: boolean;
    readonly className: string;
    readonly style: import("@lynx-js/types").CSSProperties | undefined;
    readonly localeText: import("../locale.js").UiTranslate;
    readonly mask: boolean;
    readonly characters: string[];
    readonly count: number;
    readonly gap: {
        value: string;
        spaced: boolean;
    };
    readonly focused: boolean;
    readonly errorInfo: string;
    readonly info: string;
    readonly handlePasswordInputSecurityTap: import("@lynx-js/types").EventHandler<import("@lynx-js/types").BaseTouchEvent<import("@lynx-js/types").Target>>;
};
export type PasswordInputRootState = NonNullable<ReturnType<typeof usePasswordInputController>>;
export type PasswordInputRootProps = PasswordInputProps & {
    render: (state: PasswordInputRootState) => ReactNode;
};
/** Headless controller. Render receives state/handlers; it supplies all structure and visuals. */
export declare function PasswordInputRoot({ render, ...props }: PasswordInputRootProps): import("@lynx-js/react").JSX.Element | null;
export declare const PasswordInputFrame: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const PasswordInputSecurity: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const PasswordInputItem: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const PasswordInputCursor: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const PasswordInputDot: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const PasswordInputValue: ((props: Omit<import("@lynx-js/types").TextProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const PasswordInputInfo: ((props: Omit<import("@lynx-js/types").TextProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export {};
