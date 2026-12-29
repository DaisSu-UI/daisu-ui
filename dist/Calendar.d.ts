import type { ReactNode } from '@lynx-js/react';
import type { CalendarViewProps } from "./CalendarView.jsx";
import type { CalendarType, CalendarValue } from './calendarModel.js';
export { CalendarView } from "./CalendarView.jsx";
export type { CalendarViewProps, CalendarViewRef } from "./CalendarView.jsx";
export type { CalendarType, CalendarValue, CalendarDayItem, CalendarDayType, CalendarSwitchMode, } from './calendarModel.js';
export type CalendarRef = {
    open: () => void;
    close: () => void;
    setValue: (value: CalendarValue) => void;
};
export type CalendarShortcut = {
    text: string;
    [key: string]: unknown;
};
export type CalendarProps = Omit<CalendarViewProps, 'onChange'> & {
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
    innerDisplayFormat?: (value: number | null, endpoint: 'start' | 'end', type: CalendarType) => string;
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
    /** 蒙层后方的模糊半径（px），默认 0。 */
    backdropBlur?: number;
    duration?: number;
    rootPortal?: boolean;
    safeAreaInsetBottom?: boolean;
    safeAreaBottom?: number;
    zIndex?: number;
};
export declare const Calendar: (props: Omit<CalendarViewProps, "onChange"> & {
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
    /** 蒙层后方的模糊半径（px），默认 0。 */
    backdropBlur?: number;
    duration?: number;
    rootPortal?: boolean;
    safeAreaInsetBottom?: boolean;
    safeAreaBottom?: number;
    zIndex?: number;
} & import("react").RefAttributes<CalendarRef>) => React.ReactElement | null;
