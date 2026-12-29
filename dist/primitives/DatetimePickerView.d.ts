import type { PickerViewRef } from "../PickerView.jsx";
import { datetimeModel } from '../datetimePickerModel.js';
import type { DatetimePickerValue } from '../datetimePickerModel.js';
import type { ReactNode, Ref } from '@lynx-js/react';
import type { DatetimePickerViewProps, DatetimePickerChange, DatetimePickerViewRef } from "../DatetimePickerView.jsx";
declare function useDatetimePickerViewController(props: DatetimePickerViewProps, ref: Ref<DatetimePickerViewRef>): {
    readonly picker: import("react").RefObject<PickerViewRef>;
    readonly data: {
        value: DatetimePickerValue;
        columns: import("../pickerModel.js").PickerOption[][];
        origin: import("../datetimePickerModel.js").DatetimeColumn[];
        parts: import("../datetimePickerModel.js").DatetimeColumnType[];
        values: number[];
        selectedOptions: import("../pickerModel.js").PickerOption[];
        valid: boolean;
    };
    readonly props: DatetimePickerViewProps;
    readonly modelProps: {
        value: DatetimePickerValue;
        type: import("../datetimePickerModel.js").DatetimePickerType | undefined;
        minDate: number | undefined;
        maxDate: number | undefined;
        minHour: number | undefined;
        maxHour: number | undefined;
        minMinute: number | undefined;
        maxMinute: number | undefined;
        minSecond: number | undefined;
        maxSecond: number | undefined;
        useSecond: boolean | undefined;
        boundaryMinDate: number | undefined;
        boundaryMaxDate: number | undefined;
        formatter: ((type: import("../datetimePickerModel.js").DatetimeColumnType, value: number) => string) | undefined;
        filter: import("../datetimePickerModel.js").DatetimeFilter | undefined;
        columnFormatter: ((columns: import("../pickerModel.js").PickerOption[][]) => import("../pickerModel.js").PickerOption[][]) | undefined;
    };
    readonly setInner: import("react").Dispatch<import("react").SetStateAction<DatetimePickerValue>>;
    readonly callback: import("react").MutableRefObject<((event: DatetimePickerChange) => void) | undefined>;
    readonly event: (model: ReturnType<typeof datetimeModel>) => DatetimePickerChange;
};
export type DatetimePickerViewRootState = NonNullable<ReturnType<typeof useDatetimePickerViewController>>;
export type DatetimePickerViewRootProps = DatetimePickerViewProps & {
    render: (state: DatetimePickerViewRootState) => ReactNode;
};
/** Unstyled state/interaction root. The render callback supplies structure and visuals. */
export declare const DatetimePickerViewRoot: (props: import("../datetimePickerModel.js").DatetimeModelProps & import("../haptics.js").HapticFeedbackProps & {
    disabled?: boolean;
    loading?: boolean;
    itemHeight?: number;
    visibleItemCount?: number;
    immediateChange?: boolean;
    onChange?: (event: DatetimePickerChange) => void;
    onPickStart?: () => void;
    onPickEnd?: () => void;
    className?: string;
    style?: import("@lynx-js/types").CSSProperties;
} & {
    render: (state: DatetimePickerViewRootState) => ReactNode;
} & import("react").RefAttributes<DatetimePickerViewRef>) => React.ReactElement | null;
export {};
