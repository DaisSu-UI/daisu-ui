import type { HapticFeedbackProps } from './haptics.js';
import type { AnchoredBubbleProps, BubbleRef } from "./AnchoredBubble.jsx";
import type { GlassEffectProps } from './buttonEffect.js';
export type PopoverRef = BubbleRef;
export type PopoverMenuItem = {
    content: string;
    iconClass?: string;
    /** 禁用当前菜单项；点击不关闭菜单，也不触发 onMenuClick。默认 false。 */
    disabled?: boolean;
    /** 显示加载图标并保留文案；加载期间不可选择。默认 false。 */
    loading?: boolean;
    [key: string]: unknown;
};
export type PopoverProps = HapticFeedbackProps & Omit<AnchoredBubbleProps, 'kind'> & GlassEffectProps & {
    content?: string | readonly PopoverMenuItem[];
    mode?: 'normal' | 'menu';
    onMenuClick?: (event: {
        item: PopoverMenuItem;
        index: number;
    }) => void;
};
export declare const Popover: (props: HapticFeedbackProps & Omit<AnchoredBubbleProps, "kind"> & GlassEffectProps & {
    content?: string | readonly PopoverMenuItem[];
    mode?: "normal" | "menu";
    onMenuClick?: (event: {
        item: PopoverMenuItem;
        index: number;
    }) => void;
} & import("react").RefAttributes<BubbleRef>) => React.ReactElement | null;
