import type { AnchoredBubbleProps, BubbleRef } from "./AnchoredBubble.jsx";
export type TooltipRef = BubbleRef;
export type TooltipProps = Omit<AnchoredBubbleProps, 'kind'> & {
    content?: string;
};
export declare const Tooltip: (props: Omit<AnchoredBubbleProps, "kind"> & {
    content?: string;
} & import("react").RefAttributes<BubbleRef>) => React.ReactElement | null;
