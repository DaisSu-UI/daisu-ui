import type { HapticFeedbackProps } from './haptics.js';
import {
  CalendarControl,
  CalendarViewFrame,
  CalendarControls,
  CalendarControlSide,
  CalendarWeekdays,
  CalendarPanelTitle,
  CalendarScrollViewport,
  CalendarScroll,
  CalendarScrollContent,
  CalendarTime,
  CalendarTimeLabel,
  CalendarTimePicker,
} from './primitives/CalendarView.js';
import { CalendarViewRoot } from './primitives/CalendarView.js';
import type { CalendarViewRootState } from './primitives/CalendarView.js';

import { forwardRef } from '@lynx-js/react';
import type { CSSProperties } from '@lynx-js/types';
import { Icon } from './Icon.js';
import { localeDate } from './locale.js';
import type { UiMessageKey } from './locale.js';
import { CalendarMonth } from './CalendarMonth.js';
import { DatetimePickerView } from './DatetimePickerView.js';

import type { DatetimeFilter } from './datetimePickerModel.js';

import { Toast } from './Toast.js';

import { calendarMidnight } from './calendarModel.js';
import type {
  CalendarDayItem,
  CalendarModelProps,
  CalendarSwitchMode,
  CalendarValue,
} from './calendarModel.js';
export type CalendarViewProps = HapticFeedbackProps & CalendarModelProps & {
  value?: CalendarValue;
  disabled?: boolean;
  panelHeight?: number;
  showPanelTitle?: boolean;
  switchMode?: CalendarSwitchMode;
  rangePrompt?: string;
  formatter?: (day: CalendarDayItem) => Partial<CalendarDayItem>;
  onChange?: (event: { value: CalendarValue }) => void;
  onOverRange?: () => void;
  timeFilter?: DatetimeFilter;
  timeItemHeight?: number;
  timeVisibleItemCount?: number;
  hideSecond?: boolean;
  immediateChange?: boolean;
  onPickStart?: () => void;
  onPickEnd?: () => void;
  className?: string;
  style?: CSSProperties;
};
export type CalendarViewRef = { scrollIntoView: () => void; getSelected: () => CalendarValue };
export const CalendarView = forwardRef<CalendarViewRef, CalendarViewProps>(
  function CalendarView(props, ref) {
    return (
      <CalendarViewRoot
        {...props}
        ref={ref}
        render={(state) => <CalendarViewVisual {...state} />}
      />
    );
  },
);
function CalendarViewVisual({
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
}: CalendarViewRootState) {
  const control = (amount: number, years = false) => (
    <CalendarControl
      className={`ui-calendar-control ${canMove(amount, years) ? '' : 'ui-calendar-control-disabled'}`}
      bindtap={() => {
        'background only';
        if (!disabled && canMove(amount, years)) {
          setDisplay(moveTarget(amount, years));
          scrollTo(0);
        }
      }}
      accessibility-element
      accessibility-traits="button"
      accessibility-label={localeText(
        years || monthly
          ? amount < 0
            ? 'calendar.prevYear'
            : 'calendar.nextYear'
          : amount < 0
            ? 'calendar.prevMonth'
            : 'calendar.nextMonth',
      )}
    >
      <Icon
        name={years ? (amount < 0 ? 'double-left' : 'double-right') : amount < 0 ? 'left' : 'right'}
        size={20}
      />
    </CalendarControl>
  );
  return (
    <CalendarViewFrame
      className={`ui-calendar-view ${monthly ? 'ui-calendar-view-months' : ''} ${className}`}
      style={style}
    >
      {switching ? (
        <CalendarControls className="ui-calendar-controls">
          <CalendarControlSide className="ui-calendar-control-side">
            {!monthly && switchMode === 'year-month' ? control(-1, true) : null}
            {control(-1)}
          </CalendarControlSide>
          <text>{localeDate(locale, titleDate, monthly ? 'year' : 'month')}</text>
          <CalendarControlSide className="ui-calendar-control-side">
            {control(1)}
            {!monthly && switchMode === 'year-month' ? control(1, true) : null}
          </CalendarControlSide>
        </CalendarControls>
      ) : null}
      {!monthly ? (
        <CalendarWeekdays className="ui-calendar-weekdays">
          {Array.from({ length: 7 }, (_, i) => (
            <text key={i}>{localeText(`calendar.weekday${(i + first) % 7}` as UiMessageKey)}</text>
          ))}
        </CalendarWeekdays>
      ) : null}
      {!switching && showPanelTitle ? (
        <CalendarPanelTitle className="ui-calendar-panel-title">
          {localeDate(locale, titleDate, monthly ? 'year' : 'month')}
        </CalendarPanelTitle>
      ) : null}
      <CalendarScrollViewport
        className="ui-calendar-scroll-viewport"
        style={{ height: `${scrollHeight}px` }}
        bindlayoutchange={(event) => {
          'background only';
          layoutReady('viewport', event.detail.width, event.detail.height);
        }}
      >
        <CalendarScroll
          ref={scroll}
          className="ui-calendar-scroll"
          scroll-orientation="vertical"
          scroll-bar-enable={false}
          initial-scroll-offset={initialOffset}
          enable-nested-scroll
          force-can-scroll
          style={{ zIndex: 0, height: `${scrollHeight}px` }}
          bindscroll={(event) => {
            'background only';
            if (!switching) updateWindow(event.detail.scrollTop);
          }}
        >
          <CalendarScrollContent
            className="ui-calendar-scroll-content"
            flatten={false}
            style={{ height: `${total}px` }}
            bindlayoutchange={(event) => {
              'background only';
              layoutReady('content', event.detail.width, event.detail.height);
            }}
          >
            {visible.map((panel) => (
              <CalendarMonth
                key={panel.date}
                panel={panel}
                type={type}
                first={first}
                model={model}
                bounds={bounds}
                current={current ?? null}
                disabled={disabled}
                formatter={formatter}
                onPick={choose}
                startRow={
                  switching || panels.length === 1
                    ? 0
                    : Math.max(
                        0,
                        Math.floor((offset - 128 * fontScale - panel.offset - (panel.title ? 40 * fontScale : 0)) / (64 * fontScale)),
                      )
                }
                endRow={
                  switching || panels.length === 1
                    ? panel.rows - 1
                    : Math.min(
                        panel.rows - 1,
                        Math.floor(
                          (offset + scrollHeight + 192 * fontScale - panel.offset - (panel.title ? 40 * fontScale : 0)) /
                            (64 * fontScale),
                        ),
                      )
                }
              />
            ))}
          </CalendarScrollContent>
        </CalendarScroll>
      </CalendarScrollViewport>
      {showTime ? (
        <CalendarTime className="ui-calendar-time">
          {type === 'datetimerange' ? (
            <CalendarTimeLabel className="ui-calendar-time-label">
              <text>{timeIndex === 0 ? localeText('common.start') : localeText('common.end')}</text>
            </CalendarTimeLabel>
          ) : null}
          <CalendarTimePicker className="ui-calendar-time-picker">
            <DatetimePickerView
              enableHapticFeedback={false}
              key={`${timeIndex}:${calendarMidnight(activeTime!)}`}
              ref={time}
              type="time"
              value={timeString(activeTime!)}
              useSecond={!hideSecond}
              itemHeight={timeItemHeight}
              visibleItemCount={timeVisibleItemCount}
              filter={timeFilter}
              formatter={unitLabel}
              disabled={disabled}
              immediateChange={immediateChange}
              onPickStart={onPickStart}
              onPickEnd={onPickEnd}
              boundaryMinDate={Number.isFinite(timeMin) ? timeMin : undefined}
              boundaryMaxDate={Number.isFinite(timeMax) ? timeMax : undefined}
              onChange={({ value }) => {
                'background only';
                if (typeof value === 'string' && value) emit(combineTime(value));
              }}
            />
          </CalendarTimePicker>
        </CalendarTime>
      ) : null}
      <Toast {...toast.props} />
    </CalendarViewFrame>
  );
}
