/** Normalized curves keep progress inside the card bounds, without overshoot. */
export type SharedTransitionEasing = 'linear' | 'easeIn' | 'easeOut' | 'easeInOut' | readonly [number, number, number, number];
export type SharedTransitionEasingConfig = SharedTransitionEasing | {
    enter?: SharedTransitionEasing;
    leave?: SharedTransitionEasing;
};
/** Runtime callers may supply JSON; reject malformed curves before passing them to Motion. */
export declare function resolveSharedEasing(input: unknown, phase: 'enter' | 'leave'): SharedTransitionEasing;
