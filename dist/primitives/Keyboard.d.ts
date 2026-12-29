import type { ReactNode } from '@lynx-js/react';
import type { KeyboardKey } from '../keyboardModel.js';
import type { KeyboardProps } from "../Keyboard.jsx";
declare function useKeyboardController({ visible, onVisibleChange, value, defaultValue, onChange, mode, title, extraKey, maxlength, precision, showDeleteKey, deleteText, closeText, closeButtonLoading, randomKeyOrder, carLang, onCarLangChange, autoSwitchLang, modal, hideOnClickOutside, lockScroll, safeAreaInsetBottom, safeAreaBottom, zIndex, rootPortal, disabled: disabledProp, enableHapticFeedback, hapticFeedbackType, onInput, onDelete, onClose, className, style, }: KeyboardProps): {
    readonly visible: boolean;
    readonly onVisibleChange: ((visible: boolean) => void) | undefined;
    readonly onClose: (() => void) | undefined;
    readonly zIndex: number;
    readonly hideOnClickOutside: boolean;
    readonly modal: boolean;
    readonly lockScroll: boolean;
    readonly rootPortal: boolean;
    readonly disabled: boolean;
    readonly className: string;
    readonly safe: number;
    readonly style: import("@lynx-js/types").CSSProperties | undefined;
    readonly header: boolean;
    readonly title: ReactNode;
    readonly headerClose: boolean;
    readonly close: () => void;
    readonly closeText: string;
    readonly mode: import("../keyboardModel.js").KeyboardMode;
    readonly keys: KeyboardKey[];
    readonly isKeyLimited: (item: KeyboardKey) => boolean;
    readonly press: (item: KeyboardKey) => void;
    readonly showDeleteKey: boolean;
    readonly deleteText: string;
    readonly closeButtonLoading: boolean;
};
export type KeyboardRootState = NonNullable<ReturnType<typeof useKeyboardController>>;
export type KeyboardRootProps = KeyboardProps & {
    render: (state: KeyboardRootState) => ReactNode;
};
/** Headless controller. Render receives state/handlers; it supplies all structure and visuals. */
export declare function KeyboardRoot({ render, ...props }: KeyboardRootProps): import("@lynx-js/react").JSX.Element | null;
export declare const KeyboardKeyWrap: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const KeyboardKeyPart: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const KeyboardFrame: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const KeyboardHeader: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const KeyboardTitle: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const KeyboardClose: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const KeyboardBody: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const KeyboardKeys: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const KeyboardSidebar: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export {};
