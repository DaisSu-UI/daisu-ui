import { createScrollPart, createViewPart } from './parts.js';
import {
  forwardRef,
  useContext,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from '@lynx-js/react';

import { FormFieldContext } from '../formContext.js';
import { useConfigProvider } from '../configContext.js';
import { normalizePickerColumns, resolvePickerColumns, pickerSelection } from '../pickerModel.js';
import type { PickerColumns, PickerValue } from '../pickerModel.js';

import type { ReactNode, Ref } from '@lynx-js/react';
import { PartStateProvider, controllerPartState } from './state.js';

import type { PickerViewProps, ColumnRef, PickerViewRef } from '../PickerView.js';
function usePickerViewController(
  {
    value,
    columns,
    cascade = false,
    itemHeight = 44,
    visibleItemCount = 6,
    valueKey,
    labelKey,
    childrenKey,
    immediateChange = false,
    disabled: disabledProp,
    loading = false,
    onChange,
    onPickStart,
    onPickEnd,
    className = '',
    style,
  }: PickerViewProps,
  ref: Ref<PickerViewRef>,
) {
  const { environment } = useConfigProvider();
  const field = useContext(FormFieldContext),
    disabled = disabledProp ?? field?.disabled ?? false;
  const [inner, setInner] = useState<PickerValue[]>([]),
    [override, setOverride] = useState<{ source: PickerColumns; columns: PickerColumns }>();
  const columnRefs = useRef<(ColumnRef | null)[]>([]),
    current = value ?? inner,
    source = override?.source === columns ? override.columns : columns;
  const row = (Number.isFinite(itemHeight) ? Math.max(1, itemHeight) : 44) * environment.fontScale,
    count = Number.isFinite(visibleItemCount) ? Math.max(1, Math.trunc(visibleItemCount)) : 6;
  const model = useMemo(
    () => ({ columns: source, value: current, cascade, valueKey, labelKey, childrenKey }),
    [source, current, cascade, valueKey, labelKey, childrenKey],
  );
  const selection = useMemo(() => pickerSelection(model), [model]);
  const normalized = useMemo(
    () => normalizePickerColumns(source, { valueKey, labelKey, childrenKey }),
    [source, valueKey, labelKey, childrenKey],
  );
  const data = useMemo(
    () => resolvePickerColumns(normalized, current, cascade),
    [normalized, current, cascade],
  );
  const read = () => {
    const values = data.flatMap((items, index) => {
      const item =
        items[columnRefs.current[index]?.getIndex() ?? selection.selectedIndexes[index]!];
      return item ? [item.value] : [];
    });
    return pickerSelection({ ...model, value: values });
  };
  useImperativeHandle(
    ref,
    () => ({
      getSelected: read,
      getSelectedOptions: () => read().selectedOptions,
      getSelectedValues: () => read().value,
      getSelectedLabels: () => read().selectedLabels,
      getSelectedIndex: () => read().selectedIndexes,
      getColumnsData: () => data,
      getColumnData: (index) => data[index] ?? [],
      getColumnIndex: (index) => read().selectedIndexes[index] ?? -1,
      resetColumns: (next) => setOverride({ source: columns, columns: next }),
    }),
    [model, selection, data, columns],
  );
  const padding = ((count - 1) * row) / 2;
  return {
    className,
    row,
    count,
    style,
    padding,
    data,
    columnRefs,
    selection,
    disabled,
    loading,
    immediateChange,
    onPickStart,
    onPickEnd,
    cascade,
    model,
    value,
    setInner,
    onChange,
  } as const;
}
export type PickerViewRootState = NonNullable<ReturnType<typeof usePickerViewController>>;
export type PickerViewRootProps = PickerViewProps & {
  render: (state: PickerViewRootState) => ReactNode;
};
/** Unstyled state/interaction root. The render callback supplies structure and visuals. */
export const PickerViewRoot = forwardRef<PickerViewRef, PickerViewRootProps>(
  function PickerViewRoot({ render, ...props }, ref) {
    const state = usePickerViewController(props, ref);
    return state == null ? null : (
      <PartStateProvider state={controllerPartState(state)}>{render(state)}</PartStateProvider>
    );
  },
);

export const PickerColumn = createScrollPart('PickerColumn');
export const PickerOptionPart = createViewPart('PickerOptionPart');
export const PickerViewFrame = createViewPart('PickerViewFrame');
export const PickerIndicator = createViewPart('PickerIndicator');
export const PickerColumnsPart = createViewPart('PickerColumnsPart');
export const PickerFade = createViewPart('PickerFade');
export const PickerViewLoading = createViewPart('PickerViewLoading');
