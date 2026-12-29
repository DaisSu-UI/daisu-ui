import type { ReactNode } from '@lynx-js/react';
import type { PickerViewProps } from "./PickerView.jsx";
import type { PickerChange, PickerValue } from './pickerModel.js';
export { PickerView } from "./PickerView.jsx";
export type { PickerViewProps, PickerViewRef } from "./PickerView.jsx";
export { pickerColumns, pickerSelection } from './pickerModel.js';
export type { PickerChange, PickerValue, PickerOption, PickerColumnItem, PickerColumns, PickerFieldNames, } from './pickerModel.js';
export type PickerProps = PickerViewProps & {
    visible?: boolean;
    onVisibleChange?: (visible: boolean) => void;
    title?: ReactNode;
    confirmButtonText?: string;
    cancelButtonText?: string;
    beforeConfirm?: (value: PickerValue[]) => boolean | Promise<boolean>;
    onConfirm?: (event: PickerChange) => void;
    onCancel?: () => void;
    onClose?: () => void;
    onOpen?: () => void;
    closeOnClickModal?: boolean;
    /** 蒙层后方的模糊半径（px），默认 0。 */
    backdropBlur?: number;
    safeAreaInsetBottom?: boolean;
    viewClassName?: string;
    zIndex?: number;
    rootPortal?: boolean;
    safeAreaBottom?: number;
};
export type PickerRef = {
    open: () => void;
    close: () => void;
};
export declare const Picker: (props: import("./pickerModel.js").PickerFieldNames & import("./haptics.js").HapticFeedbackProps & {
    value?: readonly PickerValue[];
    columns: import("./pickerModel.js").PickerColumns;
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
    style?: import("@lynx-js/types").CSSProperties;
} & {
    visible?: boolean;
    onVisibleChange?: (visible: boolean) => void;
    title?: ReactNode;
    confirmButtonText?: string;
    cancelButtonText?: string;
    beforeConfirm?: (value: PickerValue[]) => boolean | Promise<boolean>;
    onConfirm?: (event: PickerChange) => void;
    onCancel?: () => void;
    onClose?: () => void;
    onOpen?: () => void;
    closeOnClickModal?: boolean;
    /** 蒙层后方的模糊半径（px），默认 0。 */
    backdropBlur?: number;
    safeAreaInsetBottom?: boolean;
    viewClassName?: string;
    zIndex?: number;
    rootPortal?: boolean;
    safeAreaBottom?: number;
} & import("react").RefAttributes<PickerRef>) => React.ReactElement | null;
