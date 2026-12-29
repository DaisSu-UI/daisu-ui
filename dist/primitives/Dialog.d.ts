import type { ReactNode } from '@lynx-js/react';
import type { NodesRef } from '@lynx-js/types';
import type { DialogResult, DialogInputProps } from '../dialogTypes.js';
import type { ButtonRootProps } from "./Button.jsx";
export type { DialogResult, DialogInputProps } from '../dialogTypes.js';
export type DialogState = {
    show: boolean;
    value: string;
    error: string;
    pending: boolean;
    generation: number;
    edit: (value: string) => void;
    finish: (action: DialogResult['action'], index?: number) => void;
    confirm: (action?: 'confirm' | 'action', index?: number) => Promise<void>;
};
export type DialogRootProps = {
    show?: boolean;
    requestKey?: number;
    inputValue?: string | number;
    type?: 'alert' | 'confirm' | 'prompt';
    inputPattern?: RegExp;
    inputValidate?: (value: string) => boolean | string;
    inputError?: string;
    failedMessage?: string;
    showErr?: boolean;
    beforeConfirm?: (value: string) => boolean | Promise<boolean>;
    onChange?: (show: boolean) => void;
    onResult?: (result: DialogResult) => void;
    children?: ReactNode;
};
export declare function useDialogState(): Readonly<DialogState>;
/** Owns drafts, validation and stale async cancellation, without prescribing a surface. */
export declare function DialogRoot({ requestKey, show, onChange, onResult, type, inputValue, inputPattern, inputValidate, inputError, failedMessage, showErr, beforeConfirm, children, }: DialogRootProps): import("@lynx-js/react").JSX.Element;
export type DialogInputPartProps = DialogInputProps & {
    className?: string;
};
export declare function DialogInput(props: DialogInputPartProps): import("@lynx-js/react").JSX.Element;
export type DialogActionPartProps = Omit<ButtonRootProps, 'onTap'>;
export declare function DialogConfirm(props: DialogActionPartProps): import("@lynx-js/react").JSX.Element;
export declare function DialogCancel(props: DialogActionPartProps): import("@lynx-js/react").JSX.Element;
export declare function DialogClose(props: DialogActionPartProps): import("@lynx-js/react").JSX.Element;
export declare const DialogContainer: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const DialogBody: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const DialogHeading: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const DialogTitle: ((props: Omit<import("@lynx-js/types").TextProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const DialogMessage: ((props: Omit<import("@lynx-js/types").TextProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const DialogActions: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const DialogAction: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const DialogInputFrame: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const DialogError: ((props: Omit<import("@lynx-js/types").TextProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
