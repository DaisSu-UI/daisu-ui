export type TableSpan = {
    rowspan: number;
    colspan: number;
};
export declare function tableSpan(value: TableSpan | readonly number[] | void, row: number, col: number, rows: number, cols: number): TableSpan;
export declare function tableRange(count: number, top: number, height: number, rowHeight: number, buffer: number): {
    start: number;
    end: number;
};
export declare function tableOffsets(sizes: readonly number[]): number[];
