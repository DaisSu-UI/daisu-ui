import { PartStateProvider, controllerPartState } from "./state.jsx";
import { createViewPart, createTextPart } from "./parts.jsx";
import { imgDimension } from '../imgModel.js';
function useEmptyController({ icon = 'empty', iconSize = 98, iconColor, tip, image, bottom, className = '', style, }) {
    const dimension = imgDimension(iconSize, 98);
    const customImage = image !== undefined && image !== null;
    return { className, style, customImage, image, dimension, iconColor, icon, tip, bottom };
}
/** Headless controller. Render receives state/handlers; it supplies all structure and visuals. */
export function EmptyRoot({ render, ...props }) {
    const state = useEmptyController(props);
    return state == null ? null : (<PartStateProvider state={controllerPartState(state)}>{render(state)}</PartStateProvider>);
}
export const EmptyFrame = createViewPart('EmptyFrame');
export const EmptyIcon = createViewPart('EmptyIcon');
export const EmptyTip = createTextPart('EmptyTip');
export const EmptyTipView = createViewPart('EmptyTipView');
