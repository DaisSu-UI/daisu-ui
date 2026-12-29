import type { ReactNode } from '@lynx-js/react';
import type { CSSProperties, MainThread } from '@lynx-js/types';
import type { SortButtonValue } from "../SortButton.jsx";
import type { TableProps, TableColumn } from "../Table.jsx";
declare function useTableController<T>({ data, columns, border, stripe, height, rowHeight, showHeader, ellipsis, index, fixedHeader, cellPadding, spanMethod, virtual, buffer, rowKey, onSortMethod, onRowClick, className, style, }: TableProps<T>): {
    readonly ellipsis: boolean;
    readonly border: boolean;
    readonly cols: TableColumn<T>[];
    readonly cellClass: (col: TableColumn<T>, i: number, j: number, header?: boolean) => string;
    readonly paddingStyle: {
        padding?: undefined;
    } | {
        padding: string;
    };
    readonly x: number[];
    readonly sizes: number[];
    readonly sort: {
        prop: string;
        value: SortButtonValue;
    };
    readonly setSort: import("react").Dispatch<import("react").SetStateAction<{
        prop: string;
        value: SortButtonValue;
    }>>;
    readonly onSortMethod: ((column: import("../Table.jsx").TableSortEvent<T>) => void) | undefined;
    readonly data: readonly T[];
    readonly range: {
        start: number;
        end: number;
    };
    readonly spans: import("../tableModel.js").TableSpan[][] | undefined;
    readonly virtualized: boolean;
    readonly minimum: number;
    readonly y: number[];
    readonly measureKey: (row: T, i: number, col: TableColumn<T>, j: number) => string;
    readonly fixed: boolean;
    readonly headerHeight: number;
    readonly onRowClick: ((event: {
        rowIndex: number;
    }) => void) | undefined;
    readonly setMeasurements: import("react").Dispatch<import("react").SetStateAction<Record<string, number>>>;
    readonly measureContent: (key: string, height: number) => void;
    readonly fixedStyle: CSSProperties;
    readonly fixedHead: import("@lynx-js/react").MainThreadRef<MainThread.Element | null>;
    readonly restore: (event: MainThread.LayoutChangeEvent) => void;
    readonly className: string;
    readonly style: CSSProperties | undefined;
    readonly setWidths: import("react").Dispatch<import("react").SetStateAction<Record<string, number>>>;
    readonly height: string | number | undefined;
    readonly setViewportHeight: import("react").Dispatch<import("react").SetStateAction<number>>;
    readonly onHorizontal: (event: {
        detail: {
            scrollLeft: number;
        };
    }) => void;
    readonly visibleHeight: number;
    readonly totalWidth: number;
    readonly bodyViewport: number;
    readonly setTop: import("react").Dispatch<import("react").SetStateAction<number>>;
    readonly contentHeight: number;
    readonly showHeader: boolean;
    readonly fixedBody: import("@lynx-js/react").MainThreadRef<MainThread.Element | null>;
};
export type TableRootState<T> = NonNullable<ReturnType<typeof useTableController<T>>>;
export type TableRootProps<T> = TableProps<T> & {
    render: (state: TableRootState<T>) => ReactNode;
};
/** Unstyled state/interaction root. The render callback supplies structure and visuals. */
export declare function TableRoot<T>({ render, ...props }: TableRootProps<T>): import("@lynx-js/react").JSX.Element | null;
export declare const TableValue: ((props: Omit<import("@lynx-js/types").TextProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const TableBorders: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const TableHeaderCell: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const TableLastRow: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const TableContent: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const TableHeader: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const TableFixed: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const TableFrame: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const TableMeasures: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const TableMeasure: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const TableHorizontal: ((props: Omit<import("@lynx-js/types").ScrollViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const TableVertical: ((props: Omit<import("@lynx-js/types").ScrollViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const TableBody: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export {};
