import type { ReactNode } from '@lynx-js/react';
import type { CSSProperties } from '@lynx-js/types';
import type { LayerLifecycle } from "./Overlay.jsx";
import type { TransitionName } from "./Transition.jsx";
import type { ButtonEffect, ButtonGlassOptions, GlassEffectProps } from './buttonEffect.js';
export type PopupPosition = 'center' | 'top' | 'right' | 'bottom' | 'left';
export type PopupCloseReason = 'modal' | 'close';
export type PopupProps = LayerLifecycle & GlassEffectProps & {
    show?: boolean;
    onChange?: (show: boolean) => void;
    onClose?: (reason: PopupCloseReason) => void;
    onClickModal?: () => void;
    position?: PopupPosition;
    transition?: TransitionName | readonly TransitionName[];
    duration?: number;
    closable?: boolean;
    /** Close control material; defaults to native Liquid Glass where supported. */
    closeButtonEffect?: ButtonEffect;
    closeButtonGlass?: ButtonGlassOptions;
    closeIconColor?: string;
    /** Optional heading, aligned left with space reserved for the close control. */
    title?: ReactNode;
    closeOnClickModal?: boolean;
    modal?: boolean;
    modalStyle?: CSSProperties;
    /** 蒙层后方的模糊半径（px），默认 0。 */
    backdropBlur?: number;
    /** Minimum overlay level; later open popups in the same host are raised above it. */
    zIndex?: number;
    lazyRender?: boolean;
    lockScroll?: boolean;
    rootPortal?: boolean;
    round?: boolean;
    safeAreaInsetBottom?: boolean;
    safeAreaBottom?: number;
    className?: string;
    style?: CSSProperties;
    children?: ReactNode;
};
export declare function Popup({ show, onChange, onClose, onClickModal, closeOnClickModal, zIndex, rootPortal, closeButtonEffect: effect, ...props }: PopupProps): import("@lynx-js/react").JSX.Element;
