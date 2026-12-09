import { configThemeTokens } from './configTheme.js';
export { semanticTokenGroups } from './configTheme.js';
export type { SemanticToken } from './configTheme.js';

/** The same definitions drive static CSS, scoped providers and native portals. */
export const uiThemes = { light: configThemeTokens('light'), dark: configThemeTokens('dark') };
const light = (name: string) => uiThemes.light[`--cso-ui-${name}`]!;
export const uiTokens = {
  color: {
    canvas: light('canvas'),
    surface: light('surface'),
    text: light('text'),
    textMuted: light('text-muted'),
    line: light('line'),
    primary: light('primary'),
    success: light('success'),
    info: light('info'),
    warning: light('warning'),
    alert: light('alert'),
    danger: light('danger'),
  },
  /** Container levels: image/small container, card/content, top-level panel. */
  radius: { small: 8, medium: 16, large: 32 },
  spacing: { xs: 4, small: 8, medium: 12, large: 16, xl: 24 },
  control: { mini: 28, small: 32, medium: 40, large: 44 },
} as const;

export type UiTokens = typeof uiTokens;
