import type { ReactNode } from '@lynx-js/react';
import type { CSSProperties } from '@lynx-js/types';
export type ToastIconType = 'success' | 'error' | 'warning' | 'alert' | 'loading' | 'info';
export type ToastDirection = 'horizontal' | 'vertical';
export type ToastPosition = 'top' | 'middle-top' | 'middle' | 'bottom';
export type ToastLoadingType = 'circular' | 'spinner' | 'dots';
import type { GlassEffectProps } from './buttonEffect.js';
export type ToastOptions = GlassEffectProps & {
    msg?: string;
    duration?: number;
    direction?: ToastDirection;
    iconName?: ToastIconType;
    iconSize?: number;
    loadingType?: ToastLoadingType;
    loadingColor?: string;
    loadingSize?: number;
    iconColor?: string;
    position?: ToastPosition;
    zIndex?: number;
    cover?: boolean;
    /** A public Icon name or image URL, rather than an iconfont class. */
    iconClass?: string;
    iconNode?: ReactNode;
    opened?: () => void;
    closed?: () => void;
};
export type ToastProps = ToastOptions & {
    /** 出入场动画时长，单位为毫秒。 */
    animationDuration?: number;
    show?: boolean;
    onChange?: (show: boolean) => void;
    /** Call options override the defaults provided directly as component props. */
    options?: ToastOptions;
    requestKey?: number;
    rootPortal?: boolean;
    className?: string;
    style?: CSSProperties;
};
export declare function Toast(props: ToastProps): import("@lynx-js/react").JSX.Element;
