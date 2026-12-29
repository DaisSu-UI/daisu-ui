import type { ReactNode } from '@lynx-js/react';
import type { CSSProperties } from '@lynx-js/types';
import type { PopupProps } from "./Popup.jsx";
import type { ButtonProps } from "./Button.jsx";
import type { DialogResult, DialogInputProps } from './dialogTypes.js';
export type { DialogResult, DialogInputProps } from './dialogTypes.js';
export type DialogAction = Omit<ButtonProps, 'onTap' | 'label'> & {
    text: string;
    action?: 'confirm' | 'cancel' | 'action';
};
export type DialogOptions = Pick<PopupProps, 'closeButtonEffect' | 'closeButtonGlass' | 'closeIconColor' | 'effect' | 'glass' | 'backdropBlur'> & {
    title?: ReactNode;
    msg?: string;
    type?: 'alert' | 'confirm' | 'prompt';
    theme?: 'button' | 'text';
    actionLayout?: 'horizontal' | 'vertical';
    actions?: readonly DialogAction[];
    showCancelButton?: boolean;
    confirmButtonText?: string;
    cancelButtonText?: string;
    confirmButtonProps?: Partial<DialogAction> | string | null;
    cancelButtonProps?: Partial<DialogAction> | string | null;
    inputValue?: string | number;
    inputProps?: DialogInputProps;
    inputPattern?: RegExp;
    inputValidate?: (value: string) => boolean | string;
    inputError?: string;
    showErr?: boolean;
    beforeConfirm?: (value: string) => boolean | Promise<boolean>;
    icon?: string;
    iconColor?: string;
    headerImage?: string;
    closeOnClickModal?: boolean;
    showClose?: boolean;
    zIndex?: number;
    lazyRender?: boolean;
};
export type DialogProps = DialogOptions & {
    /** 确认框出入场时长，单位为毫秒。 */
    duration?: number;
    requestKey?: number;
    show?: boolean;
    onChange?: (show: boolean) => void;
    onResult?: (result: DialogResult) => void;
    rootPortal?: boolean;
    className?: string;
    style?: CSSProperties;
    children?: ReactNode;
    header?: ReactNode;
    renderActions?: (controls: {
        confirm: () => void;
        cancel: () => void;
        close: () => void;
        pending: boolean;
    }) => ReactNode;
};
/** Daisu visual composition over the shared dialog controller. */
export declare function Dialog(props: DialogProps): import("@lynx-js/react").JSX.Element;
