import { useComponentHapticFeedback } from '../useHapticFeedback.js';
import { PartStateProvider, controllerPartState } from "./state.jsx";
import { createViewPart, createSvgPart } from "./parts.jsx";
import { useLocale } from '../useLocale.js';
import { useThemeColor } from '../themeColor.js';
import { FormFieldContext } from '../formContext.js';
import { useContext, useState } from '@lynx-js/react';
import { iconPaths } from '../icons/paths.js';
import { loadingDimension } from '../loadingModel.js';
import { nextRateValue, rateCount, rateScore, rateSvg } from '../rateModel.js';
function useRateController({ value, defaultValue = 0, onChange, num = 5, readonly = false, disabled: disabledProp, size = 24, space = 6, color, activeColor = '#faad14', disabledColor, icon = 'star-fill', activeIcon = 'star-fill', allowHalf = false, clearable = false, block = false, className = '', style, enableHapticFeedback = true, hapticFeedbackType, }) {
    const { t: localeText } = useLocale();
    const feedback = useComponentHapticFeedback({ enableHapticFeedback, hapticFeedbackType });
    const field = useContext(FormFieldContext), disabled = disabledProp ?? field?.disabled ?? false;
    const [inner, setInner] = useState(defaultValue);
    const count = rateCount(num);
    const score = rateScore(value === undefined ? inner : value, count);
    const chosen = typeof activeColor === 'string'
        ? activeColor
        : (activeColor[score <= count / 2 ? 0 : 1] ?? activeColor[0] ?? '#faad14');
    const select = (next) => {
        'background only';
        if (readonly || disabled)
            return;
        const nextValue = nextRateValue(score, next, allowHalf, clearable);
        if (nextValue === score)
            return;
        if (value === undefined)
            setInner(nextValue);
        onChange?.({ value: nextValue });
        void feedback();
    };
    const controlStyle = {
        '--ui-rate-size': loadingDimension(size),
        '--ui-rate-space': typeof space === 'number' ? `${Math.max(0, space)}px` : loadingDimension(space),
        ...style,
    };
    const idlePaint = useThemeColor(color, '--cso-ui-disabled-text');
    const activePaint = useThemeColor(disabled && disabledColor ? disabledColor : chosen);
    const idle = rateSvg(iconPaths[icon] ?? '', idlePaint);
    const filled = rateSvg(iconPaths[activeIcon] ?? '', activePaint);
    const handleRateHitTap = (index) => () => select(index + 0.5);
    const handleRateHitTap2 = (index) => () => select(index + 1);
    return {
        block,
        disabled,
        className,
        controlStyle,
        count,
        score,
        color,
        idle,
        filled,
        allowHalf,
        localeText,
        handleRateHitTap,
        handleRateHitTap2,
    };
}
/** Headless controller. Render receives state/handlers; it supplies all structure and visuals. */
export function RateRoot({ render, ...props }) {
    const state = useRateController(props);
    return state == null ? null : (<PartStateProvider state={controllerPartState(state)}>{render(state)}</PartStateProvider>);
}
export const RateFrame = createViewPart('RateFrame');
export const RateItem = createViewPart('RateItem');
export const RateEmpty = createViewPart('RateEmpty');
export const RateGlyph = createSvgPart('RateGlyph');
export const RateFill = createViewPart('RateFill');
export const RateHit = createViewPart('RateHit');
