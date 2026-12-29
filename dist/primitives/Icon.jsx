import { PartStateProvider, controllerPartState } from "./state.jsx";
import { createViewPart, createSvgPart, createImagePart } from "./parts.jsx";
import { glyphSvg } from '../icons/render.js';
import { iconPaths } from '../icons/paths.js';
import { useThemeColor } from '../themeColor.js';
function useIconController({ name, color, size = 16, className = '', accessibilityLabel, onTap, }) {
    const dimension = Number.isFinite(size) ? Math.max(0, size) : 16;
    const paint = useThemeColor(color);
    const path = iconPaths[name];
    const imageSource = /^(https?:\/\/|\/|\.\/|\.\.\/|data:image\/)/.test(name);
    const markup = (color) => glyphSvg(path, color);
    return {
        className,
        dimension,
        accessibilityLabel,
        onTap,
        name,
        path,
        markup,
        paint,
        imageSource,
    };
}
/** Headless controller. Render receives state/handlers; it supplies all structure and visuals. */
export function IconRoot({ render, ...props }) {
    const state = useIconController(props);
    return state == null ? null : (<PartStateProvider state={controllerPartState(state)}>{render(state)}</PartStateProvider>);
}
export const IconFrame = createViewPart('IconFrame');
export const IconSvg = createSvgPart('IconSvg');
export const IconSvgImage = createImagePart('IconSvgImage');
