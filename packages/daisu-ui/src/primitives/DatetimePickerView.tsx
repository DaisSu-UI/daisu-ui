import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from '@lynx-js/react';

import type { PickerViewRef } from '../PickerView.js';

import { datetimeModel } from '../datetimePickerModel.js';
import type { DatetimePickerValue } from '../datetimePickerModel.js';

import type { ReactNode, Ref } from '@lynx-js/react';
import { PartStateProvider, controllerPartState } from './state.js';

import type {
  DatetimePickerViewProps,
  DatetimePickerChange,
  DatetimePickerViewRef,
} from '../DatetimePickerView.js';
function useDatetimePickerViewController(
  props: DatetimePickerViewProps,
  ref: Ref<DatetimePickerViewRef>,
) {
  const [inner, setInner] = useState<DatetimePickerValue>(''),
    value = props.value ?? inner;
  const {
    type,
    minDate,
    maxDate,
    minHour,
    maxHour,
    minMinute,
    maxMinute,
    minSecond,
    maxSecond,
    useSecond,
    boundaryMinDate,
    boundaryMaxDate,
    formatter,
    filter,
    columnFormatter,
  } = props;
  const modelProps = useMemo(
    () => ({
      value,
      type,
      minDate,
      maxDate,
      minHour,
      maxHour,
      minMinute,
      maxMinute,
      minSecond,
      maxSecond,
      useSecond,
      boundaryMinDate,
      boundaryMaxDate,
      formatter,
      filter,
      columnFormatter,
    }),
    [
      value,
      type,
      minDate,
      maxDate,
      minHour,
      maxHour,
      minMinute,
      maxMinute,
      minSecond,
      maxSecond,
      useSecond,
      boundaryMinDate,
      boundaryMaxDate,
      formatter,
      filter,
      columnFormatter,
    ],
  );
  const data = useMemo(() => datetimeModel(modelProps), [modelProps]),
    picker = useRef<PickerViewRef>(null),
    callback = useRef(props.onChange);
  callback.current = props.onChange;
  const event = (model: ReturnType<typeof datetimeModel>): DatetimePickerChange => ({
    value: model.value,
    columns: model.origin,
    selectedOptions: model.selectedOptions,
  });
  useEffect(() => {
    if (value !== data.value) {
      if (props.value === undefined) setInner(data.value);
      callback.current?.(event(data));
    }
  }, [value, data, props.value]);
  const read = () => {
    'background only';
    return datetimeModel(modelProps, picker.current?.getSelectedValues());
  };
  useImperativeHandle(
    ref,
    () => ({
      getSelected: () => {
        'background only';
        return event(read());
      },
      getSelectedOptions: () => {
        'background only';
        return read().selectedOptions;
      },
      correctValue: (next) => datetimeModel({ ...modelProps, value: next }).value,
      getOriginColumns: () =>
        data.origin.map((column) => ({ ...column, values: [...column.values] })),
    }),
    [modelProps, data],
  );
  return { picker, data, props, modelProps, setInner, callback, event } as const;
}
export type DatetimePickerViewRootState = NonNullable<
  ReturnType<typeof useDatetimePickerViewController>
>;
export type DatetimePickerViewRootProps = DatetimePickerViewProps & {
  render: (state: DatetimePickerViewRootState) => ReactNode;
};
/** Unstyled state/interaction root. The render callback supplies structure and visuals. */
export const DatetimePickerViewRoot = forwardRef<
  DatetimePickerViewRef,
  DatetimePickerViewRootProps
>(function DatetimePickerViewRoot({ render, ...props }, ref) {
  const state = useDatetimePickerViewController(props, ref);
  return state == null ? null : (
    <PartStateProvider state={controllerPartState(state)}>{render(state)}</PartStateProvider>
  );
});
