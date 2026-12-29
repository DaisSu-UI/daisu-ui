import { PartStateProvider, controllerPartState } from "./state.jsx";
import { createViewPart, createTextPart } from "./parts.jsx";
import { useLocale } from '../useLocale.js';
function useBacktopController({ scrollTop, onBacktop, top = 300, duration = 100, zIndex = 10, bottom = 100, right = 20, shape = 'circle', text, iconStyle, children, className = '', style, }) {
    const { t: localeText } = useLocale();
    const visible = Number.isFinite(scrollTop) && scrollTop > top;
    const activate = () => {
        'background only';
        if (visible)
            onBacktop({ duration: Number.isFinite(duration) ? Math.max(0, duration) : 100 });
    };
    return {
        bottom,
        right,
        zIndex,
        visible,
        shape,
        className,
        style,
        activate,
        text,
        localeText,
        children,
        iconStyle,
    };
}
/** Headless controller. Render receives state/handlers; it supplies all structure and visuals. */
export function BacktopRoot({ render, ...props }) {
    const state = useBacktopController(props);
    return state == null ? null : (<PartStateProvider state={controllerPartState(state)}>{render(state)}</PartStateProvider>);
}
export const BacktopPosition = createViewPart('BacktopPosition');
export const BacktopFrame = createViewPart('BacktopFrame');
export const BacktopContent = createViewPart('BacktopContent');
export const BacktopText = createTextPart('BacktopText');
