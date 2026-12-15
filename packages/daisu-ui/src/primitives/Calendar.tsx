import { useMotionDuration } from '../configContext.js';
import { createViewPart, createTextPart } from './parts.js';
import { localeDate, translate } from '../locale.js';
import type { UiLocale } from '../locale.js';
import { useLocale } from '../useLocale.js';
import {
  forwardRef,
  useContext,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from '@lynx-js/react';
import type { ReactNode } from '@lynx-js/react';

import { FormFieldContext } from '../formContext.js';

import type { CalendarViewRef } from '../CalendarView.js';
import {
  calendarComplete,
  calendarNormalize,
  calendarRange,
  calendarWeekNumber,
} from '../calendarModel.js';
import type { CalendarType, CalendarValue } from '../calendarModel.js';

import type { Ref } from '@lynx-js/react';
import { PartStateProvider, controllerPartState } from './state.js';
export function innerLabel(
  locale: UiLocale,
  value: number | null,
  endpoint: 'start' | 'end',
  type: CalendarType,
) {
  if (value === null)
    return translate(
      locale,
      type === 'weekrange'
        ? endpoint === 'start'
          ? 'calendar.startWeek'
          : 'calendar.endWeek'
        : type === 'monthrange'
          ? endpoint === 'start'
            ? 'calendar.startMonth'
            : 'calendar.endMonth'
          : endpoint === 'start'
            ? 'calendar.startTime'
            : 'calendar.endTime',
    );
  const date = new Date(value),
    day = localeDate(locale, value, 'day', true);
  return type === 'weekrange'
    ? translate(locale, 'calendar.week', {
        year: date.getFullYear(),
        week: pad(calendarWeekNumber(value)),
      })
    : type === 'monthrange'
      ? localeDate(locale, value, 'month')
      : type === 'datetimerange'
        ? `${day} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`
        : day;
}
export const pad = (value: number) => String(value).padStart(2, '0');
import type { CalendarProps, CalendarRef, CalendarShortcut } from '../Calendar.js';
function useCalendarController(
  {
    visible,
    onVisibleChange,
    title,
    confirmText,
    showConfirm = true,
    onConfirm,
    onChange,
    onPickChange,
    onCancel,
    onOpen,
    onClose,
    beforeConfirm,
    innerDisplayFormat,
    ellipsis = false,
    showTypeSwitch = false,
    shortcuts = [],
    onShortcutsClick,
    confirmLeft,
    confirmRight,
    viewClassName = '',
    closeOnClickModal = true,
    duration: durationProp,
    rootPortal = false,
    safeAreaInsetBottom = true,
    safeAreaBottom = 0,
    zIndex = 100,
    value,
    type = 'date',
    disabled: disabledProp,
    className = '',
    style,
    ...props
  }: CalendarProps,
  ref: Ref<CalendarRef>,
) {
  const defaultDuration = useMotionDuration('calendar');
  const duration = durationProp ?? defaultDuration;
  const { locale, t: localeText } = useLocale();
  innerDisplayFormat ??= (value, endpoint, type) => innerLabel(locale, value, endpoint, type);
  title ??= localeText('calendar.title');
  confirmText ??= localeText('common.confirm');
  const field = useContext(FormFieldContext),
    disabled = disabledProp ?? field?.disabled ?? false;
  const [innerVisible, setInnerVisible] = useState(false),
    [innerValue, setInnerValue] = useState<CalendarValue>(null),
    show = visible ?? innerVisible,
    sourceValue = value === undefined ? innerValue : value;
  const {
    minDate,
    maxDate,
    firstDayOfWeek,
    maxRange,
    allowSameDay,
    defaultTime,
    formatter,
    timeFilter,
    hideSecond,
    switchMode,
  } = props;
  const model = useMemo(
    () => ({ type, minDate, maxDate, firstDayOfWeek, maxRange, allowSameDay, defaultTime }),
    [type, minDate, maxDate, firstDayOfWeek, maxRange, allowSameDay, defaultTime],
  );
  const source = useMemo(
    () => ({
      sourceValue,
      model,
      show,
      disabled,
      formatter,
      timeFilter,
      hideSecond,
      switchMode,
      showTypeSwitch,
    }),
    [
      sourceValue,
      model,
      show,
      disabled,
      formatter,
      timeFilter,
      hideSecond,
      switchMode,
      showTypeSwitch,
    ],
  );
  const latest = useRef(source);
  latest.current = source;
  const [ready, setReady] = useState<typeof source>(),
    [draft, setDraft] = useState<CalendarValue>(null),
    [activeType, setActiveType] = useState(type),
    [busy, setBusy] = useState(false),
    [shortcut, setShortcut] = useState(-1);
  const [revealVersion, setRevealVersion] = useState(0);
  const selection = useRef(draft),
    selectedType = useRef(activeType),
    view = useRef<CalendarViewRef>(null),
    generation = useRef(0),
    pending = useRef(false),
    opened = useRef(show),
    committed = useRef({ prop: type, type }),
    openCallback = useRef(onOpen);
  openCallback.current = onOpen;
  useEffect(() => {
    if (revealVersion > 0 && opened.current) view.current?.scrollIntoView();
  }, [revealVersion]);
  useEffect(() => {
    generation.current++;
    pending.current = false;
    setBusy(false);
    opened.current = show;
    if (committed.current.prop !== type) committed.current = { prop: type, type };
    if (show) {
      const nextType = showTypeSwitch ? committed.current.type : type,
        next = calendarNormalize(sourceValue, { ...model, type: nextType });
      selection.current = next;
      selectedType.current = nextType;
      setActiveType(nextType);
      setDraft(next);
      setShortcut(-1);
      setReady(source);
    }
  }, [source]);
  useEffect(() => {
    if (show) openCallback.current?.();
  }, [show]);
  useEffect(
    () => () => {
      generation.current++;
      opened.current = false;
    },
    [],
  );
  const changeVisible = (next: boolean) => {
    'background only';
    if (visible === undefined) setInnerVisible(next);
    onVisibleChange?.(next);
  };
  const close = (cancelled = false) => {
    'background only';
    if (!opened.current) return;
    opened.current = false;
    generation.current++;
    pending.current = false;
    setBusy(false);
    if (cancelled) onCancel?.();
    changeVisible(false);
    onClose?.();
  };
  const confirm = async (suppliedValue?: CalendarValue) => {
    'background only';
    if (!opened.current || disabled || pending.current) return;
    const next =
      suppliedValue === undefined
        ? (view.current?.getSelected() ?? selection.current)
        : suppliedValue;
    if (!calendarComplete(next, selectedType.current)) return;
    selection.current = next;
    setDraft(next);
    pending.current = true;
    setBusy(true);
    const ticket = ++generation.current,
      snapshot = latest.current;
    try {
      if (
        !(await (beforeConfirm?.(next) ?? true)) ||
        ticket !== generation.current ||
        snapshot !== latest.current ||
        !opened.current
      )
        return;
      committed.current = { prop: type, type: selectedType.current };
      if (value === undefined) setInnerValue(next);
      onChange?.({ value: next });
      onConfirm?.({ value: next, type: selectedType.current });
      close();
    } catch {
      /* Rejected confirmation keeps the draft available. */
    } finally {
      if (ticket === generation.current) {
        pending.current = false;
        setBusy(false);
      }
    }
  };
  const update = (next: CalendarValue, shortcutIndex = -1) => {
    'background only';
    if (!opened.current || disabled || pending.current) return;
    selection.current = next;
    setDraft(next);
    setShortcut(shortcutIndex);
    onPickChange?.({ value: next });
    if (!showConfirm && calendarComplete(next, selectedType.current)) void confirm(next);
  };
  const chooseShortcut = async (item: CalendarShortcut, index: number) => {
    'background only';
    if (!onShortcutsClick || !opened.current || disabled || pending.current) return;
    const ticket = ++generation.current,
      snapshot = latest.current;
    pending.current = true;
    setBusy(true);
    try {
      const next = await onShortcutsClick({ item, index });
      if (ticket !== generation.current || snapshot !== latest.current || !opened.current) return;
      pending.current = false;
      setBusy(false);
      update(calendarNormalize(next, { ...model, type: selectedType.current }), index);
      setRevealVersion((version) => version + 1);
    } catch {
      /* Failed shortcuts leave the existing draft intact. */
    } finally {
      if (ticket === generation.current) {
        pending.current = false;
        setBusy(false);
      }
    }
  };
  useImperativeHandle(ref, () => ({
    open: () => {
      'background only';
      if (!show && !disabled) changeVisible(true);
    },
    close: () => close(true),
    setValue: (next) => {
      'background only';
      if (!opened.current || disabled || pending.current) return;
      update(calendarNormalize(next, { ...model, type: selectedType.current }));
      // An explicit selection must reveal its month even when the value is unchanged.
      setRevealVersion((version) => version + 1);
    },
  }));
  const endpoints = Array.isArray(draft) ? draft : [],
    range = calendarRange(activeType),
    types: CalendarType[] = calendarRange(type)
      ? ['daterange', 'weekrange', 'monthrange']
      : ['date', 'week', 'month'];
  return {
    show,
    close,
    title,
    className,
    style,
    duration,
    closeOnClickModal,
    rootPortal,
    safeAreaInsetBottom,
    safeAreaBottom,
    zIndex,
    showTypeSwitch,
    types,
    localeText,
    activeType,
    opened,
    disabled,
    busy,
    selectedType,
    setActiveType,
    setShortcut,
    shortcuts,
    shortcut,
    chooseShortcut,
    range,
    endpoints,
    ellipsis,
    innerDisplayFormat,
    ready,
    source,
    props,
    view,
    draft,
    viewClassName,
    update,
    showConfirm,
    confirmLeft,
    confirmText,
    confirm,
    confirmRight,
  } as const;
}
export type CalendarRootState = NonNullable<ReturnType<typeof useCalendarController>>;
export type CalendarRootProps = CalendarProps & { render: (state: CalendarRootState) => ReactNode };
/** Unstyled state/interaction root. The render callback supplies structure and visuals. */
export const CalendarRoot = forwardRef<CalendarRef, CalendarRootProps>(function CalendarRoot(
  { render, ...props },
  ref,
) {
  const state = useCalendarController(props, ref);
  return state == null ? null : (
    <PartStateProvider state={controllerPartState(state)}>{render(state)}</PartStateProvider>
  );
});

export const CalendarShortcuts = createViewPart('CalendarShortcuts');
export const CalendarRange = createViewPart('CalendarRange');
export const CalendarRangeItem = createViewPart('CalendarRangeItem');
export const CalendarRangeEllipsis = createTextPart('CalendarRangeEllipsis');
export const CalendarRangeLine = createViewPart('CalendarRangeLine');
export const CalendarRangeSeparator = createViewPart('CalendarRangeSeparator');
export const CalendarConfirm = createViewPart('CalendarConfirm');
export const CalendarConfirmLine = createViewPart('CalendarConfirmLine');
export const CalendarConfirmButton = createViewPart('CalendarConfirmButton');
