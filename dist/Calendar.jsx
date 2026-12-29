import { CalendarShortcuts, CalendarRange, CalendarRangeItem, CalendarRangeEllipsis, CalendarRangeLine, CalendarRangeSeparator, CalendarConfirm, CalendarConfirmLine, CalendarConfirmButton, } from "./primitives/Calendar.jsx";
import { CalendarRoot } from "./primitives/Calendar.jsx";
import { forwardRef } from '@lynx-js/react';
import { ActionSheet } from "./ActionSheet.jsx";
import { Button } from "./Button.jsx";
import { Tabs } from "./Tabs.jsx";
import { Tag } from "./Tag.jsx";
import { CalendarView } from "./CalendarView.jsx";
import { calendarComplete } from './calendarModel.js';
export { CalendarView } from "./CalendarView.jsx";
export const Calendar = forwardRef(function Calendar(props, ref) {
    const { backdropBlur } = props;
    return (<CalendarRoot {...props} ref={ref} render={({ show, close, title, className, style, duration, closeOnClickModal, rootPortal, safeAreaInsetBottom, safeAreaBottom, zIndex, showTypeSwitch, types, localeText, activeType, opened, disabled, busy, selectedType, setActiveType, setShortcut, shortcuts, shortcut, chooseShortcut, range, endpoints, ellipsis, innerDisplayFormat, ready, source, props, view, draft, viewClassName, update, showConfirm, confirmLeft, confirmText, confirm, confirmRight, }) => (<ActionSheet show={show} onClose={() => close(true)} title={title} titleClassName="ui-calendar-header" className={`ui-calendar ${className}`} style={style} duration={duration} closeOnClickModal={closeOnClickModal} backdropBlur={backdropBlur} rootPortal={rootPortal} safeAreaInsetBottom={safeAreaInsetBottom} safeAreaBottom={safeAreaBottom} zIndex={zIndex}>
          {showTypeSwitch ? (<Tabs className="ui-calendar-tabs" items={types.map((name, index) => ({
                    name,
                    title: [
                        localeText('calendar.dayTab'),
                        localeText('calendar.weekTab'),
                        localeText('calendar.monthTab'),
                    ][index],
                }))} value={activeType} onChange={(next) => {
                    'background only';
                    if (!opened.current || disabled || busy)
                        return;
                    selectedType.current = next;
                    setActiveType(next);
                    setShortcut(-1);
                }}/>) : null}
          {shortcuts.length ? (<CalendarShortcuts className="ui-calendar-shortcuts">
              {shortcuts.map((item, index) => (<Tag key={index} type={shortcut === index ? 'primary' : 'default'} variant={shortcut === index ? 'dark' : 'light'} label={item.text} onTap={() => {
                        'background only';
                        void chooseShortcut(item, index);
                    }}/>))}
            </CalendarShortcuts>) : null}
          {range ? (<CalendarRange className="ui-calendar-range">
              {['start', 'end']
                    .map((endpoint, index) => (<CalendarRangeItem key={endpoint} className={`ui-calendar-range-item ${endpoints[index] == null ? 'ui-calendar-range-placeholder' : ''}`}>
                    <CalendarRangeEllipsis className={ellipsis ? 'ui-calendar-range-ellipsis' : ''}>
                      {innerDisplayFormat(endpoints[index] ?? null, endpoint, activeType)}
                    </CalendarRangeEllipsis>
                    <CalendarRangeLine className="ui-calendar-range-line"/>
                  </CalendarRangeItem>))
                    .flatMap((item, index) => index
                    ? [
                        <CalendarRangeSeparator key="separator" className="ui-calendar-range-separator"/>,
                        item,
                    ]
                    : [item])}
            </CalendarRange>) : null}
          {ready && (!show || ready === source) ? (<CalendarView {...props} ref={view} value={draft} type={activeType} disabled={disabled || busy || !show} className={viewClassName} onChange={({ value }) => update(value)}/>) : null}
          {showConfirm ? (<CalendarConfirm className="ui-calendar-confirm">
              <CalendarConfirmLine className="ui-calendar-confirm-line"/>
              {confirmLeft}
              <CalendarConfirmButton className="ui-calendar-confirm-button">
                <Button size="large" round={false} label={confirmText} disabled={disabled || !calendarComplete(draft, activeType)} loading={busy} onTap={() => {
                    'background only';
                    void confirm();
                }}/>
              </CalendarConfirmButton>
              {confirmRight}
            </CalendarConfirm>) : null}
        </ActionSheet>)}/>);
});
