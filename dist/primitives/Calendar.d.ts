import type { UiLocale } from '../locale.js';
import type { ReactNode } from '@lynx-js/react';
import type { CalendarViewRef } from "../CalendarView.jsx";
import type { CalendarType, CalendarValue } from '../calendarModel.js';
import type { Ref } from '@lynx-js/react';
export declare function innerLabel(locale: UiLocale, value: number | null, endpoint: 'start' | 'end', type: CalendarType): string;
export declare const pad: (value: number) => string;
import type { CalendarProps, CalendarRef, CalendarShortcut } from "../Calendar.jsx";
declare function useCalendarController({ visible, onVisibleChange, title, confirmText, showConfirm, onConfirm, onChange, onPickChange, onCancel, onOpen, onClose, beforeConfirm, innerDisplayFormat, ellipsis, showTypeSwitch, shortcuts, onShortcutsClick, confirmLeft, confirmRight, viewClassName, closeOnClickModal, duration: durationProp, rootPortal, safeAreaInsetBottom, safeAreaBottom, zIndex, value, type, disabled: disabledProp, className, style, ...props }: CalendarProps, ref: Ref<CalendarRef>): {
    readonly show: boolean;
    readonly close: (cancelled?: boolean) => void;
    readonly title: string;
    readonly className: string;
    readonly style: import("@lynx-js/types").CSSProperties | undefined;
    readonly duration: number;
    readonly closeOnClickModal: boolean;
    readonly rootPortal: boolean;
    readonly safeAreaInsetBottom: boolean;
    readonly safeAreaBottom: number;
    readonly zIndex: number;
    readonly showTypeSwitch: boolean;
    readonly types: CalendarType[];
    readonly localeText: import("../locale.js").UiTranslate;
    readonly activeType: "month" | "date" | "dates" | "daterange" | "datetime" | "datetimerange" | "week" | "weekrange" | "monthrange";
    readonly opened: import("react").MutableRefObject<boolean>;
    readonly disabled: boolean;
    readonly busy: boolean;
    readonly selectedType: import("react").MutableRefObject<"month" | "date" | "dates" | "daterange" | "datetime" | "datetimerange" | "week" | "weekrange" | "monthrange">;
    readonly setActiveType: import("react").Dispatch<import("react").SetStateAction<"month" | "date" | "dates" | "daterange" | "datetime" | "datetimerange" | "week" | "weekrange" | "monthrange">>;
    readonly setShortcut: import("react").Dispatch<import("react").SetStateAction<number>>;
    readonly shortcuts: readonly CalendarShortcut[];
    readonly shortcut: number;
    readonly chooseShortcut: (item: CalendarShortcut, index: number) => Promise<void>;
    readonly range: boolean;
    readonly endpoints: any[];
    readonly ellipsis: boolean;
    readonly innerDisplayFormat: (value: number | null, endpoint: "start" | "end", type: CalendarType) => string;
    readonly ready: {
        sourceValue: CalendarValue;
        model: {
            type: CalendarType;
            minDate: number | undefined;
            maxDate: number | undefined;
            firstDayOfWeek: number | undefined;
            maxRange: number | undefined;
            allowSameDay: boolean | undefined;
            defaultTime: string | readonly string[] | undefined;
        };
        show: boolean;
        disabled: boolean;
        formatter: ((day: import("../calendarModel.js").CalendarDayItem) => Partial<import("../calendarModel.js").CalendarDayItem>) | undefined;
        timeFilter: import("../datetimePickerModel.js").DatetimeFilter | undefined;
        hideSecond: boolean | undefined;
        switchMode: import("../calendarModel.js").CalendarSwitchMode | undefined;
        showTypeSwitch: boolean;
    } | undefined;
    readonly source: {
        sourceValue: CalendarValue;
        model: {
            type: CalendarType;
            minDate: number | undefined;
            maxDate: number | undefined;
            firstDayOfWeek: number | undefined;
            maxRange: number | undefined;
            allowSameDay: boolean | undefined;
            defaultTime: string | readonly string[] | undefined;
        };
        show: boolean;
        disabled: boolean;
        formatter: ((day: import("../calendarModel.js").CalendarDayItem) => Partial<import("../calendarModel.js").CalendarDayItem>) | undefined;
        timeFilter: import("../datetimePickerModel.js").DatetimeFilter | undefined;
        hideSecond: boolean | undefined;
        switchMode: import("../calendarModel.js").CalendarSwitchMode | undefined;
        showTypeSwitch: boolean;
    };
    readonly props: {
        enableHapticFeedback?: boolean | undefined;
        hapticFeedbackType?: import("../haptics.js").HapticFeedbackType | undefined;
        panelHeight?: number | undefined;
        immediateChange?: boolean | undefined;
        onPickStart?: (() => void) | undefined;
        onPickEnd?: (() => void) | undefined;
        minDate?: number | undefined;
        maxDate?: number | undefined;
        formatter?: ((day: import("../calendarModel.js").CalendarDayItem) => Partial<import("../calendarModel.js").CalendarDayItem>) | undefined;
        firstDayOfWeek?: number | undefined;
        maxRange?: number | undefined;
        allowSameDay?: boolean | undefined;
        defaultTime?: (string | readonly string[]) | undefined;
        showPanelTitle?: boolean | undefined;
        switchMode?: import("../calendarModel.js").CalendarSwitchMode | undefined;
        rangePrompt?: string | undefined;
        onOverRange?: (() => void) | undefined;
        timeFilter?: import("../datetimePickerModel.js").DatetimeFilter | undefined;
        timeItemHeight?: number | undefined;
        timeVisibleItemCount?: number | undefined;
        hideSecond?: boolean | undefined;
        backdropBlur?: number;
    };
    readonly view: import("react").RefObject<CalendarViewRef>;
    readonly draft: CalendarValue;
    readonly viewClassName: string;
    readonly update: (next: CalendarValue, shortcutIndex?: number) => void;
    readonly showConfirm: boolean;
    readonly confirmLeft: ReactNode;
    readonly confirmText: string;
    readonly confirm: (suppliedValue?: CalendarValue) => Promise<void>;
    readonly confirmRight: ReactNode;
};
export type CalendarRootState = NonNullable<ReturnType<typeof useCalendarController>>;
export type CalendarRootProps = CalendarProps & {
    render: (state: CalendarRootState) => ReactNode;
};
/** Unstyled state/interaction root. The render callback supplies structure and visuals. */
export declare const CalendarRoot: (props: Omit<import("../CalendarView.jsx").CalendarViewProps, "onChange"> & {
    visible?: boolean;
    onVisibleChange?: (visible: boolean) => void;
    title?: string;
    confirmText?: string;
    showConfirm?: boolean;
    onConfirm?: (event: {
        value: CalendarValue;
        type: CalendarType;
    }) => void;
    onChange?: (event: {
        value: CalendarValue;
    }) => void;
    onPickChange?: (event: {
        value: CalendarValue;
    }) => void;
    onCancel?: () => void;
    onOpen?: () => void;
    onClose?: () => void;
    beforeConfirm?: (value: CalendarValue) => boolean | Promise<boolean>;
    innerDisplayFormat?: (value: number | null, endpoint: "start" | "end", type: CalendarType) => string;
    ellipsis?: boolean;
    showTypeSwitch?: boolean;
    shortcuts?: readonly CalendarShortcut[];
    onShortcutsClick?: (event: {
        item: CalendarShortcut;
        index: number;
    }) => CalendarValue | Promise<CalendarValue>;
    confirmLeft?: ReactNode;
    confirmRight?: ReactNode;
    viewClassName?: string;
    closeOnClickModal?: boolean;
    backdropBlur?: number;
    duration?: number;
    rootPortal?: boolean;
    safeAreaInsetBottom?: boolean;
    safeAreaBottom?: number;
    zIndex?: number;
} & {
    render: (state: CalendarRootState) => ReactNode;
} & import("react").RefAttributes<CalendarRef>) => React.ReactElement | null;
export declare const CalendarShortcuts: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const CalendarRange: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const CalendarRangeItem: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const CalendarRangeEllipsis: ((props: Omit<import("@lynx-js/types").TextProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const CalendarRangeLine: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const CalendarRangeSeparator: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const CalendarConfirm: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const CalendarConfirmLine: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const CalendarConfirmButton: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export {};
