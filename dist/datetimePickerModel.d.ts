import type { PickerOption, PickerValue } from './pickerModel.js';
export type DatetimePickerType = 'datetime' | 'date' | 'year-month' | 'time' | 'year';
export type DatetimePickerValue = number | string;
export type DatetimeColumnType = 'year' | 'month' | 'date' | 'hour' | 'minute' | 'second';
export type DatetimeColumn = {
    type: DatetimeColumnType;
    values: number[];
};
export type DatetimeFilterParams = {
    type: DatetimeColumnType;
    values: number[];
};
export type DatetimeFilter = ((params: DatetimeFilterParams) => number[]) | ((type: string, values: number[]) => number[]);
export type DatetimeModelProps = {
    value?: DatetimePickerValue;
    type?: DatetimePickerType;
    minDate?: number;
    maxDate?: number;
    minHour?: number;
    maxHour?: number;
    minMinute?: number;
    maxMinute?: number;
    useSecond?: boolean;
    minSecond?: number;
    maxSecond?: number;
    boundaryMinDate?: number;
    boundaryMaxDate?: number;
    formatter?: (type: DatetimeColumnType, value: number) => string;
    filter?: DatetimeFilter;
    columnFormatter?: (columns: PickerOption[][]) => PickerOption[][];
};
export declare const datetimeDefaults: {
    minDate: number;
    maxDate: number;
};
export declare const datetimePad: (value: number, width?: number) => string;
export declare function datetimeParts(type?: DatetimePickerType, useSecond?: boolean): DatetimeColumnType[];
export declare function datetimeModel(props: DatetimeModelProps, selection?: readonly PickerValue[]): {
    value: DatetimePickerValue;
    columns: PickerOption[][];
    origin: DatetimeColumn[];
    parts: DatetimeColumnType[];
    values: number[];
    selectedOptions: PickerOption[];
    valid: boolean;
};
export declare function datetimeLabel(value: DatetimePickerValue, type?: DatetimePickerType, useSecond?: boolean): string;
