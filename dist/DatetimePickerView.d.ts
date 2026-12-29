import type { CSSProperties } from '@lynx-js/types';
import type { HapticFeedbackProps } from './haptics.js';
import type { PickerOption } from './pickerModel.js';
import type { DatetimeColumn, DatetimeModelProps, DatetimePickerValue } from './datetimePickerModel.js';
export type DatetimePickerChange = {
    value: DatetimePickerValue;
    columns: DatetimeColumn[];
    selectedOptions: PickerOption[];
};
export type DatetimePickerViewProps = DatetimeModelProps & HapticFeedbackProps & {
    disabled?: boolean;
    loading?: boolean;
    itemHeight?: number;
    visibleItemCount?: number;
    immediateChange?: boolean;
    onChange?: (event: DatetimePickerChange) => void;
    onPickStart?: () => void;
    onPickEnd?: () => void;
    className?: string;
    style?: CSSProperties;
};
export type DatetimePickerViewRef = {
    getSelected: () => DatetimePickerChange;
    getSelectedOptions: () => PickerOption[];
    correctValue: (value: DatetimePickerValue) => DatetimePickerValue;
    getOriginColumns: () => DatetimeColumn[];
};
export declare const DatetimePickerView: (props: DatetimeModelProps & HapticFeedbackProps & {
    disabled?: boolean;
    loading?: boolean;
    itemHeight?: number;
    visibleItemCount?: number;
    immediateChange?: boolean;
    onChange?: (event: DatetimePickerChange) => void;
    onPickStart?: () => void;
    onPickEnd?: () => void;
    className?: string;
    style?: CSSProperties;
} & import("react").RefAttributes<DatetimePickerViewRef>) => React.ReactElement | null;
