export type SegmentedValue = string | number;
export type SegmentedOption<T = unknown> = {
    value: SegmentedValue;
    disabled?: boolean;
    payload?: T;
};
export type SegmentedInput<T = unknown> = SegmentedValue | SegmentedOption<T>;
export declare function segmentedOptions<T>(options: readonly SegmentedInput<T>[]): SegmentedOption<T>[];
/** Invalid or absent values display the first option, without emitting a change. */
export declare function segmentedIndex(options: readonly SegmentedOption[], value: SegmentedValue | undefined): number;
