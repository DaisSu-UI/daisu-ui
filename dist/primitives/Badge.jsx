import { PartStateProvider, controllerPartState } from "./state.jsx";
import { createViewPart, createTextPart } from "./parts.jsx";
import { badgeLabel } from '../badgeModel.js';
function useBadgeController({ value, max, top, right, isDot = false, hidden = false, type = 'danger', bgColor, showZero = false, shape = 'circle', border = false, children, className = '', style, }) {
    const label = badgeLabel(value, max, showZero);
    const fixed = children !== undefined && children !== null && children !== false;
    return {
        className,
        style,
        children,
        hidden,
        isDot,
        label,
        type,
        shape,
        fixed,
        border,
        top,
        right,
        bgColor,
    };
}
/** Headless controller. Render receives state/handlers; it supplies all structure and visuals. */
export function BadgeRoot({ render, ...props }) {
    const state = useBadgeController(props);
    return state == null ? null : (<PartStateProvider state={controllerPartState(state)}>{render(state)}</PartStateProvider>);
}
export const BadgeFrame = createViewPart('BadgeFrame');
export const BadgeContent = createViewPart('BadgeContent');
export const BadgeLabel = createTextPart('BadgeLabel');
