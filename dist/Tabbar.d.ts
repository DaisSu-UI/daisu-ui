import type { HapticFeedbackProps } from './haptics.js';
import type { ReactNode } from '@lynx-js/react';
import type { BadgeProps } from "./Badge.jsx";
import type { TabbarBeforeChange, TabbarValue } from './tabbarModel.js';
export type TabbarItem = {
    name?: TabbarValue;
    title?: string;
    icon?: string;
    value?: string | number;
    isDot?: boolean;
    max?: number;
    badgeProps?: Omit<BadgeProps, 'children'>;
    renderIcon?: (state: {
        active: boolean;
    }) => ReactNode;
    children?: ReactNode;
    className?: string;
};
import type { GlassEffectProps } from './buttonEffect.js';
export type TabbarProps = HapticFeedbackProps & GlassEffectProps & {
    items: readonly TabbarItem[];
    value?: TabbarValue;
    defaultValue?: TabbarValue;
    onChange?: (event: {
        value: TabbarValue;
    }) => void;
    beforeChange?: TabbarBeforeChange;
    fixed?: boolean;
    placeholder?: boolean;
    bordered?: boolean;
    safeAreaInsetBottom?: boolean;
    bottomSafeAreaHeight?: number;
    shape?: 'default' | 'round';
    activeColor?: string;
    inactiveColor?: string;
    zIndex?: number;
    className?: string;
};
export declare function Tabbar(props: TabbarProps): import("@lynx-js/react").JSX.Element;
