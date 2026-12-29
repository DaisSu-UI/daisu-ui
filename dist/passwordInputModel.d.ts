export declare function passwordLength(length: number): number;
/** Numeric strings use px; convert rpx to viewport units for native/H5 parity. */
export declare function passwordGutter(gutter: number | string): {
    value: string;
    spaced: boolean;
};
