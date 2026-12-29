import { useComponentHapticFeedback } from '../useHapticFeedback.js';
import { createViewPart, createTextPart } from "./parts.jsx";
import { useLocale } from '../useLocale.js';
import { useState } from '@lynx-js/react';
import { segmentedIndex, segmentedOptions } from '../segmentedModel.js';
import { PartStateProvider, controllerPartState } from "./state.jsx";
function useSegmentedController({ options = [], value, defaultValue, onChange, onClick, disabled = false, theme = 'card', renderLabel, className = '', enableHapticFeedback = false, hapticFeedbackType, }) {
    const { t: localeText } = useLocale();
    const feedback = useComponentHapticFeedback({ enableHapticFeedback, hapticFeedbackType });
    const [inner, setInner] = useState(defaultValue);
    const items = segmentedOptions(options);
    const selected = segmentedIndex(items, value ?? inner);
    const choose = (index) => {
        'background only';
        const option = items[index];
        if (!option || disabled || option.disabled)
            return;
        if (selected !== index) {
            if (value === undefined)
                setInner(option.value);
            onChange?.(option);
            void feedback();
        }
        onClick?.(option);
    };
    return { theme, disabled, className, selected, items, localeText, choose, renderLabel };
}
/** Unstyled state/interaction root. The render callback supplies structure and visuals. */
export function SegmentedRoot({ render, ...props }) {
    const state = useSegmentedController(props);
    return state == null ? null : (<PartStateProvider state={controllerPartState(state)}>{render(state)}</PartStateProvider>);
}
export const SegmentedFrame = createViewPart('SegmentedFrame');
export const SegmentedTrack = createViewPart('SegmentedTrack');
export const SegmentedSlider = createViewPart('SegmentedSlider');
export const SegmentedItem = createViewPart('SegmentedItem');
export const SegmentedLabel = createTextPart('SegmentedLabel');
export const SegmentedOutlineBorder = createViewPart('SegmentedOutlineBorder');
