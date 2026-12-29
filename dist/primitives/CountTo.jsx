import { createTextPart, createViewPart } from "./parts.jsx";
import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from '@lynx-js/react';
import { useCountDown } from '../useCountDown.js';
import { countDownTime } from '../countDownModel.js';
import { countToNumber, countToValue, formatCountTo } from '../countToModel.js';
import { PartStateProvider, controllerPartState } from "./state.jsx";
function useCountToController({ startVal = 0, endVal = 2024, duration = 3000, autoStart = true, decimals = 0, decimal = '.', separator = ',', prefix, suffix, useEasing = true, fontSize, color, type = 'default', onMounted, onFinish, children, className = '', style, }, ref) {
    const callbacks = useRef({ onMounted, onFinish });
    callbacks.current = { onMounted, onFinish };
    const [done, setDone] = useState(false), milliseconds = countDownTime(duration);
    const timer = useCountDown({
        time: milliseconds,
        millisecond: true,
        onFinish: () => {
            'background only';
            setDone(true);
            callbacks.current.onFinish?.();
        },
    });
    const reset = () => {
        'background only';
        setDone(false);
        timer.reset(milliseconds);
        if (autoStart)
            timer.start();
    };
    useImperativeHandle(ref, () => ({ start: timer.start, pause: timer.pause, reset }));
    useEffect(reset, [startVal, endVal, duration, autoStart]);
    useEffect(() => {
        callbacks.current.onMounted?.();
    }, []);
    const progress = milliseconds ? 1 - timer.current.total / milliseconds : done ? 1 : 0, value = countToValue(countToNumber(startVal), countToNumber(endVal), progress, useEasing), formatted = formatCountTo(value, decimals, decimal, separator);
    return {
        type,
        className,
        color,
        fontSize,
        style,
        prefix,
        children,
        value,
        formatted,
        suffix,
    };
}
/** Unstyled state/interaction root. The render callback supplies structure and visuals. */
export const CountToRoot = forwardRef(function CountToRoot({ render, ...props }, ref) {
    const state = useCountToController(props, ref);
    return state == null ? null : (<PartStateProvider state={controllerPartState(state)}>{render(state)}</PartStateProvider>);
});
export const CountToAffix = createTextPart('CountToAffix');
export const CountToFrame = createViewPart('CountToFrame');
export const CountToValue = createTextPart('CountToValue');
