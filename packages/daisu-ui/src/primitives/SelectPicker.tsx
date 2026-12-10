import { useComponentHapticFeedback } from '../useHapticFeedback.js';
import { createTextPart, createViewPart, createScrollPart } from './parts.js';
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
import type { NodesRef } from '@lynx-js/types';

import { FormFieldContext } from '../formContext.js';
import type { ChoiceValue } from '../choice.js';

import type { ReactNode, Ref } from '@lynx-js/react';
import { PartStateProvider, controllerPartState } from './state.js';

import type { SelectPickerProps, SelectPickerRef } from '../SelectPicker.js';
function useSelectPickerController(
  {
    value,
    visible,
    onVisibleChange,
    columns,
    type = 'checkbox',
    title,
    min = 0,
    max = 0,
    disabled: disabledProp,
    loading = false,
    filterable = false,
    filterPlaceholder,
    confirmButtonText,
    showConfirm = true,
    valueKey = 'value',
    labelKey = 'label',
    checkedColor,
    selectSize,
    loadingColor = 'var(--cso-ui-primary)',
    beforeConfirm,
    onChange,
    onConfirm,
    onCancel,
    onClose,
    onOpen,
    closeOnClickModal = true,
    scrollIntoView = true,
    rootPortal = false,
    zIndex = 100,
    safeAreaInsetBottom = true,
    safeAreaBottom = 0,
    className = '',
    style,
    contentClassName = '',
    enableHapticFeedback = true,
    hapticFeedbackType,
  }: SelectPickerProps,
  ref: Ref<SelectPickerRef>,
) {
  const { t: localeText } = useLocale();
  const feedback = useComponentHapticFeedback({ enableHapticFeedback, hapticFeedbackType });
  title ??= localeText('picker.title');
  filterPlaceholder ??= localeText('common.search');
  confirmButtonText ??= localeText('common.confirmAction');
  const field = useContext(FormFieldContext),
    disabled = disabledProp ?? field?.disabled ?? false;
  const [innerVisible, setInnerVisible] = useState(false),
    show = visible ?? innerVisible;
  const [draft, setDraft] = useState<ChoiceValue | ChoiceValue[]>([]),
    [query, setQuery] = useState(''),
    [busy, setBusy] = useState(false);
  const generation = useRef(0),
    pending = useRef(false),
    current = useRef(draft),
    scroll = useRef<NodesRef>(null),
    offset = useRef(0),
    openCallback = useRef(onOpen);
  current.current = draft;
  openCallback.current = onOpen;
  const data = useMemo(
    () =>
      columns.flatMap((item) => {
        const record = item as Readonly<Record<string, unknown>>,
          optionValue = record[valueKey];
        if (!['string', 'number', 'boolean'].includes(typeof optionValue)) return [];
        return [
          {
            ...record,
            value: optionValue as ChoiceValue,
            label: String(record[labelKey] ?? optionValue),
            disabled: !!record.disabled,
          },
        ];
      }),
    [columns, valueKey, labelKey],
  );
  const snapshot = useMemo(
    () => ({ value, columns, type, valueKey, labelKey, show, disabled, loading }),
    [value, columns, type, valueKey, labelKey, show, disabled, loading],
  );
  const latest = useRef(snapshot);
  latest.current = snapshot;
  useEffect(() => {
    generation.current++;
    pending.current = false;
    setBusy(false);
    if (show) {
      const next =
        type === 'checkbox'
          ? Array.isArray(value)
            ? [...value]
            : []
          : typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean'
            ? value
            : '';
      current.current = next;
      setDraft(next);
      setQuery('');
    }
  }, [snapshot]);
  useEffect(() => {
    if (show) openCallback.current?.();
  }, [show]);
  useEffect(
    () => () => {
      generation.current++;
    },
    [],
  );
  const changeVisible = (next: boolean) => {
    'background only';
    if (visible === undefined) setInnerVisible(next);
    onVisibleChange?.(next);
  };
  const close = () => {
    'background only';
    generation.current++;
    pending.current = false;
    setBusy(false);
    if (show) {
      changeVisible(false);
      onClose?.();
    }
  };
  const cancel = () => {
    'background only';
    if (show) {
      onCancel?.();
      close();
    }
  };
  useImperativeHandle(
    ref,
    () => ({
      open: () => {
        'background only';
        if (!show && !disabled) changeVisible(true);
      },
      close,
    }),
    [show, disabled, visible, onVisibleChange, onClose],
  );
  const confirm = async (next = current.current, userSelection = false) => {
    'background only';
    if (!show || disabled || loading || pending.current) return;
    const selection = Array.isArray(next) ? next : [next];
    if (
      type === 'checkbox' &&
      (selection.length < Math.max(0, min) || (max > 0 && selection.length > max))
    )
      return;
    pending.current = true;
    setBusy(true);
    const ticket = ++generation.current,
      source = latest.current;
    try {
      if (
        !(await (beforeConfirm?.(next) ?? true)) ||
        ticket !== generation.current ||
        source !== latest.current
      )
        return;
      onConfirm?.({
        value: next,
        selectedItems: selection.flatMap((value) => {
          const item = data.find((item) => item.value === value);
          return item ? [item] : [];
        }),
      });
      if (userSelection) void feedback();
      close();
    } catch {
      /* Rejection preserves the current draft. */
    } finally {
      if (ticket === generation.current) {
        pending.current = false;
        setBusy(false);
      }
    }
  };
  const update = (next: ChoiceValue | ChoiceValue[]) => {
    'background only';
    if (disabled || loading || busy || !show) return;
    const previous = current.current;
    const unchanged = Array.isArray(previous) && Array.isArray(next)
      ? previous.length === next.length && previous.every((item, index) => item === next[index])
      : Object.is(previous, next);
    current.current = next;
    setDraft(next);
    onChange?.({ value: next });
    if (type === 'radio' && !showConfirm) void confirm(next, !unchanged);
    else if (!unchanged) void feedback();
  };
  const items = data.filter((item) => item.label.toLowerCase().includes(query.toLowerCase()));
  const reveal = () => {
    'background only';
    if (!scrollIntoView) return;
    const selected = Array.isArray(current.current) ? current.current[0] : current.current,
      index = data.findIndex((item) => item.value === selected),
      row = selectSize === 'large' ? 58 : 54,
      top = index * row;
    if (index < 0 || (top >= offset.current && top + row <= offset.current + 375)) return;
    scroll.current
      ?.invoke({ method: 'scrollTo', params: { offset: Math.max(0, top - 375 / 2), smooth: true } })
      .exec();
  };
  return {
    query,
    show,
    cancel,
    reveal,
    title,
    closeOnClickModal,
    rootPortal,
    zIndex,
    safeAreaInsetBottom,
    safeAreaBottom,
    className,
    style,
    filterable,
    setQuery,
    offset,
    scroll,
    filterPlaceholder,
    loading,
    busy,
    contentClassName,
    type,
    draft,
    min,
    max,
    disabled,
    update,
    selectSize,
    checkedColor,
    items,
    localeText,
    loadingColor,
    showConfirm,
    confirmButtonText,
    confirm,
  } as const;
}
export type SelectPickerRootState = NonNullable<ReturnType<typeof useSelectPickerController>>;
export type SelectPickerRootProps = SelectPickerProps & {
  render: (state: SelectPickerRootState) => ReactNode;
};
/** Unstyled state/interaction root. The render callback supplies structure and visuals. */
export const SelectPickerRoot = forwardRef<SelectPickerRef, SelectPickerRootProps>(
  function SelectPickerRoot({ render, ...props }, ref) {
    const state = useSelectPickerController(props, ref);
    return state == null ? null : (
      <PartStateProvider state={controllerPartState(state)}>{render(state)}</PartStateProvider>
    );
  },
);

export const SelectPickerLabel = createTextPart('SelectPickerLabel');
export const SelectPickerTextActive = createTextPart('SelectPickerTextActive');
export const SelectPickerContent = createViewPart('SelectPickerContent');
export const SelectPickerScroll = createScrollPart('SelectPickerScroll');
export const PickerEmpty = createTextPart('PickerEmpty');
export const SelectPickerLoading = createViewPart('SelectPickerLoading');
export const SelectPickerFooter = createViewPart('SelectPickerFooter');
export const SelectPickerFooterLine = createViewPart('SelectPickerFooterLine');
