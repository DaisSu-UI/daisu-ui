import { useConfigProvider } from './configContext.js';
import { configThemeTokens } from './configTheme.js';
import { resolveThemeColor } from './colorModel.js';
export { resolveThemeColor } from './colorModel.js';
const defaults = { light: configThemeTokens('light'), dark: configThemeTokens('dark') };
export function useThemeColor(value, token = '--cso-ui-icon-primary') {
    const config = useConfigProvider();
    const tokens = { ...defaults[config.theme], ...config.tokens };
    return (value ? resolveThemeColor(value, tokens) : undefined)
        ?? resolveThemeColor(`var(${token})`, tokens)
        ?? resolveThemeColor(`var(${token})`, defaults[config.theme])
        ?? resolveThemeColor('var(--cso-ui-text-regular)', defaults[config.theme]);
}
