import type { HapticFeedbackProps } from './haptics.js';
import type { ReactNode } from '@lynx-js/react';
import type { CSSProperties } from '@lynx-js/types';
import type { BadgeProps } from "./Badge.jsx";
import type { SidebarBeforeChange, SidebarValue } from './sidebarModel.js';
export type SidebarBadgeProps = Omit<BadgeProps, 'children'>;
export type SidebarItem = {
    value: SidebarValue;
    label: string;
    disabled?: boolean;
    icon?: string;
    renderIcon?: (state: {
        active: boolean;
        disabled: boolean;
    }) => ReactNode;
    badge?: string | number;
    isDot?: boolean;
    max?: number;
    badgeProps?: SidebarBadgeProps;
    className?: string;
    style?: CSSProperties;
};
export type SidebarProps = HapticFeedbackProps & {
    items: readonly SidebarItem[];
    value?: SidebarValue;
    defaultValue?: SidebarValue;
    beforeChange?: SidebarBeforeChange;
    onChange?: (event: {
        value: SidebarValue;
        label: string;
    }) => void;
    className?: string;
    style?: CSSProperties;
};
export declare function Sidebar(props: SidebarProps): import("@lynx-js/react").JSX.Element;
