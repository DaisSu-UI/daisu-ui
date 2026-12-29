import { useMotionDuration } from '../configContext.js';
import { createViewPart } from "./parts.jsx";
import { PartStateProvider, controllerPartState } from "./state.jsx";
function useOverlayController({ show = false, duration: durationProp, lockScroll = true, backdropBlur = 0, zIndex = 10, rootPortal = false, children, className = '', style, onTap, ...lifecycle }) {
    const defaultDuration = useMotionDuration('overlay');
    const duration = durationProp ?? defaultDuration;
    return {
        lifecycle,
        show,
        duration,
        className,
        zIndex,
        style,
        onTap,
        lockScroll,
        backdropBlur,
        children,
        rootPortal,
    };
}
/** Unstyled state/interaction root. The render callback supplies structure and visuals. */
export function OverlayRoot({ render, ...props }) {
    const state = useOverlayController(props);
    return state == null ? null : (<PartStateProvider state={controllerPartState(state)}>{render(state)}</PartStateProvider>);
}
export const OverlayContent = createViewPart('OverlayContent');
