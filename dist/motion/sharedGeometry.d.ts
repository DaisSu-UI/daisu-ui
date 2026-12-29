export type SharedRect = {
    left: number;
    top: number;
    width: number;
    height: number;
};
export declare function validSharedRect(value: unknown): value is SharedRect;
/** Both measurements must use the same viewport coordinate system. */
export declare function sharedFrame(source: SharedRect | undefined, viewport: SharedRect, radius: number): {
    transform: string;
    width: string;
    height: string;
    borderRadius: string;
    opacity: number;
};
