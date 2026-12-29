import type { HapticFeedbackProps } from './haptics.js';
import type { CSSProperties } from '@lynx-js/types';
import type { ChoiceValue } from "./choice.jsx";
export type SelectPickerOption = {
    value: ChoiceValue;
    label: string;
    disabled?: boolean;
};
export type SelectPickerValue = ChoiceValue | readonly ChoiceValue[];
export type SelectPickerProps = HapticFeedbackProps & {
    value?: SelectPickerValue;
    onChange?: (event: {
        value: ChoiceValue | ChoiceValue[];
    }) => void;
    visible?: boolean;
    onVisibleChange?: (visible: boolean) => void;
    columns: readonly (SelectPickerOption | Readonly<Record<string, unknown>>)[];
    type?: 'checkbox' | 'radio';
    title?: string;
    min?: number;
    max?: number;
    disabled?: boolean;
    loading?: boolean;
    filterable?: boolean;
    filterPlaceholder?: string;
    confirmButtonText?: string;
    showConfirm?: boolean;
    valueKey?: string;
    labelKey?: string;
    checkedColor?: string;
    selectSize?: 'large';
    loadingColor?: string;
    beforeConfirm?: (value: ChoiceValue | ChoiceValue[]) => boolean | Promise<boolean>;
    onConfirm?: (event: {
        value: ChoiceValue | ChoiceValue[];
        selectedItems: SelectPickerOption[];
    }) => void;
    onCancel?: () => void;
    onClose?: () => void;
    onOpen?: () => void;
    closeOnClickModal?: boolean;
    /** 蒙层后方的模糊半径（px），默认 0。 */
    backdropBlur?: number;
    scrollIntoView?: boolean;
    rootPortal?: boolean;
    zIndex?: number;
    safeAreaInsetBottom?: boolean;
    safeAreaBottom?: number;
    className?: string;
    style?: CSSProperties;
    contentClassName?: string;
};
export type SelectPickerRef = {
    open: () => void;
    close: () => void;
};
export declare const SelectPicker: (props: HapticFeedbackProps & {
    value?: SelectPickerValue;
    onChange?: (event: {
        value: ChoiceValue | ChoiceValue[];
    }) => void;
    visible?: boolean;
    onVisibleChange?: (visible: boolean) => void;
    columns: readonly (SelectPickerOption | Readonly<Record<string, unknown>>)[];
    type?: "checkbox" | "radio";
    title?: string;
    min?: number;
    max?: number;
    disabled?: boolean;
    loading?: boolean;
    filterable?: boolean;
    filterPlaceholder?: string;
    confirmButtonText?: string;
    showConfirm?: boolean;
    valueKey?: string;
    labelKey?: string;
    checkedColor?: string;
    selectSize?: "large";
    loadingColor?: string;
    beforeConfirm?: (value: ChoiceValue | ChoiceValue[]) => boolean | Promise<boolean>;
    onConfirm?: (event: {
        value: ChoiceValue | ChoiceValue[];
        selectedItems: SelectPickerOption[];
    }) => void;
    onCancel?: () => void;
    onClose?: () => void;
    onOpen?: () => void;
    closeOnClickModal?: boolean;
    /** 蒙层后方的模糊半径（px），默认 0。 */
    backdropBlur?: number;
    scrollIntoView?: boolean;
    rootPortal?: boolean;
    zIndex?: number;
    safeAreaInsetBottom?: boolean;
    safeAreaBottom?: number;
    className?: string;
    style?: CSSProperties;
    contentClassName?: string;
} & import("react").RefAttributes<SelectPickerRef>) => React.ReactElement | null;
