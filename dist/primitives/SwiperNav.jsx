import { PartStateProvider, controllerPartState } from "./state.jsx";
import { createViewPart, createTextPart } from "./parts.jsx";
import { useLocale } from '../useLocale.js';
function useSwiperNavController({ current = 0, total = 0, type = 'dots', indicatorPosition = 'bottom', minShowNum = 2, showControls = false, hidePrev = false, hideNext = false, onChange, onSelect, className = '', style, }) {
    const { t: localeText } = useLocale();
    const count = Number.isFinite(total) ? Math.max(0, Math.floor(total)) : 0, index = Number.isFinite(current) ? Math.max(0, Math.min(count - 1, Math.floor(current))) : 0;
    const handleSwiperControlTap = () => onChange?.({ dir: 'prev' });
    const handleSwiperControlTap2 = () => onChange?.({ dir: 'next' });
    return {
        count,
        minShowNum,
        type,
        indicatorPosition,
        className,
        style,
        index,
        onSelect,
        showControls,
        hidePrev,
        localeText,
        hideNext,
        handleSwiperControlTap,
        handleSwiperControlTap2,
    };
}
/** Headless controller. Render receives state/handlers; it supplies all structure and visuals. */
export function SwiperNavRoot({ render, ...props }) {
    const state = useSwiperNavController(props);
    return state == null ? null : (<PartStateProvider state={controllerPartState(state)}>{render(state)}</PartStateProvider>);
}
export const SwiperIndicator = createViewPart('SwiperIndicator');
export const SwiperFraction = createTextPart('SwiperFraction');
export const SwiperDot = createViewPart('SwiperDot');
export const SwiperControl = createViewPart('SwiperControl');
