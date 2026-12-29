import { PartStateProvider, controllerPartState } from "./state.jsx";
import { createViewPart, createTextPart } from "./parts.jsx";
import { useDragEvents } from '../useDragEvents.js';
import { useFrameTask } from '../useFrameTask.js';
import { useLocale } from '../useLocale.js';
import { useHapticFeedback } from '../useHapticFeedback.js';
import { FormFieldContext } from '../formContext.js';
import { useContext, useEffect, useRef, useState } from '@lynx-js/react';
import { moveSliderValue, normalizeSliderValue, sameSliderValue, sliderBounds, } from '../sliderModel.js';
function useSliderController({ value, defaultValue = 0, min: minProp = 0, max: maxProp = 100, step: stepProp = 1, disabled: disabledProp, vertical = false, height = 248, theme = 'default', showExtremes = false, showValue = true, marks, className = '', accessibilityLabel, onChange, onChangeEnd, enableHapticFeedback = true, hapticFeedbackType = 'selection', }) {
    const feedback = useHapticFeedback({ enabled: enableHapticFeedback });
    const { t: localeText } = useLocale();
    accessibilityLabel ??= localeText('slider.label');
    const field = useContext(FormFieldContext), disabled = disabledProp ?? field?.disabled ?? false;
    const { min, max, step } = sliderBounds(minProp, maxProp, stepProp);
    const [inner, setInner] = useState(defaultValue);
    const [active, setActive] = useState(null);
    const current = normalizeSliderValue(value ?? inner, min, max, step);
    const latest = useRef(current);
    const trackRef = useRef(null);
    const drag = useRef({ sequence: 0, pressed: false, pendingEnd: false, point: 0, index: null, grabOffset: 0 });
    useEffect(() => {
        latest.current = current;
    }, [typeof current === 'number' ? current : current.join(',')]);
    useEffect(() => {
        if (disabled) {
            drag.current.pressed = false;
            drag.current.sequence++;
            frame.cancel();
            setActive(null);
        }
    }, [disabled]);
    useEffect(() => () => {
        frame.cancel();
        drag.current.sequence++;
        drag.current.pressed = false;
    }, []);
    const ratio = (item) => ((item - min) / (max - min)) * 100;
    const values = typeof current === 'number' ? [current] : [...current];
    const lower = typeof current === 'number' ? 0 : ratio(current[0]);
    const upper = ratio(typeof current === 'number' ? current : current[1]);
    const ticks = (Array.isArray(marks)
        ? marks.map((item) => [item, String(item)])
        : Object.entries(marks ?? {}).map(([item, label]) => [Number(item), String(label)])).filter(([item]) => Number.isFinite(item) && item >= min && item <= max);
    const coordinate = (event) => {
        'background only';
        const touch = event.touches?.[0] ?? event.changedTouches?.[0];
        // Native touch.x/y are local to the hit element (which may itself move).
        // boundingClientRect uses viewport coordinates, so prefer client/page data.
        const candidates = vertical
            ? [
                touch?.clientY,
                event.clientY,
                touch?.pageY,
                event.pageY,
                event.detail?.y,
                touch?.y,
                event.y,
            ]
            : [
                touch?.clientX,
                event.clientX,
                touch?.pageX,
                event.pageX,
                event.detail?.x,
                touch?.x,
                event.x,
            ];
        return candidates.find((item) => typeof item === 'number' && Number.isFinite(item));
    };
    const finish = () => {
        'background only';
        frame.cancel();
        drag.current.pressed = false;
        drag.current.pendingEnd = false;
        setActive(null);
        onChangeEnd?.(latest.current);
    };
    const applyPoint = () => {
        'background only';
        const state = drag.current;
        if (!state.rect || disabled)
            return;
        const length = vertical ? state.rect.height : state.rect.width;
        if (!(length > 0))
            return;
        const candidate = min +
            ((state.point - state.grabOffset - (vertical ? state.rect.top : state.rect.left)) / length) *
                (max - min);
        if (state.index === null) {
            const previous = latest.current;
            state.index =
                typeof previous === 'number'
                    ? 0
                    : previous[0] === previous[1]
                        ? candidate < previous[0]
                            ? 0
                            : 1
                        : Math.abs(candidate - previous[0]) < Math.abs(candidate - previous[1])
                            ? 0
                            : 1;
        }
        setActive(state.index);
        const next = moveSliderValue(latest.current, candidate, state.index, min, max, step);
        if (!sameSliderValue(next, latest.current)) {
            latest.current = next;
            if (value === undefined)
                setInner(next);
            onChange?.(next);
            void feedback(hapticFeedbackType);
        }
        if (state.pendingEnd)
            finish();
    };
    const frame = useFrameTask(() => {
        'background only';
        if (drag.current.pressed)
            applyPoint();
    });
    const start = (event) => {
        'background only';
        const point = coordinate(event);
        if (disabled || point === undefined || !trackRef.current)
            return;
        if (drag.current.pressed)
            return;
        frame.cancel();
        const sequence = drag.current.sequence + 1;
        const target = event.target?.dataset?.thumbindex;
        const index = target === undefined ? null : Number(target);
        drag.current = {
            sequence,
            pressed: true,
            pendingEnd: false,
            point,
            index: index === 0 || (index === 1 && Array.isArray(latest.current)) ? index : null,
            grabOffset: 0,
        };
        trackRef.current
            .invoke({
            method: 'boundingClientRect',
            params: { androidEnableTransformProps: true, iosEnableTransformProps: true },
            success: (result) => {
                'background only';
                if (drag.current.sequence !== sequence)
                    return;
                drag.current.rect = result;
                if (drag.current.index !== null) {
                    const rect = drag.current.rect, length = vertical ? rect.height : rect.width;
                    const selected = typeof latest.current === 'number'
                        ? latest.current
                        : latest.current[drag.current.index];
                    drag.current.grabOffset =
                        point - (vertical ? rect.top : rect.left) - ((selected - min) / (max - min)) * length;
                }
                applyPoint();
            },
            fail: () => {
                'background only';
                if (drag.current.sequence === sequence) {
                    drag.current.pressed = false;
                    setActive(null);
                }
            },
        })
            .exec();
    };
    const move = (event) => {
        'background only';
        if (!drag.current.pressed || disabled)
            return;
        const point = coordinate(event);
        if (point === undefined)
            return;
        drag.current.point = point;
        frame.schedule();
    };
    const end = (event) => {
        'background only';
        if (!drag.current.pressed)
            return;
        frame.cancel();
        const point = coordinate(event);
        if (point !== undefined)
            drag.current.point = point;
        if (!drag.current.rect) {
            drag.current.pendingEnd = true;
            return;
        }
        applyPoint();
        finish();
    };
    const cancel = () => {
        'background only';
        drag.current.sequence++;
        frame.cancel();
        drag.current.pressed = false;
        drag.current.pendingEnd = false;
        setActive(null);
    };
    const adjust = (index, name) => {
        'background only';
        if (disabled || drag.current.pressed)
            return;
        const direction = name === 'increment' || name === localeText('inputNumber.increase')
            ? 1
            : name === 'decrement' || name === localeText('inputNumber.decrease')
                ? -1
                : 0;
        if (!direction)
            return;
        const previous = value === undefined ? latest.current : current;
        const item = typeof previous === 'number' ? previous : previous[index];
        const next = moveSliderValue(previous, item + direction * step, index, min, max, step);
        if (sameSliderValue(previous, next))
            return;
        latest.current = next;
        if (value === undefined)
            setInner(next);
        onChange?.(next);
        void feedback(hapticFeedbackType);
        onChangeEnd?.(next);
    };
    const gestures = useDragEvents({
        disabled,
        onStart: (event) => {
            'background only';
            start(event);
            return drag.current.pressed;
        },
        onMove: move,
        onEnd: end,
        onCancel: cancel,
    });
    const handleSliderThumbAccessibilityaction = (index) => (event) => adjust(index, event.detail.name);
    return {
        vertical,
        theme,
        disabled,
        ticks,
        showExtremes,
        className,
        height,
        min,
        gestures,
        trackRef,
        lower,
        upper,
        ratio,
        values,
        active,
        localeText,
        accessibilityLabel,
        showValue,
        max,
        handleSliderThumbAccessibilityaction,
    };
}
/** Headless controller. Render receives state/handlers; it supplies all structure and visuals. */
export function SliderRoot({ render, ...props }) {
    const state = useSliderController(props);
    return state == null ? null : (<PartStateProvider state={controllerPartState(state)}>{render(state)}</PartStateProvider>);
}
export const SliderFrame = createViewPart('SliderFrame');
export const SliderExtreme = createTextPart('SliderExtreme');
export const SliderRail = createViewPart('SliderRail');
export const SliderTrack = createViewPart('SliderTrack');
export const SliderFill = createViewPart('SliderFill');
export const SliderMark = createViewPart('SliderMark');
export const SliderMarkLabel = createTextPart('SliderMarkLabel');
export const SliderThumb = createViewPart('SliderThumb');
export const SliderTooltip = createViewPart('SliderTooltip');
export const SliderTooltipArrow = createViewPart('SliderTooltipArrow');
export const SliderHandle = createViewPart('SliderHandle');
export const SliderGrip = createViewPart('SliderGrip');
