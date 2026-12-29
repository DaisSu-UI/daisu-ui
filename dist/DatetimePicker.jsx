import { useMotionDuration } from './configContext.js';
import { DatetimePickerToolbar, DatetimePickerCancel, DatetimePickerTitle, DatetimePickerConfirm, DatetimePickerRange, DatetimePickerRangeItem, DatetimePickerRangeLine, DatetimePickerRangeSeparator, } from "./primitives/DatetimePicker.jsx";
import { DatetimePickerRoot } from "./primitives/DatetimePicker.jsx";
import { forwardRef } from '@lynx-js/react';
import { Popup } from "./Popup.jsx";
import { Loading } from "./Loading.jsx";
import { DatetimePickerView } from "./DatetimePickerView.jsx";
import { datetimeLabel, datetimeModel } from './datetimePickerModel.js';
export { DatetimePickerView } from "./DatetimePickerView.jsx";
const DatetimePickerImpl = forwardRef(function DatetimePicker(props, ref) {
    const { duration, backdropBlur, ...pickerProps } = props;
    const defaultDuration = useMotionDuration('datetimePicker');
    return (<DatetimePickerRoot {...pickerProps} ref={ref} render={({ show, cancel, closeOnClickModal, rootPortal, safeAreaInsetBottom, safeAreaBottom, zIndex, className, style, cancelButtonText, title, confirm, confirmButtonText, busy, range, values, tab, disabled, props, capture, active, setTab, onToggle, displayFormatTabLabel, modelProps, type, useSecond, ready, snapshot, viewProps, view, selected, viewClassName, update, }) => (<Popup show={show} onClose={cancel} position="bottom" duration={duration ?? defaultDuration} round lockScroll={false} closeOnClickModal={closeOnClickModal} backdropBlur={backdropBlur} rootPortal={rootPortal} safeAreaInsetBottom={safeAreaInsetBottom} safeAreaBottom={safeAreaBottom} zIndex={zIndex} className={`ui-datetime-picker ${className}`} style={style}>
          <DatetimePickerToolbar className="ui-datetime-picker-toolbar">
            <DatetimePickerCancel className="ui-datetime-picker-cancel" bindtap={cancel}>
              {cancelButtonText}
            </DatetimePickerCancel>
            {title ? (<DatetimePickerTitle className="ui-datetime-picker-title">
                {title}
              </DatetimePickerTitle>) : (<view />)}
            <DatetimePickerConfirm className="ui-datetime-picker-confirm" bindtap={() => {
                'background only';
                void confirm();
            }} accessibility-element accessibility-traits="button" accessibility-label={confirmButtonText}>
              {busy ? <Loading size={20}/> : <text>{confirmButtonText}</text>}
            </DatetimePickerConfirm>
          </DatetimePickerToolbar>
          {range ? (<DatetimePickerRange className="ui-datetime-picker-range">
              {values
                    .map((value, index) => (<DatetimePickerRangeItem key={index} className={`ui-datetime-picker-range-item ${tab === index ? 'ui-datetime-picker-range-active' : ''}`} bindtap={() => {
                        'background only';
                        if (busy || disabled || props.loading || index === tab)
                            return;
                        const next = capture();
                        active.current = index;
                        setTab(index);
                        if (Array.isArray(next))
                            onToggle?.(next[index]);
                    }}>
                    <text>
                      {displayFormatTabLabel
                        ? displayFormatTabLabel(datetimeModel({ ...modelProps, value }).selectedOptions)
                        : datetimeLabel(value, type, useSecond)}
                    </text>
                    <DatetimePickerRangeLine className="ui-datetime-picker-range-line"/>
                  </DatetimePickerRangeItem>))
                    .flatMap((item, index) => index
                    ? [
                        <DatetimePickerRangeSeparator key="separator" className="ui-datetime-picker-range-separator"/>,
                        item,
                    ]
                    : [item])}
            </DatetimePickerRange>) : null}
          {ready && (!show || ready === snapshot) ? (<DatetimePickerView key={tab} {...props} {...viewProps} ref={view} value={selected} disabled={disabled || busy || !show} className={viewClassName} onChange={({ value }) => update(value)}/>) : null}
        </Popup>)}/>);
});
export const DatetimePicker = DatetimePickerImpl;
