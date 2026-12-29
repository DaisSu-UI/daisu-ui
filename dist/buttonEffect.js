import { useConfigProvider } from './configContext.js';
/** Resolve explicit and scoped options without changing ordinary Button defaults. */
export function useButtonEffect(effect, fallback = 'default') {
    const config = useConfigProvider();
    return effect ?? config.button.effect ?? fallback;
}
