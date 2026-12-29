import { PartStateProvider, controllerPartState } from "./state.jsx";
import { createTextPart, createViewPart } from "./parts.jsx";
import { useLocale } from '../useLocale.js';
function useLoadmoreController({ state, loadingText, finishedText, errorText, loadingProps, loading, finished, error, onReload, className = '', style, }) {
    const { t: localeText } = useLocale();
    loadingText ??= localeText('loadmore.loading');
    finishedText ??= localeText('loadmore.finished');
    errorText ??= localeText('loadmore.failed');
    const retry = () => {
        'background only';
        if (state === 'error')
            onReload?.();
    };
    return {
        state,
        className,
        style,
        retry,
        localeText,
        errorText,
        loadingText,
        finishedText,
        loading,
        loadingProps,
        finished,
        error,
    };
}
/** Headless controller. Render receives state/handlers; it supplies all structure and visuals. */
export function LoadmoreRoot({ render, ...props }) {
    const state = useLoadmoreController(props);
    return state == null ? null : (<PartStateProvider state={controllerPartState(state)}>{render(state)}</PartStateProvider>);
}
export const LoadmoreText = createTextPart('LoadmoreText');
export const LoadmoreFrame = createViewPart('LoadmoreFrame');
export const LoadmoreRetry = createTextPart('LoadmoreRetry');
