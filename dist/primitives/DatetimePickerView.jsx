import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState, } from '@lynx-js/react';
import { datetimeModel } from '../datetimePickerModel.js';
import { PartStateProvider, controllerPartState } from "./state.jsx";
function useDatetimePickerViewController(props, ref) {
    const [inner, setInner] = useState(''), value = props.value ?? inner;
    const { type, minDate, maxDate, minHour, maxHour, minMinute, maxMinute, minSecond, maxSecond, useSecond, boundaryMinDate, boundaryMaxDate, formatter, filter, columnFormatter, } = props;
    const modelProps = useMemo(() => ({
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
    }), [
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
    ]);
    const data = useMemo(() => datetimeModel(modelProps), [modelProps]), picker = useRef(null), callback = useRef(props.onChange);
    callback.current = props.onChange;
    const event = (model) => ({
        value: model.value,
        columns: model.origin,
        selectedOptions: model.selectedOptions,
    });
    useEffect(() => {
        if (value !== data.value) {
            if (props.value === undefined)
                setInner(data.value);
            callback.current?.(event(data));
        }
    }, [value, data, props.value]);
    const read = () => {
        'background only';
        return datetimeModel(modelProps, picker.current?.getSelectedValues());
    };
    useImperativeHandle(ref, () => ({
        getSelected: () => {
            'background only';
            return event(read());
        },
        getSelectedOptions: () => {
            'background only';
            return read().selectedOptions;
        },
        correctValue: (next) => datetimeModel({ ...modelProps, value: next }).value,
        getOriginColumns: () => data.origin.map((column) => ({ ...column, values: [...column.values] })),
    }), [modelProps, data]);
    return { picker, data, props, modelProps, setInner, callback, event };
}
/** Unstyled state/interaction root. The render callback supplies structure and visuals. */
export const DatetimePickerViewRoot = forwardRef(function DatetimePickerViewRoot({ render, ...props }, ref) {
    const state = useDatetimePickerViewController(props, ref);
    return state == null ? null : (<PartStateProvider state={controllerPartState(state)}>{render(state)}</PartStateProvider>);
});
