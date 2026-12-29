import { createViewPart, createTextPart } from "./parts.jsx";
import { useLocale } from '../useLocale.js';
import { useState } from '@lynx-js/react';
import { PartStateProvider, controllerPartState } from "./state.jsx";
function useSortButtonController({ value, defaultValue = 0, title = '', allowReset = false, descFirst = false, line = false, onChange, className = '', style, }) {
    const { t: localeText } = useLocale();
    const [inner, setInner] = useState(defaultValue);
    const current = value ?? inner;
    const toggle = () => {
        'background only';
        const first = descFirst ? -1 : 1;
        const next = current === 0 ? first : current === first ? (first === 1 ? -1 : 1) : allowReset ? 0 : first;
        if (value === undefined)
            setInner(next);
        onChange?.({ value: next });
    };
    return { current, line, className, style, toggle, title, localeText };
}
/** Unstyled state/interaction root. The render callback supplies structure and visuals. */
export function SortButtonRoot({ render, ...props }) {
    const state = useSortButtonController(props);
    return state == null ? null : (<PartStateProvider state={controllerPartState(state)}>{render(state)}</PartStateProvider>);
}
export const SortButtonArrow = createViewPart('SortButtonArrow');
export const SortButtonCaret = createViewPart('SortButtonCaret');
export const SortButtonFrame = createViewPart('SortButtonFrame');
export const SortButtonTitle = createTextPart('SortButtonTitle');
export const SortButtonArrows = createViewPart('SortButtonArrows');
export const SortButtonIndicator = createViewPart('SortButtonIndicator');
