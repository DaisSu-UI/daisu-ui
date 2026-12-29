import { PartStateProvider, controllerPartState } from "./state.jsx";
import { createViewPart, createTextPart } from "./parts.jsx";
import { useLocale } from '../useLocale.js';
function useEmptyStateController({ title, description, actionLabel, onAction }) {
    const { t: localeText } = useLocale();
    title ??= localeText('common.empty');
    return { title, description, actionLabel, onAction };
}
/** Headless controller. Render receives state/handlers; it supplies all structure and visuals. */
export function EmptyStateRoot({ render, ...props }) {
    const state = useEmptyStateController(props);
    return state == null ? null : (<PartStateProvider state={controllerPartState(state)}>{render(state)}</PartStateProvider>);
}
export const EmptyStateFrame = createViewPart('EmptyStateFrame');
export const EmptyMark = createViewPart('EmptyMark');
export const EmptyMarkLine = createViewPart('EmptyMarkLine');
export const EmptyTitle = createTextPart('EmptyTitle');
export const EmptyDescription = createTextPart('EmptyDescription');
export const EmptyAction = createViewPart('EmptyAction');
