export type CollapseItemProps = CollapseItemData & {
    expanded: boolean;
    last?: boolean;
    onToggle: () => void;
};
export type CollapseViewMoreProps = {
    text: string;
    value?: boolean;
    defaultValue?: boolean;
    lineCount?: number;
    onChange?: (value: boolean) => void;
};
import type { ReactNode } from '@lynx-js/react';
export type CollapseItemData = {
    /** 展开与收起动画时长，单位为毫秒。 */
    duration?: number;
    name: string;
    title: string;
    content: ReactNode;
    icon?: ReactNode;
    disabled?: boolean;
    beforeExpand?: (name: string) => boolean | Promise<boolean>;
};
export type CollapseProps = {
    /** 展开与收起动画时长，单位为毫秒。 */
    duration?: number;
    items: CollapseItemData[];
    value?: string[];
    defaultValue?: string[];
    accordion?: boolean;
    className?: string;
    onChange?: (value: string[]) => void;
};
export declare function CollapseItem(props: CollapseItemProps): import("@lynx-js/react").JSX.Element;
/** Controlled or uncontrolled multi-panel collapse with optional accordion mode. */
export declare function Collapse(props: CollapseProps): import("@lynx-js/react").JSX.Element;
export declare function CollapseViewMore(props: CollapseViewMoreProps): import("@lynx-js/react").JSX.Element;
