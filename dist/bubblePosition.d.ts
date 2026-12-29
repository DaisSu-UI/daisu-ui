export type BubblePlacement = 'top' | 'top-start' | 'top-end' | 'bottom' | 'bottom-start' | 'bottom-end' | 'left' | 'left-start' | 'left-end' | 'right' | 'right-start' | 'right-end';
export type BubbleOffset = number | readonly number[] | {
    x: number;
    y: number;
};
export type BubbleRect = {
    left: number;
    top: number;
    width: number;
    height: number;
};
export type BubblePosition = {
    x: number;
    y: number;
    arrow: number;
    side: 'top' | 'bottom' | 'left' | 'right';
};
/** Viewport geometry comes from native NodesRef measurements, never the DOM. */
export declare function bubblePosition(target: BubbleRect, content: BubbleRect, viewport: BubbleRect, placement: BubblePlacement, offset?: BubbleOffset, arrow?: boolean): BubblePosition;
