import { useMotionDuration } from './configContext.js';
import {
  DatetimePickerToolbar,
  DatetimePickerCancel,
  DatetimePickerTitle,
  DatetimePickerConfirm,
  DatetimePickerRange,
  DatetimePickerRangeItem,
  DatetimePickerRangeLine,
  DatetimePickerRangeSeparator,
} from './primitives/DatetimePicker.js';
import { DatetimePickerRoot } from './primitives/DatetimePicker.js';

import { forwardRef } from '@lynx-js/react';
import type { ReactNode, Ref } from '@lynx-js/react';
import { Popup } from './Popup.js';
import { Loading } from './Loading.js';

import { DatetimePickerView } from './DatetimePickerView.js';
import type { DatetimePickerViewProps, DatetimePickerViewRef } from './DatetimePickerView.js';
import { datetimeLabel, datetimeModel } from './datetimePickerModel.js';
import type { DatetimePickerType, DatetimePickerValue } from './datetimePickerModel.js';
import type { PickerOption } from './pickerModel.js';
export { DatetimePickerView } from './DatetimePickerView.js';
export type {
  DatetimePickerViewProps,
  DatetimePickerViewRef,
  DatetimePickerChange,
} from './DatetimePickerView.js';
export type {
  DatetimePickerType,
  DatetimePickerValue,
  DatetimeColumn,
  DatetimeColumnType,
  DatetimeFilterParams,
} from './datetimePickerModel.js';
export type DatetimePickerModelValue = DatetimePickerValue | readonly DatetimePickerValue[];
type Result<V> = V extends readonly DatetimePickerValue[]
  ? DatetimePickerValue[]
  : DatetimePickerValue;
export type DatetimePickerRef = { open: () => void; close: () => void };
export type DatetimePickerProps<V extends DatetimePickerModelValue = DatetimePickerValue> = Omit<
  DatetimePickerViewProps,
  'value' | 'onChange'
> & {
  value?: V;
  visible?: boolean;
  onVisibleChange?: (visible: boolean) => void;
  title?: string;
  cancelButtonText?: string;
  confirmButtonText?: string;
  beforeConfirm?: (value: Result<V>) => boolean | Promise<boolean>;
  onConfirm?: (event: { value: Result<V> }) => void;
  onChange?: (event: { value: Result<V> }) => void;
  onPickChange?: (event: { value: Result<V> }) => void;
  onToggle?: (value: DatetimePickerValue) => void;
  onCancel?: () => void;
  onClose?: () => void;
  onOpen?: () => void;
  displayFormatTabLabel?: (items: PickerOption[]) => string;
  /** 弹层出入场时长，单位为毫秒。 */
  duration?: number;
  closeOnClickModal?: boolean;
  /** 蒙层后方的模糊半径（px），默认 0。 */
  backdropBlur?: number;
  rootPortal?: boolean;
  safeAreaInsetBottom?: boolean;
  safeAreaBottom?: number;
  zIndex?: number;
  viewClassName?: string;
};
const DatetimePickerImpl = forwardRef<
  DatetimePickerRef,
  DatetimePickerProps<DatetimePickerModelValue>
>(function DatetimePicker(props: DatetimePickerProps<DatetimePickerModelValue>, ref) {
  const { duration, backdropBlur, ...pickerProps } = props;
  const defaultDuration = useMotionDuration('datetimePicker');
  return (
    <DatetimePickerRoot
      {...pickerProps}
      ref={ref}
      render={({
        show,
        cancel,
        closeOnClickModal,
        rootPortal,
        safeAreaInsetBottom,
        safeAreaBottom,
        zIndex,
        className,
        style,
        cancelButtonText,
        title,
        confirm,
        confirmButtonText,
        busy,
        range,
        values,
        tab,
        disabled,
        props,
        capture,
        active,
        setTab,
        onToggle,
        displayFormatTabLabel,
        modelProps,
        type,
        useSecond,
        ready,
        snapshot,
        viewProps,
        view,
        selected,
        viewClassName,
        update,
      }) => (
        <Popup
          show={show}
          onClose={cancel}
          position="bottom"
          duration={duration ?? defaultDuration}
          round
          lockScroll={false}
          closeOnClickModal={closeOnClickModal}
          backdropBlur={backdropBlur}
          rootPortal={rootPortal}
          safeAreaInsetBottom={safeAreaInsetBottom}
          safeAreaBottom={safeAreaBottom}
          zIndex={zIndex}
          className={`ui-datetime-picker ${className}`}
          style={style}
        >
          <DatetimePickerToolbar className="ui-datetime-picker-toolbar">
            <DatetimePickerCancel className="ui-datetime-picker-cancel" bindtap={cancel}>
              {cancelButtonText}
            </DatetimePickerCancel>
            {title ? (
              <DatetimePickerTitle className="ui-datetime-picker-title">
                {title}
              </DatetimePickerTitle>
            ) : (
              <view />
            )}
            <DatetimePickerConfirm
              className="ui-datetime-picker-confirm"
              bindtap={() => {
                'background only';
                void confirm();
              }}
              accessibility-element
              accessibility-traits="button"
              accessibility-label={confirmButtonText}
            >
              {busy ? <Loading size={20} /> : <text>{confirmButtonText}</text>}
            </DatetimePickerConfirm>
          </DatetimePickerToolbar>
          {range ? (
            <DatetimePickerRange className="ui-datetime-picker-range">
              {values
                .map((value, index) => (
                  <DatetimePickerRangeItem
                    key={index}
                    className={`ui-datetime-picker-range-item ${tab === index ? 'ui-datetime-picker-range-active' : ''}`}
                    bindtap={() => {
                      'background only';
                      if (busy || disabled || props.loading || index === tab) return;
                      const next = capture();
                      active.current = index;
                      setTab(index);
                      if (Array.isArray(next)) onToggle?.(next[index]!);
                    }}
                  >
                    <text>
                      {displayFormatTabLabel
                        ? displayFormatTabLabel(
                            datetimeModel({ ...modelProps, value }).selectedOptions,
                          )
                        : datetimeLabel(value, type, useSecond)}
                    </text>
                    <DatetimePickerRangeLine className="ui-datetime-picker-range-line" />
                  </DatetimePickerRangeItem>
                ))
                .flatMap((item, index) =>
                  index
                    ? [
                        <DatetimePickerRangeSeparator
                          key="separator"
                          className="ui-datetime-picker-range-separator"
                        />,
                        item,
                      ]
                    : [item],
                )}
            </DatetimePickerRange>
          ) : null}
          {ready && (!show || ready === snapshot) ? (
            <DatetimePickerView
              key={tab}
              {...props}
              {...viewProps}
              ref={view}
              value={selected}
              disabled={disabled || busy || !show}
              className={viewClassName}
              onChange={({ value }) => update(value)}
            />
          ) : null}
        </Popup>
      )}
    />
  );
});
export const DatetimePicker = DatetimePickerImpl as <
  V extends DatetimePickerModelValue = DatetimePickerValue,
>(
  props: DatetimePickerProps<V> & { ref?: Ref<DatetimePickerRef> },
) => ReactNode;
