export type CalendarType = 'date' | 'dates' | 'daterange' | 'datetime' | 'datetimerange' | 'week' | 'weekrange' | 'month' | 'monthrange';
export type CalendarValue = number | readonly (number | null)[] | null;
export type CalendarDayType = '' | 'selected' | 'start' | 'end' | 'middle' | 'same' | 'current' | 'multiple-middle' | 'multiple-selected';
export type CalendarDayItem = {
    date: number;
    text: string;
    disabled: boolean;
    type: CalendarDayType;
    topInfo?: string;
    bottomInfo?: string;
    customClass?: string;
};
export type CalendarSwitchMode = 'none' | 'month' | 'year-month';
export type CalendarModelProps = {
    type?: CalendarType;
    minDate?: number;
    maxDate?: number;
    firstDayOfWeek?: number;
    defaultTime?: string | readonly string[];
    maxRange?: number;
    allowSameDay?: boolean;
};
export declare const calendarDefaults: {
    minDate: number;
    maxDate: number;
};
export declare const calendarRange: (type?: CalendarType) => boolean;
export declare const calendarTime: (type?: CalendarType) => type is "datetime" | "datetimerange";
export declare const calendarMonth: (type?: CalendarType) => type is "month" | "monthrange";
export declare function calendarMidnight(value: number): number;
export declare function calendarAddDays(value: number, amount: number): number;
export declare function calendarDayDistance(a: number, b: number): number;
export declare function calendarBounds(props: CalendarModelProps): {
    min: number;
    max: number;
    minDay: number;
    maxDay: number;
};
export declare function calendarValues(value: CalendarValue | undefined): number[];
export declare function calendarWeekStart(value: number, first?: number): number;
export declare function calendarPeriod(value: number, type?: CalendarType, first?: number): number;
export declare function calendarWeekNumber(value: number): number;
export declare function calendarNormalize(value: CalendarValue | undefined, props: CalendarModelProps): CalendarValue;
export declare function calendarComplete(value: CalendarValue, type?: CalendarType): boolean;
export declare function calendarPick(props: CalendarModelProps, value: CalendarValue, date: number): {
    value: CalendarValue;
    overRange?: boolean;
    timeIndex?: number;
} | undefined;
export declare function calendarState(date: number, value: CalendarValue, props: CalendarModelProps): CalendarDayType;
export type CalendarPanel = {
    date: number;
    offset: number;
    height: number;
    rows: number;
    title: boolean;
};
/** Explicit rows avoid native wrap sizing and percentage rounding in scroll content. */
export declare function calendarPanelDates(panel: CalendarPanel, type?: CalendarType, firstDayOfWeek?: number): (number | null)[][];
export declare function calendarPanels(props: CalendarModelProps, switching: boolean, display: number, fontScale?: number): CalendarPanel[];
export declare function calendarScrollTarget(panels: CalendarPanel[], value: CalendarValue, props: CalendarModelProps, fontScale?: number): {
    index: number;
    offset: number;
};
