import type { NodesRef } from '@lynx-js/types';
import type { DatetimePickerViewRef } from "../DatetimePickerView.jsx";
import type { DatetimeColumnType } from '../datetimePickerModel.js';
import type { CalendarValue } from '../calendarModel.js';
import type { ReactNode, Ref } from '@lynx-js/react';
import type { CalendarViewProps, CalendarViewRef } from "../CalendarView.jsx";
declare function useCalendarViewController({ value, type, minDate, maxDate, firstDayOfWeek, maxRange, allowSameDay, defaultTime, disabled: disabledProp, panelHeight, showPanelTitle, switchMode, formatter, rangePrompt, onChange, onOverRange, timeFilter, timeItemHeight, timeVisibleItemCount, hideSecond, immediateChange, onPickStart, onPickEnd, className, style, enableHapticFeedback, hapticFeedbackType, }: CalendarViewProps, ref: Ref<CalendarViewRef>): {
    readonly fontScale: number;
    readonly canMove: (amount: number, years?: boolean) => boolean;
    readonly disabled: boolean;
    readonly setDisplay: import("react").Dispatch<import("react").SetStateAction<number>>;
    readonly moveTarget: (amount: number, years?: boolean) => number;
    readonly scrollTo: (next: number) => void;
    readonly localeText: import("../locale.js").UiTranslate;
    readonly monthly: boolean;
    readonly className: string;
    readonly style: import("@lynx-js/types").CSSProperties | undefined;
    readonly switching: boolean;
    readonly switchMode: import("../calendarModel.js").CalendarSwitchMode;
    readonly locale: import("../locale.js").UiLocale;
    readonly titleDate: number;
    readonly first: number;
    readonly showPanelTitle: boolean;
    readonly scrollHeight: number;
    readonly layoutReady: (part: "viewport" | "content", width: number, height: number) => void;
    readonly scroll: import("react").RefObject<NodesRef>;
    readonly initialOffset: number;
    readonly updateWindow: (next: number) => void;
    readonly total: number;
    readonly visible: import("../calendarModel.js").CalendarPanel[];
    readonly type: import("../calendarModel.js").CalendarType;
    readonly model: {
        type: import("../calendarModel.js").CalendarType;
        minDate: number | undefined;
        maxDate: number | undefined;
        firstDayOfWeek: number;
        maxRange: number | undefined;
        allowSameDay: boolean;
        defaultTime: string | readonly string[] | undefined;
    };
    readonly bounds: {
        min: number;
        max: number;
        minDay: number;
        maxDay: number;
    };
    readonly current: CalendarValue;
    readonly formatter: ((day: import("../calendarModel.js").CalendarDayItem) => Partial<import("../calendarModel.js").CalendarDayItem>) | undefined;
    readonly choose: (date: number) => void;
    readonly panels: import("../calendarModel.js").CalendarPanel[];
    readonly offset: number;
    readonly showTime: boolean;
    readonly timeIndex: number;
    readonly activeTime: number;
    readonly time: import("react").RefObject<DatetimePickerViewRef>;
    readonly timeString: (date: number) => string;
    readonly hideSecond: boolean;
    readonly timeItemHeight: number;
    readonly timeVisibleItemCount: number;
    readonly timeFilter: import("../datetimePickerModel.js").DatetimeFilter | undefined;
    readonly unitLabel: (type: DatetimeColumnType, value: number) => string;
    readonly immediateChange: boolean;
    readonly onPickStart: (() => void) | undefined;
    readonly onPickEnd: (() => void) | undefined;
    readonly timeMin: number;
    readonly timeMax: number;
    readonly emit: (next: CalendarValue) => void;
    readonly combineTime: (next: string) => CalendarValue;
    readonly toast: {
        props: import("../Toast.jsx").ToastProps;
        show: (input: string | import("../Toast.jsx").ToastOptions) => void;
        close: () => void;
        success: (input: string | import("../Toast.jsx").ToastOptions) => void;
        error: (input: string | import("../Toast.jsx").ToastOptions) => void;
        alert: (input: string | import("../Toast.jsx").ToastOptions) => void;
        warning: (input: string | import("../Toast.jsx").ToastOptions) => void;
        info: (input: string | import("../Toast.jsx").ToastOptions) => void;
        loading: (input: string | import("../Toast.jsx").ToastOptions) => void;
    };
};
export type CalendarViewRootState = NonNullable<ReturnType<typeof useCalendarViewController>>;
export type CalendarViewRootProps = CalendarViewProps & {
    render: (state: CalendarViewRootState) => ReactNode;
};
/** Unstyled state/interaction root. The render callback supplies structure and visuals. */
export declare const CalendarViewRoot: (props: import("../haptics.js").HapticFeedbackProps & import("../calendarModel.js").CalendarModelProps & {
    value?: CalendarValue;
    disabled?: boolean;
    panelHeight?: number;
    showPanelTitle?: boolean;
    switchMode?: import("../calendarModel.js").CalendarSwitchMode;
    rangePrompt?: string;
    formatter?: (day: import("../calendarModel.js").CalendarDayItem) => Partial<import("../calendarModel.js").CalendarDayItem>;
    onChange?: (event: {
        value: CalendarValue;
    }) => void;
    onOverRange?: () => void;
    timeFilter?: import("../datetimePickerModel.js").DatetimeFilter;
    timeItemHeight?: number;
    timeVisibleItemCount?: number;
    hideSecond?: boolean;
    immediateChange?: boolean;
    onPickStart?: () => void;
    onPickEnd?: () => void;
    className?: string;
    style?: import("@lynx-js/types").CSSProperties;
} & {
    render: (state: CalendarViewRootState) => ReactNode;
} & import("react").RefAttributes<CalendarViewRef>) => React.ReactElement | null;
export declare const CalendarControl: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const CalendarViewFrame: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const CalendarControls: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const CalendarControlSide: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const CalendarWeekdays: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const CalendarPanelTitle: ((props: Omit<import("@lynx-js/types").TextProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const CalendarScrollViewport: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const CalendarScroll: ((props: Omit<import("@lynx-js/types").ScrollViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const CalendarScrollContent: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const CalendarTime: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const CalendarTimeLabel: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const CalendarTimePicker: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export {};
