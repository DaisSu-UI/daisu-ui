import { DatetimePickerViewRoot } from './primitives/DatetimePickerView.js';

import { forwardRef } from '@lynx-js/react';
import type { CSSProperties } from '@lynx-js/types';
import { PickerView } from './PickerView.js';
import type { HapticFeedbackProps } from './haptics.js';

import type { PickerOption } from './pickerModel.js';
import { datetimeModel } from './datetimePickerModel.js';
import type {
  DatetimeColumn,
  DatetimeModelProps,
  DatetimePickerValue,
} from './datetimePickerModel.js';
export type DatetimePickerChange = {
  value: DatetimePickerValue;
  columns: DatetimeColumn[];
  selectedOptions: PickerOption[];
};
export type DatetimePickerViewProps = DatetimeModelProps & HapticFeedbackProps & {
  disabled?: boolean;
  loading?: boolean;
  itemHeight?: number;
  visibleItemCount?: number;
  immediateChange?: boolean;
  onChange?: (event: DatetimePickerChange) => void;
  onPickStart?: () => void;
  onPickEnd?: () => void;
  className?: string;
  style?: CSSProperties;
};
export type DatetimePickerViewRef = {
  getSelected: () => DatetimePickerChange;
  getSelectedOptions: () => PickerOption[];
  correctValue: (value: DatetimePickerValue) => DatetimePickerValue;
  getOriginColumns: () => DatetimeColumn[];
};
export const DatetimePickerView = forwardRef<DatetimePickerViewRef, DatetimePickerViewProps>(
  function DatetimePickerView(props, ref) {
    return (
      <DatetimePickerViewRoot
        {...props}
        ref={ref}
        render={({ picker, data, props, modelProps, setInner, callback, event }) => (
          <PickerView
            ref={picker}
            columns={data.columns}
            value={data.values}
            disabled={props.disabled}
            loading={props.loading}
            itemHeight={props.itemHeight}
            visibleItemCount={props.visibleItemCount}
            immediateChange={props.immediateChange}
            enableHapticFeedback={props.enableHapticFeedback}
            hapticFeedbackType={props.hapticFeedbackType}
            onPickStart={props.onPickStart}
            onPickEnd={props.onPickEnd}
            className={`ui-datetime-picker-view ${props.className ?? ''}`}
            style={props.style}
            onChange={(selection) => {
              'background only';
              const next = datetimeModel(modelProps, selection.value);
              if (props.value === undefined) setInner(next.value);
              callback.current?.(event(next));
            }}
          />
        )}
      />
    );
  },
);
