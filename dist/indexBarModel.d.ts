export type AnchorIndex = string | number;
export type IndexBarSection<T> = {
    index: AnchorIndex;
    data: readonly T[];
};
export declare function indexBarSize(value: number, fallback: number): number;
export declare function indexBarLayout<T>(sections: readonly IndexBarSection<T>[], itemHeight?: number, anchorHeight?: number): {
    position: number;
    offset: number;
    height: number;
}[];
export declare function indexBarSectionAtOffset(layout: readonly {
    offset: number;
}[], offset: number): number;
export declare function indexBarIndexAtPoint(point: number, top: number, height: number, count: number): number;
export declare function indexBarStickyOffset(layout: readonly {
    offset: number;
}[], section: number, scrollTop: number, height: number): number;
export declare function anchorKey(index: AnchorIndex): string;
