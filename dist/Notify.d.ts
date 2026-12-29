import type { ReactNode } from '@lynx-js/react';
import type { CSSProperties, TouchEvent } from '@lynx-js/types';
export type NotifyType = 'primary' | 'success' | 'warning' | 'alert' | 'danger';
export type NotifyPosition = 'top' | 'bottom';
export type NotifyVariant = 'filled' | 'floating';
export type NotifyOptions = {
    type?: NotifyType;
    message?: string | number;
    duration?: number;
    position?: NotifyPosition;
    color?: string;
    background?: string;
    zIndex?: number;
    safeHeight?: number | string;
    safeAreaBottom?: number;
    rootPortal?: boolean;
    closable?: boolean;
    variant?: NotifyVariant;
    className?: string;
    style?: CSSProperties;
    onClick?: (event: TouchEvent) => void;
    onOpened?: () => void;
    onClosed?: () => void;
};
export type NotifyProps = NotifyOptions & {
    /** 出入场动画时长，单位为毫秒。 */
    animationDuration?: number;
    visible?: boolean;
    onChange?: (visible: boolean) => void;
    requestKey?: number;
    options?: NotifyOptions;
    children?: ReactNode;
    prefix?: ReactNode;
    renderClose?: (close: () => void) => ReactNode;
};
export declare function Notify(props: NotifyProps): import("@lynx-js/react").JSX.Element;
