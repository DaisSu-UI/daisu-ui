import type { ReactNode, Ref } from '@lynx-js/react';
import type { DatetimePickerViewProps } from "./DatetimePickerView.jsx";
import type { DatetimePickerValue } from './datetimePickerModel.js';
import type { PickerOption } from './pickerModel.js';
export { DatetimePickerView } from "./DatetimePickerView.jsx";
export type { DatetimePickerViewProps, DatetimePickerViewRef, DatetimePickerChange, } from "./DatetimePickerView.jsx";
export type { DatetimePickerType, DatetimePickerValue, DatetimeColumn, DatetimeColumnType, DatetimeFilterParams, } from './datetimePickerModel.js';
export type DatetimePickerModelValue = DatetimePickerValue | readonly DatetimePickerValue[];
type Result<V> = V extends readonly DatetimePickerValue[] ? DatetimePickerValue[] : DatetimePickerValue;
export type DatetimePickerRef = {
    open: () => void;
    close: () => void;
};
export type DatetimePickerProps<V extends DatetimePickerModelValue = DatetimePickerValue> = Omit<DatetimePickerViewProps, 'value' | 'onChange'> & {
    value?: V;
    visible?: boolean;
    onVisibleChange?: (visible: boolean) => void;
    title?: string;
    cancelButtonText?: string;
    confirmButtonText?: string;
    beforeConfirm?: (value: Result<V>) => boolean | Promise<boolean>;
    onConfirm?: (event: {
        value: Result<V>;
    }) => void;
    onChange?: (event: {
        value: Result<V>;
    }) => void;
    onPickChange?: (event: {
        value: Result<V>;
    }) => void;
    onToggle?: (value: DatetimePickerValue) => void;
    onCancel?: () => void;
    onClose?: () => void;
    onOpen?: () => void;
    displayFormatTabLabel?: (items: PickerOption[]) => string;
    /** 弹层出入场时长，单位为毫秒。 */
    duration?: number;
    closeOnClickModal?: boolean;
    /** 蒙层后方的模糊半径（px），默认 0。 */
    backdropBlur?: number;
    rootPortal?: boolean;
    safeAreaInsetBottom?: boolean;
    safeAreaBottom?: number;
    zIndex?: number;
    viewClassName?: string;
};
export declare const DatetimePicker: <V extends DatetimePickerModelValue = DatetimePickerValue>(props: DatetimePickerProps<V> & {
    ref?: Ref<DatetimePickerRef>;
}) => ReactNode;
