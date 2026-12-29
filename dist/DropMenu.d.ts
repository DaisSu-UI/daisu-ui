import type { ReactNode } from '@lynx-js/react';
import type { CSSProperties } from '@lynx-js/types';
export type MenuId = object;
export type MenuRect = {
    top: number;
    bottom: number;
};
export type ActiveMenu = {
    id: MenuId;
    portal: boolean;
    close: () => void;
};
export type MenuContextValue = {
    active: MenuId | undefined;
    rect: MenuRect | undefined;
    direction: 'down' | 'up';
    topOffset: number;
    duration: number;
    zIndex: number;
    claim: () => number;
    isCurrent: (ticket: number) => boolean;
    measure: () => Promise<MenuRect | undefined>;
    activate: (item: ActiveMenu, rect: MenuRect) => void;
    close: (id: MenuId) => void;
};
export type DropMenuProps = {
    zIndex?: number;
    direction?: 'down' | 'up';
    topOffset?: number;
    modal?: boolean;
    closeOnClickModal?: boolean;
    duration?: number;
    className?: string;
    style?: CSSProperties;
    children?: ReactNode;
};
export type DropMenuValue = string | number;
export type DropMenuOption = Record<string, unknown>;
export type DropMenuItemRef = {
    getShowPop: () => boolean;
    open: () => void;
    close: () => void;
    toggle: () => void;
};
import type { GlassEffectProps } from './buttonEffect.js';
export type DropMenuItemProps = GlassEffectProps & {
    value?: DropMenuValue;
    defaultValue?: DropMenuValue;
    onChange?: (event: {
        value: DropMenuValue;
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
    popupStyle?: CSSProperties;
    popupHeight?: string | number;
    rootPortal?: boolean;
    className?: string;
    style?: CSSProperties;
    children?: ReactNode;
    onOpen?: () => void;
    onOpened?: () => void;
    onClose?: () => void;
    onClosed?: () => void;
};
export declare function DropMenu(props: DropMenuProps): import("@lynx-js/react").JSX.Element;
export declare const DropMenuItem: (props: GlassEffectProps & {
    value?: DropMenuValue;
    defaultValue?: DropMenuValue;
    onChange?: (event: {
        value: DropMenuValue;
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
    popupStyle?: CSSProperties;
    popupHeight?: string | number;
    rootPortal?: boolean;
    className?: string;
    style?: CSSProperties;
    children?: ReactNode;
    onOpen?: () => void;
    onOpened?: () => void;
    onClose?: () => void;
    onClosed?: () => void;
} & import("react").RefAttributes<DropMenuItemRef>) => React.ReactElement | null;
