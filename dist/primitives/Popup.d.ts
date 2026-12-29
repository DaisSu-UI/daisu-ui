import type { ReactNode } from '@lynx-js/react';
import type { PresenceProps } from "./Presence.jsx";
import type { ButtonRootProps } from "./Button.jsx";
import type { ViewPartProps } from "./parts.jsx";
export type PopupCloseReason = 'modal' | 'close';
export type PopupRootProps = {
    show?: boolean;
    onChange?: (show: boolean) => void;
    onClose?: (reason: PopupCloseReason) => void;
    onClickModal?: () => void;
    closeOnClickModal?: boolean;
    zIndex?: number;
    rootPortal?: boolean;
    children?: ReactNode;
};
export type PopupState = {
    show: boolean;
    layer: number;
    close: (reason: PopupCloseReason) => void;
    clickModal: () => void;
    release: () => void;
};
export declare function usePopupState(): Readonly<PopupState>;
/** Owns controlled closing, stacking and portal context. Geometry and appearance belong to parts. */
export declare function PopupRoot(props: PopupRootProps): import("@lynx-js/react").JSX.Element;
export type PopupBackdropProps = Omit<PresenceProps, 'show' | 'onTap'> & {
    lockScroll?: boolean;
};
/** Consumes background gestures when requested; the caller supplies the backdrop's coverage and color. */
export declare function PopupBackdrop({ lockScroll, children, style, ...props }: PopupBackdropProps): import("@lynx-js/react").JSX.Element;
export type PopupContentProps = Omit<PresenceProps, 'show'>;
/** Releases stacking only after content leaves. Keep exactly one content part per root. */
export declare function PopupContent({ onAfterLeave, children, ...props }: PopupContentProps): import("@lynx-js/react").JSX.Element;
export type PopupCloseProps = Omit<ButtonRootProps, 'onTap'>;
export declare function PopupClose(props: PopupCloseProps): import("@lynx-js/react").JSX.Element;
/** Owns stacking order only; caller supplies position and dimensions. */
export declare function PopupAnchor({ style, children, className, state, ...props }: ViewPartProps): import("@lynx-js/react").JSX.Element;
export declare const PopupHeader: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const PopupTitle: ((props: Omit<import("@lynx-js/types").TextProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const PopupBody: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
