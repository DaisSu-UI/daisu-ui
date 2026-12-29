import type { ReactNode } from '@lynx-js/react';
import type { CSSProperties } from '@lynx-js/types';
import type { SortButtonValue } from "./SortButton.jsx";
import type { TableSpan } from './tableModel.js';
export type TableColumn<T> = {
    prop: keyof T & string;
    label?: string;
    width?: number | string;
    sortable?: boolean;
    fixed?: boolean;
    align?: 'left' | 'center' | 'right';
    render?: (scope: {
        row: T;
        index: number;
    }) => ReactNode;
};
export type TableSortEvent<T> = Omit<TableColumn<T>, 'render'> & {
    sortDirection: SortButtonValue;
};
export type TableSpanScope<T> = {
    row: T;
    column: TableColumn<T>;
    rowIndex: number;
    columnIndex: number;
};
export type TableProps<T> = {
    data: readonly T[];
    columns: readonly TableColumn<T>[];
    border?: boolean;
    stripe?: boolean;
    height?: number | string;
    rowHeight?: number;
    showHeader?: boolean;
    ellipsis?: boolean;
    index?: boolean | Partial<TableColumn<T>>;
    fixedHeader?: boolean;
    /** Cell padding in px: one value or [vertical, horizontal]. */
    cellPadding?: number | readonly [number, number];
    spanMethod?: (scope: TableSpanScope<T>) => TableSpan | readonly number[] | void;
    virtual?: boolean;
    buffer?: number;
    rowKey?: keyof T | ((row: T, index: number) => string | number);
    onSortMethod?: (column: TableSortEvent<T>) => void;
    onRowClick?: (event: {
        rowIndex: number;
    }) => void;
    className?: string;
    style?: CSSProperties;
};
/** Bounded tables use native scroll-views; virtual mode mounts only a buffered row window. */
export declare function Table<T>(props: TableProps<T>): import("@lynx-js/react").JSX.Element;
