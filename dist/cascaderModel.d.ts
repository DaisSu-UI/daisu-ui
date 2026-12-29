export type CascaderScalar = string | number;
export type CascaderValue = CascaderScalar | readonly CascaderScalar[];
export type CascaderOption = {
    value: CascaderScalar;
    text: string;
    children?: readonly CascaderOption[];
    disabled?: boolean;
    tip?: string;
    isLeaf?: boolean;
    [key: string]: unknown;
};
export type CascaderFields = {
    valueKey?: string;
    textKey?: string;
    childrenKey?: string;
    tipKey?: string;
    isLeafKey?: string;
};
export type CascaderInput = CascaderOption | Readonly<Record<string, unknown>>;
export declare function normalizeCascader(options: readonly CascaderInput[], fields: CascaderFields): CascaderOption[];
export declare function cascaderPath(options: readonly CascaderOption[], value: CascaderValue | undefined): CascaderOption[];
