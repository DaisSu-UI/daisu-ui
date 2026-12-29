import { useComponentHapticFeedback } from '../useHapticFeedback.js';
import { PartStateProvider, controllerPartState } from "./state.jsx";
import { createViewPart, createTextPart } from "./parts.jsx";
import { useLocale } from '../useLocale.js';
import { useEffect, useRef, useState } from '@lynx-js/react';
import { createSidebarGuard } from '../sidebarModel.js';
function useSidebarController({ items, value, defaultValue = 0, beforeChange, onChange, className = '', style, enableHapticFeedback = false, hapticFeedbackType, }) {
    const { t: localeText } = useLocale();
    const feedback = useComponentHapticFeedback({ enableHapticFeedback, hapticFeedbackType });
    const [inner, setInner] = useState(defaultValue);
    const selected = value ?? inner;
    const activeIndex = items.findIndex((item) => item.value === selected);
    const guard = useRef(createSidebarGuard());
    const identity = JSON.stringify(items.map((item) => [item.value, item.label, !!item.disabled]));
    useEffect(() => {
        guard.current.cancel();
    }, [selected, identity, value]);
    useEffect(() => () => guard.current.cancel(), []);
    const change = (item) => {
        'background only';
        if (item.disabled)
            return;
        if (item.value === selected) {
            guard.current.cancel();
            return;
        }
        void guard.current.request(item.value, beforeChange, () => {
            'background only';
            if (value === undefined)
                setInner(item.value);
            onChange?.({ value: item.value, label: item.label });
            void feedback();
        });
    };
    const handleSidebarItemPartTap = (item) => () => {
        'background only';
        change(item);
    };
    return { className, style, items, activeIndex, localeText, handleSidebarItemPartTap };
}
/** Headless controller. Render receives state/handlers; it supplies all structure and visuals. */
export function SidebarRoot({ render, ...props }) {
    const state = useSidebarController(props);
    return state == null ? null : (<PartStateProvider state={controllerPartState(state)}>{render(state)}</PartStateProvider>);
}
export const SidebarFrame = createViewPart('SidebarFrame');
export const SidebarItemPart = createViewPart('SidebarItemPart');
export const SidebarIndicator = createViewPart('SidebarIndicator');
export const SidebarIcon = createViewPart('SidebarIcon');
export const SidebarLabel = createTextPart('SidebarLabel');
