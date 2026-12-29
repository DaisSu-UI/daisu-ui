import { DatetimePickerViewRoot } from "./primitives/DatetimePickerView.jsx";
import { forwardRef } from '@lynx-js/react';
import { PickerView } from "./PickerView.jsx";
import { datetimeModel } from './datetimePickerModel.js';
export const DatetimePickerView = forwardRef(function DatetimePickerView(props, ref) {
    return (<DatetimePickerViewRoot {...props} ref={ref} render={({ picker, data, props, modelProps, setInner, callback, event }) => (<PickerView ref={picker} columns={data.columns} value={data.values} disabled={props.disabled} loading={props.loading} itemHeight={props.itemHeight} visibleItemCount={props.visibleItemCount} immediateChange={props.immediateChange} enableHapticFeedback={props.enableHapticFeedback} hapticFeedbackType={props.hapticFeedbackType} onPickStart={props.onPickStart} onPickEnd={props.onPickEnd} className={`ui-datetime-picker-view ${props.className ?? ''}`} style={props.style} onChange={(selection) => {
                'background only';
                const next = datetimeModel(modelProps, selection.value);
                if (props.value === undefined)
                    setInner(next.value);
                callback.current?.(event(next));
            }}/>)}/>);
});
