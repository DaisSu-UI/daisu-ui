import type { CSSProperties } from '@lynx-js/types';
import type { HapticFeedbackProps } from './haptics.js';
import type { PickerChange, PickerColumns, PickerFieldNames, PickerOption, PickerValue } from './pickerModel.js';
export type PickerViewProps = PickerFieldNames & HapticFeedbackProps & {
    value?: readonly PickerValue[];
    columns: PickerColumns;
    cascade?: boolean;
    itemHeight?: number;
    visibleItemCount?: number;
    immediateChange?: boolean;
    disabled?: boolean;
    loading?: boolean;
    onChange?: (event: PickerChange) => void;
    onPickStart?: () => void;
    onPickEnd?: () => void;
    className?: string;
    style?: CSSProperties;
};
export type ColumnRef = {
    getIndex: () => number;
};
export type PickerViewRef = {
    getSelected: () => PickerChange;
    getSelectedOptions: () => PickerOption[];
    getSelectedValues: () => PickerValue[];
    getSelectedLabels: () => string[];
    getSelectedIndex: () => number[];
    getColumnsData: () => readonly (readonly PickerOption[])[];
    getColumnData: (index: number) => readonly PickerOption[];
    getColumnIndex: (index: number) => number;
    resetColumns: (columns: PickerColumns) => void;
};
export declare const PickerView: (props: PickerFieldNames & HapticFeedbackProps & {
    value?: readonly PickerValue[];
    columns: PickerColumns;
    cascade?: boolean;
    itemHeight?: number;
    visibleItemCount?: number;
    immediateChange?: boolean;
    disabled?: boolean;
    loading?: boolean;
    onChange?: (event: PickerChange) => void;
    onPickStart?: () => void;
    onPickEnd?: () => void;
    className?: string;
    style?: CSSProperties;
} & import("react").RefAttributes<PickerViewRef>) => React.ReactElement | null;
