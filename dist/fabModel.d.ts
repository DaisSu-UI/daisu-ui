export type FabPosition = 'left-top' | 'right-top' | 'left-bottom' | 'right-bottom' | 'left-center' | 'right-center' | 'top-center' | 'bottom-center';
export type FabDirection = 'top' | 'bottom' | 'left' | 'right';
export type FabGap = {
    top?: number;
    left?: number;
    right?: number;
    bottom?: number;
};
export type FabPoint = {
    x: number;
    y: number;
};
export type FabBounds = {
    minX: number;
    minY: number;
    maxX: number;
    maxY: number;
};
export declare function fabBounds(width: number, height: number, triggerWidth: number, triggerHeight: number, gap: FabGap): FabBounds;
export declare function fabPosition(position: FabPosition, bounds: FabBounds): FabPoint;
export declare function clampFab(point: FabPoint, bounds: FabBounds): FabPoint;
export declare function snapFab(point: FabPoint, bounds: FabBounds): {
    x: number;
    direction: FabDirection;
    y: number;
};
