import { PartStateProvider, controllerPartState } from "./state.jsx";
import { createImagePart, createTextPart, createViewPart } from "./parts.jsx";
import { avatarMetrics, avatarVisibleCount } from '../avatarModel.js';
function useAvatarGroupController({ items, maxCount, cascading = 'left-up', size = 'normal', shape = 'round', collapseAvatar, vertical = false, className = '', style, }) {
    const count = avatarVisibleCount(items.length, maxCount);
    const overflow = items.length - count;
    const metrics = avatarMetrics(size);
    const visible = [
        ...items.slice(0, count),
        ...(overflow
            ? [
                {
                    key: '__collapse__',
                    text: collapseAvatar || `+${overflow}`,
                    className: 'ui-avatar-collapse',
                },
            ]
            : []),
    ];
    return { vertical, className, style, visible, count, size, shape, metrics, cascading };
}
/** Headless controller. Render receives state/handlers; it supplies all structure and visuals. */
export function AvatarGroupRoot({ render, ...props }) {
    const state = useAvatarGroupController(props);
    return state == null ? null : (<PartStateProvider state={controllerPartState(state)}>{render(state)}</PartStateProvider>);
}
export const AvatarImagePart = createImagePart('AvatarImagePart');
export const AvatarText = createTextPart('AvatarText');
export const AvatarIcon = createViewPart('AvatarIcon');
export const AvatarFrame = createViewPart('AvatarFrame');
export const AvatarGroupFrame = createViewPart('AvatarGroupFrame');
import { useLocale } from '../useLocale.js';
function useAvatarController({ src = '', text = '', icon = '', size = 'normal', shape = 'round', bgColor, color, alt = '', mode = 'aspectFill', onTap, onError, children, className = '', style, }) {
    const { t: localeText } = useLocale();
    const metrics = avatarMetrics(size);
    const foreground = color || (bgColor ? '#fff' : undefined);
    return {
        alt,
        text,
        metrics,
        foreground,
        icon,
        shape,
        className,
        bgColor,
        style,
        onTap,
        localeText,
        children,
        src,
        mode,
        onError,
    };
}
/** Unstyled state/interaction root. The render callback supplies structure and visuals. */
export function AvatarRoot({ render, ...props }) {
    const state = useAvatarController(props);
    return state == null ? null : (<PartStateProvider state={controllerPartState(state)}>{render(state)}</PartStateProvider>);
}
