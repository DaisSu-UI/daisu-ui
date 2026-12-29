import { createViewPart, createTextPart } from "./parts.jsx";
import { useLocale } from '../useLocale.js';
import { useEffect, useState } from '@lynx-js/react';
import { PartStateProvider, controllerPartState } from "./state.jsx";
function useCollapseController({ items, value, defaultValue = [], accordion = false, className = '', onChange, }) {
    const [innerValue, setInnerValue] = useState(defaultValue);
    const expanded = value ?? innerValue;
    useEffect(() => {
        if (value !== undefined)
            setInnerValue(value);
    }, [value?.join('|')]);
    const toggle = async (item) => {
        'background only';
        const open = !expanded.includes(item.name);
        if (open && item.beforeExpand && !(await item.beforeExpand(item.name)))
            return;
        const next = open
            ? accordion
                ? [item.name]
                : [...expanded, item.name]
            : expanded.filter((name) => name !== item.name);
        if (value === undefined)
            setInnerValue(next);
        onChange?.(next);
    };
    return { className, items, expanded, toggle };
}
/** Unstyled state/interaction root. The render callback supplies structure and visuals. */
export function CollapseRoot({ render, ...props }) {
    const state = useCollapseController(props);
    return state == null ? null : (<PartStateProvider state={controllerPartState(state)}>{render(state)}</PartStateProvider>);
}
function useCollapseItemController({ title, content, icon, expanded, disabled = false, last = false, onToggle, }) {
    const [contentHeight, setContentHeight] = useState();
    const measureContent = (event) => {
        'background only';
        const height = event.detail.height;
        if (Number.isFinite(height) && height >= 0) {
            setContentHeight((previous) => previous !== undefined && Math.abs(previous - height) < 0.5 ? previous : height);
        }
    };
    const toggle = () => {
        'background only';
        if (!disabled)
            onToggle();
    };
    return {
        expanded,
        disabled,
        last,
        toggle,
        icon,
        title,
        contentHeight,
        measureContent,
        content,
    };
}
/** Unstyled state/interaction root. The render callback supplies structure and visuals. */
export function CollapseItemRoot({ render, ...props }) {
    const state = useCollapseItemController(props);
    return state == null ? null : (<PartStateProvider state={controllerPartState(state)}>{render(state)}</PartStateProvider>);
}
function useCollapseViewMoreController({ text, value, defaultValue = false, lineCount = 2, onChange, }) {
    const { t: localeText } = useLocale();
    const [innerValue, setInnerValue] = useState(defaultValue);
    const expanded = value ?? innerValue;
    useEffect(() => {
        if (value !== undefined)
            setInnerValue(value);
    }, [value]);
    const toggle = () => {
        'background only';
        const next = !expanded;
        if (value === undefined)
            setInnerValue(next);
        onChange?.(next);
    };
    return { expanded, lineCount, text, toggle, localeText };
}
/** Unstyled state/interaction root. The render callback supplies structure and visuals. */
export function CollapseViewMoreRoot({ render, ...props }) {
    const state = useCollapseViewMoreController(props);
    return state == null ? null : (<PartStateProvider state={controllerPartState(state)}>{render(state)}</PartStateProvider>);
}
export const CollapseItemFrame = createViewPart('CollapseItemFrame');
export const CollapseHeader = createViewPart('CollapseHeader');
export const CollapseIcon = createTextPart('CollapseIcon');
export const CollapseIconView = createViewPart('CollapseIconView');
export const CollapseTitle = createTextPart('CollapseTitle');
export const CollapseChevron = createViewPart('CollapseChevron');
export const CollapseRegion = createViewPart('CollapseRegion');
export const CollapseBody = createViewPart('CollapseBody');
export const CollapseFrame = createViewPart('CollapseFrame');
export const CollapseViewMoreFrame = createViewPart('CollapseViewMoreFrame');
export const CollapseViewMoreText = createTextPart('CollapseViewMoreText');
export const CollapseViewMoreAction = createViewPart('CollapseViewMoreAction');
