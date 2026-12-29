export type PickerValue = string | number;
export type PickerOption = {
    value: PickerValue;
    label: string;
    disabled?: boolean;
    children?: readonly PickerOption[];
};
export type PickerColumnItem = PickerValue | PickerOption | Readonly<Record<string, unknown>>;
export type PickerColumns = readonly PickerColumnItem[] | readonly (readonly PickerColumnItem[])[];
export type PickerFieldNames = {
    valueKey?: string;
    labelKey?: string;
    childrenKey?: string;
};
export type PickerChange = {
    value: PickerValue[];
    selectedItems: PickerOption[];
    selectedValues: PickerValue[];
    selectedOptions: PickerOption[];
    selectedLabels: string[];
    selectedIndexes: number[];
    columnIndex: number;
};
export declare function normalizePickerColumns(columns: PickerColumns, fields?: PickerFieldNames): readonly (readonly PickerOption[])[];
export declare function nearestPickerIndex(items: readonly PickerOption[], position: number): number;
export declare function pickerColumns(columns: PickerColumns, value: readonly PickerValue[], cascade?: boolean, fields?: PickerFieldNames): readonly (readonly PickerOption[])[];
export declare function resolvePickerColumns(normalized: readonly (readonly PickerOption[])[], value: readonly PickerValue[], cascade: boolean): readonly (readonly PickerOption[])[];
export declare function pickerSelection(props: PickerFieldNames & {
    columns: PickerColumns;
    value?: readonly PickerValue[];
    cascade?: boolean;
}, columnIndex?: number): PickerChange;
