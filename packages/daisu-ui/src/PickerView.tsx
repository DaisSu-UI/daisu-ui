import {
  PickerColumn,
  PickerOptionPart,
  PickerViewFrame,
  PickerIndicator,
  PickerColumnsPart,
  PickerFade,
  PickerViewLoading,
} from './primitives/PickerView.js';
import { PickerViewRoot } from './primitives/PickerView.js';

import { forwardRef, useEffect, useImperativeHandle, useRef } from '@lynx-js/react';
import type { CSSProperties, NodesRef } from '@lynx-js/types';
import { Loading } from './Loading.js';
import { useHapticFeedback } from './useHapticFeedback.js';
import type { HapticFeedbackProps } from './haptics.js';

import { nearestPickerIndex, pickerSelection } from './pickerModel.js';
import type {
  PickerChange,
  PickerColumns,
  PickerFieldNames,
  PickerOption,
  PickerValue,
} from './pickerModel.js';

export type PickerViewProps = PickerFieldNames & HapticFeedbackProps & {
  value?: readonly PickerValue[];
  columns: PickerColumns;
  cascade?: boolean;
  itemHeight?: number;
  visibleItemCount?: number;
  immediateChange?: boolean;
  disabled?: boolean;
  loading?: boolean;
  onChange?: (event: PickerChange) => void;
  onPickStart?: () => void;
  onPickEnd?: () => void;
  className?: string;
  style?: CSSProperties;
};
export type ColumnRef = { getIndex: () => number };
const Column = forwardRef<
  ColumnRef,
  {
    items: readonly PickerOption[];
    index: number;
    row: number;
    count: number;
    disabled: boolean;
    immediate: boolean;
    onSelect: (index: number) => void;
    onStep?: () => void;
    onStart?: () => void;
    onEnd?: () => void;
  }
>(function Column(
  { items, index, row, count, disabled, immediate, onSelect, onStep, onStart, onEnd },
  handle,
) {
  const node = useRef<NodesRef>(null),
    timer = useRef<ReturnType<typeof setTimeout>>(),
    offset = useRef(Math.max(0, index) * row);
  const dragging = useRef(false),
    moving = useRef(false),
    target = useRef<number | null>(null),
    selected = useRef(index),
    feedbackIndex = useRef(index),
    userScroll = useRef(false);
  const scrollTo = (next: number, smooth: boolean) => {
    'background only';
    target.current = next * row;
    offset.current = next * row;
    node.current?.invoke({ method: 'scrollTo', params: { offset: next * row, smooth } }).exec();
  };
  useEffect(() => {
    clearTimeout(timer.current);
    dragging.current = false;
    moving.current = false;
    selected.current = index;
    feedbackIndex.current = index;
    userScroll.current = false;
    scrollTo(Math.max(0, index), false);
    return () => clearTimeout(timer.current);
  }, [items, row, disabled]);
  useEffect(() => {
    if (selected.current !== index) {
      selected.current = index;
      feedbackIndex.current = index;
      userScroll.current = false;
      scrollTo(Math.max(0, index), false);
    }
  }, [index]);
  useImperativeHandle(
    handle,
    () => ({ getIndex: () => nearestPickerIndex(items, offset.current / row) }),
    [items, row],
  );
  // A separate cursor keeps tactile steps independent from settled value changes.
  const reportStep = (next: number) => {
    'background only';
    if (next < 0 || !items[next] || items[next]!.disabled || feedbackIndex.current === next) return;
    feedbackIndex.current = next;
    onStep?.();
  };
  const end = () => {
    'background only';
    userScroll.current = false;
    if (moving.current) {
      moving.current = false;
      onEnd?.();
    }
  };
  const settle = (smooth = true) => {
    'background only';
    clearTimeout(timer.current);
    if (disabled) return;
    const next = nearestPickerIndex(items, offset.current / row);
    if (next >= 0) {
      if (userScroll.current) reportStep(next);
      scrollTo(next, smooth);
      if (selected.current !== next) {
        selected.current = next;
        onSelect(next);
      }
    }
    end();
  };
  return (
    <PickerColumn
      style={{ zIndex: 0 }}
      ref={node}
      className="ui-picker-column"
      scroll-orientation="vertical"
      scroll-bar-enable={false}
      enable-scroll={!disabled}
      bounces={false}
      enable-nested-scroll
      force-can-scroll
      initial-scroll-offset={Math.max(0, index) * row}
      bindtouchstart={() => {
        'background only';
        if (disabled) return;
        clearTimeout(timer.current);
        target.current = null;
        dragging.current = true;
        userScroll.current = true;
        feedbackIndex.current = nearestPickerIndex(items, offset.current / row);
      }}
      bindtouchend={() => {
        'background only';
        dragging.current = false;
        if (immediate) settle(false);
        else timer.current = setTimeout(() => settle(), 160);
      }}
      bindtouchcancel={() => {
        'background only';
        dragging.current = false;
        userScroll.current = false;
        settle(false);
      }}
      bindscroll={(event) => {
        'background only';
        if (disabled) return;
        offset.current = event.detail.scrollTop;
        if (target.current !== null) {
          if (Math.abs(offset.current - target.current) < 0.5) target.current = null;
          return;
        }
        if (userScroll.current && Number.isFinite(offset.current)) {
          // Disabled rows are silent; rapid jumps report only the current step, never a replay queue.
          reportStep(Math.max(0, Math.min(items.length - 1, Math.round(offset.current / row))));
        }
        if (!moving.current) {
          moving.current = true;
          onStart?.();
        }
        clearTimeout(timer.current);
        if (!dragging.current) timer.current = setTimeout(() => settle(), 160);
      }}
      bindscrollend={() => {
        'background only';
        if (target.current !== null) {
          target.current = null;
          return;
        }
        if (!dragging.current) settle();
      }}
    >
      <view
        style={{
          paddingTop: `${((count - 1) * row) / 2}px`,
          paddingBottom: `${((count - 1) * row) / 2}px`,
        }}
      >
        {items.map((item, i) => (
          <PickerOptionPart
            key={`${typeof item.value}:${item.value}:${i}`}
            className={`ui-picker-option ${i === index ? 'ui-picker-option-selected' : ''} ${item.disabled ? 'ui-picker-option-disabled' : ''}`}
            style={{ height: `${row}px` }}
            bindtap={() => {
              'background only';
              if (disabled || item.disabled) return;
              clearTimeout(timer.current);
              reportStep(i);
              selected.current = i;
              scrollTo(i, true);
              if (i !== index) onSelect(i);
              end();
            }}
          >
            <text text-maxline="1">{item.label}</text>
          </PickerOptionPart>
        ))}
      </view>
    </PickerColumn>
  );
});
export type PickerViewRef = {
  getSelected: () => PickerChange;
  getSelectedOptions: () => PickerOption[];
  getSelectedValues: () => PickerValue[];
  getSelectedLabels: () => string[];
  getSelectedIndex: () => number[];
  getColumnsData: () => readonly (readonly PickerOption[])[];
  getColumnData: (index: number) => readonly PickerOption[];
  getColumnIndex: (index: number) => number;
  resetColumns: (columns: PickerColumns) => void;
};
export const PickerView = forwardRef<PickerViewRef, PickerViewProps>(
  function PickerView(props, ref) {
    const feedback = useHapticFeedback({ enabled: props.enableHapticFeedback });
    return (
      <PickerViewRoot
        {...props}
        ref={ref}
        render={({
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
        }) => (
          <PickerViewFrame
            className={`ui-picker-view ${className}`}
            style={{ height: `${row * count}px`, ...style }}
          >
            <PickerIndicator
              className="ui-picker-indicator"
              user-interaction-enabled={false} native-interaction-enabled={false}
              style={{ top: `${padding}px`, height: `${row}px` }}
              pointer-events="none"
            />
            <PickerColumnsPart className="ui-picker-columns">
              {data.map((items, column) => (
                <Column
                  key={column}
                  ref={(node) => {
                    columnRefs.current[column] = node;
                  }}
                  items={items}
                  index={selection.selectedIndexes[column] ?? -1}
                  row={row}
                  count={count}
                  disabled={disabled || loading}
                  immediate={immediateChange}
                  onStart={onPickStart}
                  onEnd={onPickEnd}
                  onStep={() => {
                    'background only';
                    void feedback(props.hapticFeedbackType ?? 'selection');
                  }}
                  onSelect={(index) => {
                    'background only';
                    const next = [...selection.value];
                    next[column] = items[index]!.value;
                    if (cascade) next.splice(column + 1);
                    const result = pickerSelection(
                      { ...model, value: next },
                      data.length === 1 ? index : column,
                    );
                    if (value === undefined) setInner(result.value);
                    onChange?.(result);
                  }}
                />
              ))}
            </PickerColumnsPart>
            <PickerFade
              className="ui-picker-fade ui-picker-fade-top"
              user-interaction-enabled={false} native-interaction-enabled={false}
              style={{ height: `${padding}px` }}
              pointer-events="none"
            />
            <PickerFade
              className="ui-picker-fade ui-picker-fade-bottom"
              user-interaction-enabled={false} native-interaction-enabled={false}
              style={{ height: `${padding}px` }}
              pointer-events="none"
            />
            {loading ? (
              <PickerViewLoading className="ui-picker-view-loading">
                <Loading />
              </PickerViewLoading>
            ) : null}
          </PickerViewFrame>
        )}
      />
    );
  },
);
