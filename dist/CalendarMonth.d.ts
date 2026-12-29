import type { CalendarDayItem, CalendarModelProps, CalendarPanel, CalendarType, CalendarValue } from './calendarModel.js';
type Props = {
    panel: CalendarPanel;
    type: CalendarType;
    first: number;
    model: CalendarModelProps;
    bounds: {
        minDay: number;
        maxDay: number;
    };
    current: CalendarValue;
    disabled: boolean;
    formatter?: (day: CalendarDayItem) => Partial<CalendarDayItem>;
    onPick: (date: number) => void;
    startRow: number;
    endRow: number;
};
/** Stable native month geometry; scrolling only changes the nearby date rows. */
export declare const CalendarMonth: import("react").MemoExoticComponent<({ panel, type, first, model, bounds, current, disabled, formatter, onPick, startRow, endRow }: Props) => import("@lynx-js/react").JSX.Element>;
export {};
