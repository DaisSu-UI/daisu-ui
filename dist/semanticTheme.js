import { colorChannels, colorHex, mixColor, readableTone, resolveThemeColor } from './colorModel.js';
import { buttonReferenceColors, designColors } from './designTokens.js';
const referenceBaseRoles = {
    success: '--cso-ui-confirm',
    alert: '--cso-ui-alert',
    warning: '--cso-ui-warning',
};
/** Project state construction using the effective palette and approved 12% surface rule. */
export function semanticThemeTokens(theme, tokens) {
    const output = {};
    const read = (key) => colorChannels(resolveThemeColor(`var(--cso-ui-${key})`, tokens) ?? '');
    const surface = read('surface') ?? read('comp-background-primary') ?? [255, 255, 255];
    const inverse = resolveThemeColor('var(--cso-ui-font-on-primary)', tokens) ?? '#ffffff';
    const overlay = colorChannels(designColors[theme]['--cso-ui-interactive-pressed']);
    for (const tone of ['primary', 'success', 'warning', 'alert', 'danger', 'info']) {
        const button = `--cso-ui-button-${tone}`;
        output[`--cso-ui-on-${tone}`] = inverse;
        output[`--cso-ui-on-${tone}-pressed`] = inverse;
        output[`${button}-bg`] = `var(--cso-ui-${tone})`;
        output[`${button}-pressed-bg`] = `var(--cso-ui-${tone}-pressed)`;
        const base = read(tone);
        if (!base) {
            const original = resolveThemeColor(`var(--cso-ui-${tone})`, tokens);
            if (original)
                output[`--cso-ui-${tone}-text`] = original;
            continue;
        }
        // 12% is an approved Daisu adaptation, not an official fixed soft color.
        const soft = mixColor(base, surface, 0.12);
        const pressed = mixColor(overlay, base, 25 / 255);
        const softPressed = mixColor(overlay, soft, 25 / 255);
        output[`--cso-ui-${tone}-soft`] = colorHex(soft);
        output[`--cso-ui-${tone}-pressed`] = colorHex(pressed);
        output[`--cso-ui-${tone}-soft-pressed`] = colorHex(softPressed);
        output[`--cso-ui-${tone}-text`] = readableTone(base, [surface, soft, softPressed]);
        if (tone !== 'info') {
            const referenceTone = tone === 'danger' ? 'warning' : tone;
            const reference = referenceTone !== 'primary'
                && colorHex(base) === designColors[theme][referenceBaseRoles[referenceTone]].slice(0, 7)
                ? buttonReferenceColors[theme][referenceTone]
                : undefined;
            const textOverride = tokens[`--cso-ui-${tone}-text`];
            const buttonPressed = tokens[`--cso-ui-${tone}-pressed`] ?? reference?.pressed ?? `var(--cso-ui-${tone}-pressed)`;
            output[`${button}-pressed-bg`] = buttonPressed;
            output[`${button}-soft-bg`] = tokens[`--cso-ui-${tone}-soft`] ?? reference?.soft
                ?? colorHex(mixColor(base, surface, theme === 'light' ? 0.04 : 0.12));
            output[`${button}-soft-pressed-bg`] = tokens[`--cso-ui-${tone}-soft-pressed`] ?? reference?.softPressed
                ?? colorHex(mixColor(base, surface, theme === 'light' ? 0.1 : 0.19));
            output[`${button}-outline`] = `var(--cso-ui-${tone})`;
            output[`${button}-outline-pressed`] = buttonPressed;
            output[`${button}-subtle-outline`] = `var(${button}-outline)`;
            output[`${button}-subtle-outline-pressed`] = `var(${button}-outline-pressed)`;
            output[`${button}-variant-text`] = textOverride ?? `var(--cso-ui-${tone})`;
            output[`${button}-variant-pressed-text`] = textOverride ?? buttonPressed;
        }
    }
    return output;
}
