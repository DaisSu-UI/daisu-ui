import { createViewPart, createTextPart } from "./parts.jsx";
import { forwardRef, useEffect, useImperativeHandle } from '@lynx-js/react';
import { useCountDown } from '../useCountDown.js';
import { PartStateProvider, controllerPartState } from "./state.jsx";
function useCountDownController({ time = 0, millisecond = false, autoStart = true, format = 'HH:mm:ss', onChange, onFinish, children, className = '', style, }, ref) {
    const timer = useCountDown({ time, millisecond, onChange, onFinish });
    const reset = () => {
        'background only';
        timer.reset(time);
        if (autoStart)
            timer.start();
    };
    useImperativeHandle(ref, () => ({ start: timer.start, pause: timer.pause, reset }));
    useEffect(reset, [time, autoStart]);
    return { className, style, children, timer, format };
}
/** Unstyled state/interaction root. The render callback supplies structure and visuals. */
export const CountDownRoot = forwardRef(function CountDownRoot({ render, ...props }, ref) {
    const state = useCountDownController(props, ref);
    return state == null ? null : (<PartStateProvider state={controllerPartState(state)}>{render(state)}</PartStateProvider>);
});
export const CountDownFrame = createViewPart('CountDownFrame');
export const CountDownText = createTextPart('CountDownText');
