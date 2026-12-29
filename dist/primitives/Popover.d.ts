import type { ReactNode } from '@lynx-js/react';
import type { PopoverProps, PopoverMenuItem } from "../Popover.jsx";
import { useBubbleController } from "./Bubble.jsx";
export type PopoverRootState = ReturnType<typeof useBubbleController> & {
    mode: 'normal' | 'menu';
    items: readonly PopoverMenuItem[];
    content: PopoverProps['content'];
    choose: (item: PopoverMenuItem, index: number) => void;
};
export type PopoverRootProps = PopoverProps & {
    render: (state: PopoverRootState) => ReactNode;
};
export declare const PopoverRoot: (props: import("../haptics.js").HapticFeedbackProps & Omit<import("../AnchoredBubble.jsx").AnchoredBubbleProps, "kind"> & import("../buttonEffect.js").GlassEffectProps & {
    content?: string | readonly PopoverMenuItem[];
    mode?: "normal" | "menu";
    onMenuClick?: (event: {
        item: PopoverMenuItem;
        index: number;
    }) => void;
} & {
    render: (state: PopoverRootState) => ReactNode;
} & import("react").RefAttributes<import("../AnchoredBubble.jsx").BubbleRef>) => React.ReactElement | null;
export declare const PopoverMenu: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const PopoverMenuItemPart: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const PopoverMenuLine: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const PopoverMenuIcon: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const PopoverMenuText: ((props: Omit<import("@lynx-js/types").TextProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const PopoverText: ((props: Omit<import("@lynx-js/types").TextProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
