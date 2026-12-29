export type SwipeDrag = {
    x: number;
    y: number;
    lastX: number;
    lastTime: number;
    velocity: number;
    locked: boolean;
};
export declare function shouldFinishBack(distance: number, width: number, velocity: number): boolean;
export declare function sampleSwipe(state: SwipeDrag, x: number, y: number, now: number): number | "cancel" | undefined;
export declare function swipeVelocity(state: SwipeDrag, now: number): number;
