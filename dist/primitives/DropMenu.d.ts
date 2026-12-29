import type { ReactNode } from '@lynx-js/react';
import type { Ref } from '@lynx-js/react';
export declare const MenuContext: import("react").Context<MenuContextValue | undefined>;
import type { DropMenuItemProps, MenuContextValue, DropMenuOption, DropMenuItemRef } from "../DropMenu.jsx";
declare function useDropMenuItemController({ value, defaultValue, onChange, options, disabled, title, icon, iconSize, iconName, activeColor, beforeToggle, valueKey, labelKey, tipKey, popupClassName, popupStyle, popupHeight, rootPortal, className, style, children, onOpen, onOpened, onClose, onClosed, }: DropMenuItemProps, ref: Ref<DropMenuItemRef>): {
    readonly present: boolean;
    readonly menu: MenuContextValue;
    readonly hidden: boolean;
    readonly show: boolean;
    readonly popupClassName: string;
    readonly popupStyle: import("@lynx-js/types").CSSProperties | undefined;
    readonly onOpen: (() => void) | undefined;
    readonly onOpened: (() => void) | undefined;
    readonly onClose: (() => void) | undefined;
    readonly setHidden: import("react").Dispatch<import("react").SetStateAction<boolean>>;
    readonly onClosed: (() => void) | undefined;
    readonly popupHeight: string | number | undefined;
    readonly height: number;
    readonly setHeight: import("react").Dispatch<import("react").SetStateAction<number>>;
    readonly children: ReactNode;
    readonly options: readonly DropMenuOption[];
    readonly valueKey: string;
    readonly current: import("../DropMenu.jsx").DropMenuValue | undefined;
    readonly select: (option: DropMenuOption) => void;
    readonly labelKey: string;
    readonly localeText: import("../locale.js").UiTranslate;
    readonly activeColor: string | undefined;
    readonly tipKey: string;
    readonly iconName: string;
    readonly disabled: boolean;
    readonly className: string;
    readonly style: import("@lynx-js/types").CSSProperties | undefined;
    readonly request: (status: boolean) => void;
    readonly pending: import("react").MutableRefObject<boolean | undefined>;
    readonly label: string;
    readonly icon: string;
    readonly iconSize: number;
    readonly rootPortal: boolean;
};
export type DropMenuItemRootState = NonNullable<ReturnType<typeof useDropMenuItemController>>;
export type DropMenuItemRootProps = DropMenuItemProps & {
    render: (state: DropMenuItemRootState) => ReactNode;
};
/** Unstyled state/interaction root. The render callback supplies structure and visuals. */
export declare const DropMenuItemRoot: (props: import("../buttonEffect.js").GlassEffectProps & {
    value?: import("../DropMenu.jsx").DropMenuValue;
    defaultValue?: import("../DropMenu.jsx").DropMenuValue;
    onChange?: (event: {
        value: import("../DropMenu.jsx").DropMenuValue;
        selectedItem: DropMenuOption;
    }) => void;
    options?: readonly DropMenuOption[];
    disabled?: boolean;
    title?: string;
    icon?: string;
    iconSize?: number;
    iconName?: string;
    activeColor?: string;
    beforeToggle?: (event: {
        status: boolean;
    }) => boolean | Promise<boolean>;
    valueKey?: string;
    labelKey?: string;
    tipKey?: string;
    popupClassName?: string;
    popupStyle?: import("@lynx-js/types").CSSProperties;
    popupHeight?: string | number;
    rootPortal?: boolean;
    className?: string;
    style?: import("@lynx-js/types").CSSProperties;
    children?: ReactNode;
    onOpen?: () => void;
    onOpened?: () => void;
    onClose?: () => void;
    onClosed?: () => void;
} & {
    render: (state: DropMenuItemRootState) => ReactNode;
} & import("react").RefAttributes<DropMenuItemRef>) => React.ReactElement | null;
import type { NodesRef } from '@lynx-js/types';
import type { DropMenuProps, MenuRect, ActiveMenu } from "../DropMenu.jsx";
declare function useDropMenuController({ zIndex, direction, topOffset, modal, closeOnClickModal, duration, className, style, children, }: DropMenuProps): {
    readonly context: MenuContextValue;
    readonly node: import("react").MutableRefObject<NodesRef | null>;
    readonly className: string;
    readonly style: import("@lynx-js/types").CSSProperties | undefined;
    readonly activeRef: import("react").MutableRefObject<ActiveMenu | undefined>;
    readonly measure: () => Promise<MenuRect | undefined>;
    readonly setRect: import("react").Dispatch<import("react").SetStateAction<MenuRect | undefined>>;
    readonly children: ReactNode;
    readonly modal: boolean;
    readonly active: ActiveMenu | undefined;
    readonly lastPortal: import("react").MutableRefObject<boolean>;
    readonly zIndex: number;
    readonly duration: number;
    readonly rect: MenuRect | undefined;
    readonly direction: "down" | "up";
    readonly topOffset: number;
    readonly closeOnClickModal: boolean;
};
export type DropMenuRootState = NonNullable<ReturnType<typeof useDropMenuController>>;
export type DropMenuRootProps = DropMenuProps & {
    render: (state: DropMenuRootState) => ReactNode;
};
/** Unstyled state/interaction root. The render callback supplies structure and visuals. */
export declare function DropMenuRoot({ render, ...props }: DropMenuRootProps): import("@lynx-js/react").JSX.Element | null;
export declare const DropMenuFrame: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const DropMenuLayer: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const DropMenuScroll: ((props: Omit<import("@lynx-js/types").ScrollViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const DropMenuContent: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const DropMenuOptions: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const DropMenuOptionPart: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const DropMenuOptionCopy: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const DropMenuOptionLabel: ((props: Omit<import("@lynx-js/types").TextProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const DropMenuOptionTip: ((props: Omit<import("@lynx-js/types").TextProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const DropMenuItemFrame: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const DropMenuTitle: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const DropMenuTitleText: ((props: Omit<import("@lynx-js/types").TextProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const DropMenuArrow: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export {};
