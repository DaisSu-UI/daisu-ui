import { useComponentHapticFeedback } from '../useHapticFeedback.js';
import { createViewPart, createTextPart, createScrollPart } from './parts.js';
import { useLocale } from '../useLocale.js';
import { useConfigProvider } from '../configContext.js';
import {
  forwardRef,
  useCallback,
  useContext,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from '@lynx-js/react';
import type { NodesRef } from '@lynx-js/types';

import type { UiMessageKey } from '../locale.js';

import type { DatetimePickerViewRef } from '../DatetimePickerView.js';
import type { DatetimeColumnType } from '../datetimePickerModel.js';
import { FormFieldContext } from '../formContext.js';

import { useToast } from '../useToast.js';
import {
  calendarBounds,
  calendarComplete,
  calendarMidnight,
  calendarMonth,
  calendarPanels,
  calendarPick,
  calendarScrollTarget,
  calendarTime,
  calendarValues,
} from '../calendarModel.js';
import type { CalendarValue } from '../calendarModel.js';

import type { ReactNode, Ref } from '@lynx-js/react';
import { PartStateProvider, controllerPartState } from './state.js';

import type { CalendarViewProps, CalendarViewRef } from '../CalendarView.js';
function useCalendarViewController(
  {
    value,
    type = 'date',
    minDate,
    maxDate,
    firstDayOfWeek = 0,
    maxRange,
    allowSameDay = false,
    defaultTime,
    disabled: disabledProp,
    panelHeight = 316,
    showPanelTitle = true,
    switchMode = 'none',
    formatter,
    rangePrompt,
    onChange,
    onOverRange,
    timeFilter,
    timeItemHeight = 44,
    timeVisibleItemCount = 3,
    hideSecond = false,
    immediateChange = false,
    onPickStart,
    onPickEnd,
    className = '',
    style,
    enableHapticFeedback = false,
    hapticFeedbackType,
  }: CalendarViewProps,
  ref: Ref<CalendarViewRef>,
) {
  const { locale, t: localeText } = useLocale();
  const feedback = useComponentHapticFeedback({ enableHapticFeedback, hapticFeedbackType });
  const { environment: { fontScale } } = useConfigProvider();
  const unitLabel = useMemo(
    () => (type: DatetimeColumnType, value: number) =>
      localeText(`calendar.${type}` as UiMessageKey, { value: String(value).padStart(2, '0') }),
    [localeText],
  );
  const field = useContext(FormFieldContext),
    disabled = disabledProp ?? field?.disabled ?? false;
  const [inner, setInner] = useState<CalendarValue>(null),
    current = value === undefined ? inner : value,
    currentRef = useRef(current);
  currentRef.current = current;
  const first = ((Math.trunc(firstDayOfWeek) % 7) + 7) % 7,
    model = useMemo(
      () => ({
        type,
        minDate,
        maxDate,
        firstDayOfWeek: first,
        maxRange,
        allowSameDay,
        defaultTime,
      }),
      [type, minDate, maxDate, first, maxRange, allowSameDay, defaultTime],
    );
  const bounds = useMemo(() => calendarBounds(model), [minDate, maxDate]),
    monthly = calendarMonth(type),
    switching = switchMode !== 'none';
  const [display, setDisplay] = useState(() =>
      Math.max(bounds.min, Math.min(bounds.max, calendarValues(current)[0] ?? Date.now())),
    ),
    [timeIndex, setTimeIndex] = useState(
      type === 'datetimerange' && calendarComplete(current ?? null, type) ? 1 : 0,
    );
  const scroll = useRef<NodesRef>(null),
    time = useRef<DatetimePickerViewRef>(null),
    toast = useToast();
  const panels = useMemo(
    () => calendarPanels({ type, minDate, maxDate, firstDayOfWeek: first }, switching, display, fontScale),
    [type, minDate, maxDate, first, switching, display, fontScale],
  );
  const total = panels.reduce((sum, panel) => sum + panel.height, 0);
  const [initialOffset] = useState(() =>
    switching ? 0 : calendarScrollTarget(panels, current ?? null, model, fontScale).offset,
  );
  const [window, setWindow] = useState(() => ({
    row: Math.floor(initialOffset / (64 * fontScale)),
    active: Math.max(
      0,
      panels.findIndex((panel) => panel.offset + panel.height > initialOffset),
    ),
  }));
  const offset = window.row * 64 * fontScale;
  const updateWindow = (next: number) => {
    'background only';
    const row = Math.floor(Math.max(0, next) / (64 * fontScale)),
      active = Math.max(
        0,
        panels.findIndex((panel) => panel.offset + panel.height > next),
      );
    setWindow((previous) =>
      previous.row === row && previous.active === active ? previous : { row, active },
    );
  };
  const scrollLayout = useRef({ viewport: 0, content: 0 }),
    pendingOffset = useRef<number | null>(initialOffset);
  const scrollTo = (next: number) => {
    'background only';
    updateWindow(next);
    pendingOffset.current = next;
    if (
      scrollLayout.current.viewport <= 0 ||
      scrollLayout.current.content <= 0 ||
      Math.abs(scrollLayout.current.viewport - scrollHeight) >= 1 ||
      Math.abs(scrollLayout.current.content - total) >= 1
    )
      return;
    scroll.current
      ?.invoke({
        method: 'scrollTo',
        params: { offset: next, smooth: false },
        success: () => {
          if (pendingOffset.current === next) pendingOffset.current = null;
        },
      })
      .exec();
  };
  const layoutReady = (part: 'viewport' | 'content', width: number, height: number) => {
    'background only';
    // Descendant layout notifications must not invalidate the measured container.
    const expected = part === 'viewport' ? scrollHeight : total;
    if (
      !Number.isFinite(width) ||
      !Number.isFinite(height) ||
      width <= 0 ||
      height <= 0 ||
      Math.abs(height - expected) >= 1
    )
      return;
    scrollLayout.current[part] = height;
    if (pendingOffset.current !== null) scrollTo(pendingOffset.current);
  };
  const reveal = () => {
    'background only';
    const anchor = Math.max(
      bounds.min,
      Math.min(bounds.max, calendarValues(currentRef.current)[0] ?? Date.now()),
    );
    if (switching) {
      setDisplay(anchor);
      scrollTo(0);
    } else {
      const target = calendarScrollTarget(panels, currentRef.current ?? null, model, fontScale);
      scrollTo(target.offset);
    }
  };
  useEffect(reveal, [type, minDate, maxDate, first, switching, fontScale]);
  useEffect(() => {
    setTimeIndex(
      type === 'datetimerange' && calendarComplete(currentRef.current ?? null, type) ? 1 : 0,
    );
  }, [type]);
  const uncontrolled = value === undefined;
  const emit = useCallback(
    (next: CalendarValue) => {
      'background only';
      if (disabled) return;
      const changed = JSON.stringify(currentRef.current) !== JSON.stringify(next);
      if (uncontrolled) {
        currentRef.current = next;
        setInner(next);
      }
      onChange?.({ value: next });
      if (changed) void feedback();
    },
    [disabled, uncontrolled, onChange, feedback],
  );
  const choose = useCallback(
    (date: number) => {
      'background only';
      if (disabled) return;
      const result = calendarPick(model, currentRef.current ?? null, date);
      if (!result) return;
      if (result.overRange) {
        onOverRange?.();
        toast.show(
          rangePrompt ??
            localeText(
              monthly
                ? 'calendar.rangeMonths'
                : type === 'weekrange'
                  ? 'calendar.rangeWeeks'
                  : 'calendar.rangeDays',
              { max: maxRange ?? 0 },
            ),
        );
      }
      setTimeIndex(result.timeIndex ?? 0);
      emit(result.value);
    },
    [disabled, model, emit, onOverRange, rangePrompt, maxRange, monthly, toast.show, localeText],
  );
  const times = calendarValues(current),
    activeTime = times[timeIndex] ?? times[0],
    showTime = calendarTime(type) && activeTime !== undefined;
  const timeString = (date: number) => {
    const d = new Date(date);
    return [d.getHours(), d.getMinutes(), ...(hideSecond ? [] : [d.getSeconds()])]
      .map((value) => String(value).padStart(2, '0'))
      .join(':');
  };
  const combineTime = (next: string): CalendarValue => {
    const date = new Date(activeTime!),
      [h = 0, m = 0, s = 0] = next.split(':').map(Number);
    date.setHours(h, m, s, 0);
    let stamp = Math.max(bounds.min, Math.min(bounds.max, date.getTime()));
    if (type === 'datetimerange') {
      if (timeIndex === 0 && times[1] !== undefined) stamp = Math.min(stamp, times[1]);
      if (timeIndex === 1 && times[0] !== undefined) stamp = Math.max(stamp, times[0]);
      const next = Array.isArray(currentRef.current) ? [...currentRef.current] : [];
      next[timeIndex] = stamp;
      return next;
    }
    return stamp;
  };
  useImperativeHandle(
    ref,
    () => ({
      scrollIntoView: reveal,
      getSelected: () => {
        'background only';
        const selected = time.current?.getSelected().value;
        return showTime && typeof selected === 'string' && selected
          ? combineTime(selected)
          : (currentRef.current ?? null);
      },
    }),
    [panels, model, current, showTime, timeIndex, activeTime, hideSecond, disabled, switching],
  );
  const sameDay = (stamp: number | undefined) =>
    stamp !== undefined && calendarMidnight(stamp) === calendarMidnight(activeTime!);
  const timeMin = Math.max(
    sameDay(bounds.min) ? bounds.min : -Infinity,
    type === 'datetimerange' && timeIndex === 1 && sameDay(times[0]) ? times[0]! : -Infinity,
  );
  const timeMax = Math.min(
    sameDay(bounds.max) ? bounds.max : Infinity,
    type === 'datetimerange' && timeIndex === 0 && sameDay(times[1]) ? times[1]! : Infinity,
  );
  const height = Math.max(0, Number.isFinite(panelHeight) ? panelHeight : 316),
    scrollHeight =
      Math.max(0, height - (showTime ? 120 : 0)) + (monthly ? (showPanelTitle ? 26 : 16) : 0);
  const activePanel = window.active,
    titleDate = switching ? panels[0]!.date : (panels[activePanel]?.date ?? display);
  const visible = switching
    ? panels
    : panels.filter(
        (panel) =>
          panel.offset + panel.height >= offset - 128 * fontScale &&
          panel.offset <= offset + scrollHeight + 192 * fontScale,
      );
  const moveTarget = (amount: number, years = false) => {
    const d = new Date(display);
    d.setDate(1);
    if (monthly || years) d.setFullYear(d.getFullYear() + amount);
    else d.setMonth(d.getMonth() + amount);
    return d.getTime();
  };
  const canMove = (amount: number, years = false) => {
    const d = new Date(moveTarget(amount, years)),
      min = new Date(bounds.min),
      max = new Date(bounds.max),
      key = monthly ? d.getFullYear() : d.getFullYear() * 12 + d.getMonth(),
      low = monthly ? min.getFullYear() : min.getFullYear() * 12 + min.getMonth(),
      high = monthly ? max.getFullYear() : max.getFullYear() * 12 + max.getMonth();
    return key >= low && key <= high;
  };
  return {
    fontScale,
    canMove,
    disabled,
    setDisplay,
    moveTarget,
    scrollTo,
    localeText,
    monthly,
    className,
    style,
    switching,
    switchMode,
    locale,
    titleDate,
    first,
    showPanelTitle,
    scrollHeight,
    layoutReady,
    scroll,
    initialOffset,
    updateWindow,
    total,
    visible,
    type,
    model,
    bounds,
    current,
    formatter,
    choose,
    panels,
    offset,
    showTime,
    timeIndex,
    activeTime,
    time,
    timeString,
    hideSecond,
    timeItemHeight,
    timeVisibleItemCount,
    timeFilter,
    unitLabel,
    immediateChange,
    onPickStart,
    onPickEnd,
    timeMin,
    timeMax,
    emit,
    combineTime,
    toast,
  } as const;
}
export type CalendarViewRootState = NonNullable<ReturnType<typeof useCalendarViewController>>;
export type CalendarViewRootProps = CalendarViewProps & {
  render: (state: CalendarViewRootState) => ReactNode;
};
/** Unstyled state/interaction root. The render callback supplies structure and visuals. */
export const CalendarViewRoot = forwardRef<CalendarViewRef, CalendarViewRootProps>(
  function CalendarViewRoot({ render, ...props }, ref) {
    const state = useCalendarViewController(props, ref);
    return state == null ? null : (
      <PartStateProvider state={controllerPartState(state)}>{render(state)}</PartStateProvider>
    );
  },
);

export const CalendarControl = createViewPart('CalendarControl');
export const CalendarViewFrame = createViewPart('CalendarViewFrame');
export const CalendarControls = createViewPart('CalendarControls');
export const CalendarControlSide = createViewPart('CalendarControlSide');
export const CalendarWeekdays = createViewPart('CalendarWeekdays');
export const CalendarPanelTitle = createTextPart('CalendarPanelTitle');
export const CalendarScrollViewport = createViewPart('CalendarScrollViewport');
export const CalendarScroll = createScrollPart('CalendarScroll');
export const CalendarScrollContent = createViewPart('CalendarScrollContent');
export const CalendarTime = createViewPart('CalendarTime');
export const CalendarTimeLabel = createViewPart('CalendarTimeLabel');
export const CalendarTimePicker = createViewPart('CalendarTimePicker');
