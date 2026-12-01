import { createViewPart, createTextPart } from './parts.js';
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

import type { PickerViewRef } from '../PickerView.js';
import { pickerSelection } from '../pickerModel.js';
import type { PickerValue } from '../pickerModel.js';

import type { Ref } from '@lynx-js/react';
import { PartStateProvider, controllerPartState } from './state.js';

import type { PickerProps, PickerRef } from '../Picker.js';
function usePickerController(
  {
    visible,
    onVisibleChange,
    title = '',
    confirmButtonText,
    cancelButtonText,
    beforeConfirm,
    onConfirm,
    onCancel,
    onClose,
    onOpen,
    closeOnClickModal = true,
    safeAreaInsetBottom = true,
    viewClassName,
    zIndex = 100,
    rootPortal = false,
    safeAreaBottom = 0,
    ...props
  }: PickerProps,
  ref: Ref<PickerRef>,
) {
  const { t: localeText } = useLocale();
  confirmButtonText ??= localeText('common.done');
  cancelButtonText ??= localeText('common.cancel');
  const field = useContext(FormFieldContext),
    disabled = props.disabled ?? field?.disabled ?? false;
  const [innerVisible, setInnerVisible] = useState(false),
    show = visible ?? innerVisible;
  const [draft, setDraft] = useState<PickerValue[]>([]),
    [busy, setBusy] = useState(false);
  const sequence = useRef(0),
    pending = useRef(false),
    view = useRef<PickerViewRef>(null),
    openCallback = useRef(onOpen);
  openCallback.current = onOpen;
  const snapshot = useMemo(
    () => ({
      show,
      value: props.value,
      columns: props.columns,
      cascade: props.cascade,
      valueKey: props.valueKey,
      labelKey: props.labelKey,
      childrenKey: props.childrenKey,
      disabled,
      loading: props.loading,
    }),
    [
      show,
      props.value,
      props.columns,
      props.cascade,
      props.valueKey,
      props.labelKey,
      props.childrenKey,
      disabled,
      props.loading,
    ],
  );
  const latest = useRef(snapshot);
  latest.current = snapshot;
  useEffect(() => {
    sequence.current++;
    pending.current = false;
    setBusy(false);
    if (show) setDraft(pickerSelection(props).value);
  }, [snapshot]);
  useEffect(() => {
    if (show) openCallback.current?.();
  }, [show]);
  useEffect(
    () => () => {
      sequence.current++;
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
    sequence.current++;
    pending.current = false;
    setBusy(false);
    if (show) {
      changeVisible(false);
      onClose?.();
    }
  };
  const cancel = () => {
    'background only';
    if (!show) return;
    onCancel?.();
    close();
  };
  useImperativeHandle(
    ref,
    () => ({
      open: () => {
        'background only';
        if (!disabled && !show) changeVisible(true);
      },
      close,
    }),
    [show, disabled, visible, onVisibleChange, onClose],
  );
  const confirm = async () => {
    'background only';
    if (!show || pending.current || disabled || props.loading) return;
    const selected = view.current?.getSelected() ?? pickerSelection({ ...props, value: draft }),
      ticket = ++sequence.current,
      source = latest.current;
    pending.current = true;
    setBusy(true);
    try {
      if (
        !(await (beforeConfirm?.(selected.value) ?? true)) ||
        ticket !== sequence.current ||
        source !== latest.current
      )
        return;
      props.onChange?.(selected);
      onConfirm?.(selected);
      close();
    } catch {
      /* Rejection preserves the draft so the user can try again. */
    } finally {
      if (ticket === sequence.current) {
        pending.current = false;
        setBusy(false);
      }
    }
  };
  return {
    show,
    cancel,
    closeOnClickModal,
    zIndex,
    rootPortal,
    safeAreaInsetBottom,
    safeAreaBottom,
    cancelButtonText,
    title,
    confirmButtonText,
    confirm,
    busy,
    props,
    view,
    viewClassName,
    draft,
    disabled,
    setDraft,
  } as const;
}
export type PickerRootState = NonNullable<ReturnType<typeof usePickerController>>;
export type PickerRootProps = PickerProps & { render: (state: PickerRootState) => ReactNode };
/** Unstyled state/interaction root. The render callback supplies structure and visuals. */
export const PickerRoot = forwardRef<PickerRef, PickerRootProps>(function PickerRoot(
  { render, ...props },
  ref,
) {
  const state = usePickerController(props, ref);
  return state == null ? null : (
    <PartStateProvider state={controllerPartState(state)}>{render(state)}</PartStateProvider>
  );
});

export const PickerToolbar = createViewPart('PickerToolbar');
export const PickerCancel = createTextPart('PickerCancel');
export const PickerTitle = createViewPart('PickerTitle');
export const PickerConfirm = createViewPart('PickerConfirm');
