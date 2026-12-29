import type { ReactNode } from '@lynx-js/react';
import type { TooltipProps } from "../Tooltip.jsx";
import { useBubbleController } from "./Bubble.jsx";
export type TooltipRootState = ReturnType<typeof useBubbleController> & {
    content: string;
};
export type TooltipRootProps = TooltipProps & {
    render: (state: TooltipRootState) => ReactNode;
};
export declare const TooltipRoot: (props: Omit<import("../AnchoredBubble.jsx").AnchoredBubbleProps, "kind"> & {
    content?: string;
} & {
    render: (state: TooltipRootState) => ReactNode;
} & import("react").RefAttributes<import("../AnchoredBubble.jsx").BubbleRef>) => React.ReactElement | null;
export declare const TooltipText: ((props: Omit<import("@lynx-js/types").TextProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
