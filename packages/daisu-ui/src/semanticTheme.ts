import { colorChannels, colorContrast, colorHex, mixColor, readableTone, resolveThemeColor } from './colorModel.js';
import { designColors } from './designTokens.js';

/** Project state construction using the effective palette and approved 12% surface rule. */
export function semanticThemeTokens(theme: 'light' | 'dark', tokens: Record<string, string>): Record<string, string> {
  const output: Record<string, string> = {};
  const read = (key: string) => colorChannels(resolveThemeColor(`var(--cso-ui-${key})`, tokens) ?? '');
  const surface = read('surface') ?? read('comp-background-primary') ?? [255, 255, 255] as const;
  const inverse = resolveThemeColor('var(--cso-ui-font-on-primary)', tokens) ?? '#ffffff';
  const overlay = colorChannels(designColors[theme]['--cso-ui-interactive-pressed'])!;
  for (const tone of ['primary', 'success', 'warning', 'alert', 'danger', 'info']) {
    output[`--cso-ui-on-${tone}`] = inverse;
    output[`--cso-ui-on-${tone}-pressed`] = inverse;
    const base = read(tone);
    if (!base) {
      const original = resolveThemeColor(`var(--cso-ui-${tone})`, tokens);
      if (original) output[`--cso-ui-${tone}-text`] = original;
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
    // Approved button policy: inverse labels, >3:1 in both rest and pressed states.
    // These button surfaces are separate from the original semantic/brand color.
    const foreground = colorChannels(inverse);
    if (!foreground) continue;
    for (let step = 0; step <= 255; step++) {
      const solid = mixColor([0, 0, 0], base, step / 255);
      const solidPressed = mixColor(overlay, solid, 25 / 255);
      if (colorContrast(foreground, solid) > 3 && colorContrast(foreground, solidPressed) > 3) {
        output[`--cso-ui-button-${tone}-bg`] = colorHex(solid);
        output[`--cso-ui-button-${tone}-pressed-bg`] = colorHex(solidPressed);
        break;
      }
    }
  }
  return output;
}
