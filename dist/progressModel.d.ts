export type ProgressColorStop = {
    color: string;
    percentage: number;
};
export type ProgressColor = string | readonly string[] | readonly ProgressColorStop[];
export declare function progressPercentage(value: number): number;
export declare function progressStops(color?: ProgressColor): ProgressColorStop[];
/** Increasing values animate through crossed thresholds, then use the last color. */
export declare function progressSegments(from: number, to: number, stops: readonly ProgressColorStop[]): {
    value: number;
    color?: string;
}[];
