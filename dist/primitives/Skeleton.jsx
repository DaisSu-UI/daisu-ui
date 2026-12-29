import { createViewPart } from "./parts.jsx";
import { useLocale } from '../useLocale.js';
import { PartStateProvider, controllerPartState } from "./state.jsx";
export function skeletonRows(rowCol, theme) {
    return (rowCol?.length ? rowCol : themes[theme]).map((row) => typeof row === 'number'
        ? Array.from({ length: Number.isFinite(row) ? Math.max(0, Math.min(100, Math.floor(row))) : 0 }, () => ({}))
        : Array.isArray(row)
            ? [...row]
            : [row]);
}
export const themes = {
    avatar: [{ type: 'circle', size: 64 }],
    image: [{ type: 'rect', size: 64 }],
    text: [
        1,
        [
            { width: '24%', height: 16, marginRight: 16 },
            { width: '76%', height: 16 },
        ],
    ],
    paragraph: [1, 1, 1, { width: '55%' }],
};
function useSkeletonController({ theme = 'text', rowCol, loading = true, animation = '', children, className = '', style, }) {
    const { t: localeText } = useLocale();
    const rows = skeletonRows(rowCol, theme);
    return {
        className,
        style,
        loading,
        localeText,
        rows,
        animation,
        rowCol,
        theme,
        children,
    };
}
/** Unstyled state/interaction root. The render callback supplies structure and visuals. */
export function SkeletonRoot({ render, ...props }) {
    const state = useSkeletonController(props);
    return state == null ? null : (<PartStateProvider state={controllerPartState(state)}>{render(state)}</PartStateProvider>);
}
export const SkeletonFrame = createViewPart('SkeletonFrame');
export const SkeletonContent = createViewPart('SkeletonContent');
export const SkeletonRowPart = createViewPart('SkeletonRowPart');
export const SkeletonCol = createViewPart('SkeletonCol');
export const SkeletonShimmer = createViewPart('SkeletonShimmer');
