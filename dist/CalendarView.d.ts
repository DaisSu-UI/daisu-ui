import type { HapticFeedbackProps } from './haptics.js';
import type { CSSProperties } from '@lynx-js/types';
import type { DatetimeFilter } from './datetimePickerModel.js';
import type { CalendarDayItem, CalendarModelProps, CalendarSwitchMode, CalendarValue } from './calendarModel.js';
export type CalendarViewProps = HapticFeedbackProps & CalendarModelProps & {
    value?: CalendarValue;
    disabled?: boolean;
    panelHeight?: number;
    showPanelTitle?: boolean;
    switchMode?: CalendarSwitchMode;
    rangePrompt?: string;
    formatter?: (day: CalendarDayItem) => Partial<CalendarDayItem>;
    onChange?: (event: {
        value: CalendarValue;
    }) => void;
    onOverRange?: () => void;
    timeFilter?: DatetimeFilter;
    timeItemHeight?: number;
    timeVisibleItemCount?: number;
    hideSecond?: boolean;
    immediateChange?: boolean;
    onPickStart?: () => void;
    onPickEnd?: () => void;
    className?: string;
    style?: CSSProperties;
};
export type CalendarViewRef = {
    scrollIntoView: () => void;
    getSelected: () => CalendarValue;
};
export declare const CalendarView: (props: HapticFeedbackProps & CalendarModelProps & {
    value?: CalendarValue;
    disabled?: boolean;
    panelHeight?: number;
    showPanelTitle?: boolean;
    switchMode?: CalendarSwitchMode;
    rangePrompt?: string;
    formatter?: (day: CalendarDayItem) => Partial<CalendarDayItem>;
    onChange?: (event: {
        value: CalendarValue;
    }) => void;
    onOverRange?: () => void;
    timeFilter?: DatetimeFilter;
    timeItemHeight?: number;
    timeVisibleItemCount?: number;
    hideSecond?: boolean;
    immediateChange?: boolean;
    onPickStart?: () => void;
    onPickEnd?: () => void;
    className?: string;
    style?: CSSProperties;
} & import("react").RefAttributes<CalendarViewRef>) => React.ReactElement | null;
