import type { ReactNode, Ref } from '@lynx-js/react';
import type { DatetimePickerViewRef } from "../DatetimePickerView.jsx";
import type { DatetimeModelProps, DatetimePickerType, DatetimePickerValue } from '../datetimePickerModel.js';
import type { DatetimePickerProps, DatetimePickerRef, DatetimePickerModelValue } from "../DatetimePicker.jsx";
export declare function datetimeDraft(value: DatetimePickerModelValue | undefined, props: DatetimeModelProps): DatetimePickerValue | DatetimePickerValue[];
declare function useDatetimePickerController({ value, visible, onVisibleChange, title, cancelButtonText, confirmButtonText, beforeConfirm, onConfirm, onChange, onPickChange, onToggle, onCancel, onClose, onOpen, displayFormatTabLabel, closeOnClickModal, rootPortal, safeAreaInsetBottom, safeAreaBottom, zIndex, viewClassName, className, style, disabled: disabledProp, ...props }: DatetimePickerProps<DatetimePickerModelValue>, ref: Ref<DatetimePickerRef>): {
    readonly show: boolean;
    readonly cancel: () => void;
    readonly closeOnClickModal: boolean;
    readonly rootPortal: boolean;
    readonly safeAreaInsetBottom: boolean;
    readonly safeAreaBottom: number;
    readonly zIndex: number;
    readonly className: string;
    readonly style: import("@lynx-js/types").CSSProperties | undefined;
    readonly cancelButtonText: string;
    readonly title: string;
    readonly confirm: () => Promise<void>;
    readonly confirmButtonText: string;
    readonly busy: boolean;
    readonly range: boolean;
    readonly values: DatetimePickerValue[];
    readonly tab: number;
    readonly disabled: boolean;
    readonly props: {
        filter?: import("../datetimePickerModel.js").DatetimeFilter | undefined;
        loading?: boolean | undefined;
        type?: DatetimePickerType | undefined;
        enableHapticFeedback?: boolean | undefined;
        hapticFeedbackType?: import("../haptics.js").HapticFeedbackType | undefined;
        itemHeight?: number | undefined;
        immediateChange?: boolean | undefined;
        visibleItemCount?: number | undefined;
        onPickStart?: (() => void) | undefined;
        onPickEnd?: (() => void) | undefined;
        minDate?: number | undefined;
        maxDate?: number | undefined;
        minHour?: number | undefined;
        maxHour?: number | undefined;
        minMinute?: number | undefined;
        maxMinute?: number | undefined;
        minSecond?: number | undefined;
        maxSecond?: number | undefined;
        useSecond?: boolean | undefined;
        boundaryMinDate?: number | undefined;
        boundaryMaxDate?: number | undefined;
        formatter?: ((type: import("../datetimePickerModel.js").DatetimeColumnType, value: number) => string) | undefined;
        columnFormatter?: ((columns: import("../pickerModel.js").PickerOption[][]) => import("../pickerModel.js").PickerOption[][]) | undefined;
        duration?: number;
        backdropBlur?: number;
    };
    readonly capture: () => DatetimePickerValue | DatetimePickerValue[];
    readonly active: import("react").MutableRefObject<number>;
    readonly setTab: import("react").Dispatch<import("react").SetStateAction<number>>;
    readonly onToggle: ((value: DatetimePickerValue) => void) | undefined;
    readonly displayFormatTabLabel: ((items: import("../pickerModel.js").PickerOption[]) => string) | undefined;
    readonly modelProps: {
        type: DatetimePickerType | undefined;
        minDate: number | undefined;
        maxDate: number | undefined;
        minHour: number | undefined;
        maxHour: number | undefined;
        minMinute: number | undefined;
        maxMinute: number | undefined;
        minSecond: number | undefined;
        maxSecond: number | undefined;
        useSecond: boolean | undefined;
        filter: import("../datetimePickerModel.js").DatetimeFilter | undefined;
        formatter: ((type: import("../datetimePickerModel.js").DatetimeColumnType, value: number) => string) | undefined;
        columnFormatter: ((columns: import("../pickerModel.js").PickerOption[][]) => import("../pickerModel.js").PickerOption[][]) | undefined;
        boundaryMinDate: number | undefined;
        boundaryMaxDate: number | undefined;
    };
    readonly type: DatetimePickerType | undefined;
    readonly useSecond: boolean | undefined;
    readonly ready: {
        sourceValue: DatetimePickerModelValue | undefined;
        modelProps: {
            type: DatetimePickerType | undefined;
            minDate: number | undefined;
            maxDate: number | undefined;
            minHour: number | undefined;
            maxHour: number | undefined;
            minMinute: number | undefined;
            maxMinute: number | undefined;
            minSecond: number | undefined;
            maxSecond: number | undefined;
            useSecond: boolean | undefined;
            filter: import("../datetimePickerModel.js").DatetimeFilter | undefined;
            formatter: ((type: import("../datetimePickerModel.js").DatetimeColumnType, value: number) => string) | undefined;
            columnFormatter: ((columns: import("../pickerModel.js").PickerOption[][]) => import("../pickerModel.js").PickerOption[][]) | undefined;
            boundaryMinDate: number | undefined;
            boundaryMaxDate: number | undefined;
        };
        show: boolean;
        disabled: boolean;
        loading: boolean | undefined;
    } | undefined;
    readonly snapshot: {
        sourceValue: DatetimePickerModelValue | undefined;
        modelProps: {
            type: DatetimePickerType | undefined;
            minDate: number | undefined;
            maxDate: number | undefined;
            minHour: number | undefined;
            maxHour: number | undefined;
            minMinute: number | undefined;
            maxMinute: number | undefined;
            minSecond: number | undefined;
            maxSecond: number | undefined;
            useSecond: boolean | undefined;
            filter: import("../datetimePickerModel.js").DatetimeFilter | undefined;
            formatter: ((type: import("../datetimePickerModel.js").DatetimeColumnType, value: number) => string) | undefined;
            columnFormatter: ((columns: import("../pickerModel.js").PickerOption[][]) => import("../pickerModel.js").PickerOption[][]) | undefined;
            boundaryMinDate: number | undefined;
            boundaryMaxDate: number | undefined;
        };
        show: boolean;
        disabled: boolean;
        loading: boolean | undefined;
    };
    readonly viewProps: {
        boundaryMinDate: number | undefined;
        boundaryMaxDate: number | undefined;
        type: DatetimePickerType | undefined;
        minDate: number | undefined;
        maxDate: number | undefined;
        minHour: number | undefined;
        maxHour: number | undefined;
        minMinute: number | undefined;
        maxMinute: number | undefined;
        minSecond: number | undefined;
        maxSecond: number | undefined;
        useSecond: boolean | undefined;
        filter: import("../datetimePickerModel.js").DatetimeFilter | undefined;
        formatter: ((type: import("../datetimePickerModel.js").DatetimeColumnType, value: number) => string) | undefined;
        columnFormatter: ((columns: import("../pickerModel.js").PickerOption[][]) => import("../pickerModel.js").PickerOption[][]) | undefined;
    };
    readonly view: import("react").RefObject<DatetimePickerViewRef>;
    readonly selected: DatetimePickerValue;
    readonly viewClassName: string;
    readonly update: (next: DatetimePickerValue, emit?: boolean) => void;
};
export type DatetimePickerRootState = ReturnType<typeof useDatetimePickerController>;
export type DatetimePickerRootProps = DatetimePickerProps<DatetimePickerModelValue> & {
    render: (state: DatetimePickerRootState) => ReactNode;
};
export declare const DatetimePickerRoot: (props: Omit<import("../DatetimePickerView.jsx").DatetimePickerViewProps, "value" | "onChange"> & {
    value?: DatetimePickerModelValue | undefined;
    visible?: boolean;
    onVisibleChange?: (visible: boolean) => void;
    title?: string;
    cancelButtonText?: string;
    confirmButtonText?: string;
    beforeConfirm?: ((value: DatetimePickerValue | DatetimePickerValue[]) => boolean | Promise<boolean>) | undefined;
    onConfirm?: ((event: {
        value: DatetimePickerValue | DatetimePickerValue[];
    }) => void) | undefined;
    onChange?: ((event: {
        value: DatetimePickerValue | DatetimePickerValue[];
    }) => void) | undefined;
    onPickChange?: ((event: {
        value: DatetimePickerValue | DatetimePickerValue[];
    }) => void) | undefined;
    onToggle?: (value: DatetimePickerValue) => void;
    onCancel?: () => void;
    onClose?: () => void;
    onOpen?: () => void;
    displayFormatTabLabel?: (items: import("../pickerModel.js").PickerOption[]) => string;
    duration?: number;
    closeOnClickModal?: boolean;
    backdropBlur?: number;
    rootPortal?: boolean;
    safeAreaInsetBottom?: boolean;
    safeAreaBottom?: number;
    zIndex?: number;
    viewClassName?: string;
} & {
    render: (state: DatetimePickerRootState) => ReactNode;
} & import("react").RefAttributes<DatetimePickerRef>) => React.ReactElement | null;
export declare const DatetimePickerToolbar: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const DatetimePickerCancel: ((props: Omit<import("@lynx-js/types").TextProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const DatetimePickerTitle: ((props: Omit<import("@lynx-js/types").TextProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const DatetimePickerConfirm: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const DatetimePickerRange: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const DatetimePickerRangeItem: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const DatetimePickerRangeLine: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const DatetimePickerRangeSeparator: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export {};
