import type { ConfigProviderTheme } from './configContext.js';
import { brandColorRoles, designColors, designDimensions } from './designTokens.js';
import { semanticThemeTokens } from './semanticTheme.js';
import { colorChannels, colorHex, resolveThemeColor } from './colorModel.js';

/** Legacy component aliases. Canonical roles are defined by designTokens.ts. */
const colors = {
  light: {
    canvas: 'var(--cso-ui-background-secondary)',
    surface: 'var(--cso-ui-comp-background-primary)',
    'surface-muted': 'var(--cso-ui-comp-background-tertiary)',
    text: 'var(--cso-ui-font-primary)',
    'text-regular': 'var(--cso-ui-font-secondary)',
    'text-muted': 'var(--cso-ui-font-tertiary)',
    'text-placeholder': 'var(--cso-ui-font-fourth)',
    line: 'var(--cso-ui-comp-divider)',
    'line-strong': 'var(--cso-ui-comp-divider)',
    'divider-line-color': 'var(--cso-ui-comp-divider)',
    disclosure: 'var(--cso-ui-icon-tertiary)',
    primary: 'var(--cso-ui-brand)',
    success: 'var(--cso-ui-confirm)',
    info: 'var(--cso-ui-font-emphasize)',
    danger: 'var(--cso-ui-warning)',
    hero: '#17212e',
    'hero-text': '#fff',
    'hero-muted': '#d5dbe4',
  },
  dark: {
    canvas: 'var(--cso-ui-background-secondary)',
    surface: 'var(--cso-ui-comp-background-primary)',
    'surface-muted': 'var(--cso-ui-comp-background-tertiary)',
    text: 'var(--cso-ui-font-primary)',
    'text-regular': 'var(--cso-ui-font-secondary)',
    'text-muted': 'var(--cso-ui-font-tertiary)',
    'text-placeholder': 'var(--cso-ui-font-fourth)',
    line: 'var(--cso-ui-comp-divider)',
    'line-strong': 'var(--cso-ui-comp-divider)',
    'divider-line-color': 'var(--cso-ui-comp-divider)',
    disclosure: 'var(--cso-ui-icon-tertiary)',
    primary: 'var(--cso-ui-brand)',
    success: 'var(--cso-ui-confirm)',
    info: 'var(--cso-ui-font-emphasize)',
    danger: 'var(--cso-ui-warning)',
    hero: '#0c1117',
    'hero-text': '#f7f9fc',
    'hero-muted': '#b4c0d0',
  },
};
/** Semantic roles shared by all Daisu surfaces. Values are owned here, never in primitives. */
const roles = {
  light: {
    'canvas-ambient': '#e9eef3',
    'surface-raised': 'var(--cso-ui-comp-background-primary)',
    'surface-veil': 'rgba(255,255,255,.72)',
    'surface-film': 'rgba(255,255,255,.4)',
    'text-faint': 'var(--cso-ui-font-fourth)',
    'backdrop-subtle': 'rgba(0,0,0,.2)',
    backdrop: 'rgba(0,0,0,.5)',
    'backdrop-heavy': 'rgba(0,0,0,.8)',
    rule: 'var(--cso-ui-comp-divider)',
  },
  dark: {
    'canvas-ambient': '#090d10',
    'surface-raised': 'var(--cso-ui-background-fourth)',
    'surface-veil': 'rgba(28,33,38,.72)',
    'surface-film': 'rgba(28,33,38,.4)',
    'text-faint': 'var(--cso-ui-font-fourth)',
    'backdrop-subtle': 'rgba(0,0,0,.3)',
    backdrop: 'rgba(0,0,0,.6)',
    'backdrop-heavy': 'rgba(0,0,0,.85)',
    rule: 'var(--cso-ui-comp-divider)',
  },
} as const;
type SemanticTone = 'primary' | 'success' | 'warning' | 'alert' | 'danger' | 'info';
export type SemanticToken = keyof typeof colors.light | keyof typeof roles.light | SemanticTone
  | `${SemanticTone}-${'pressed' | 'soft' | 'soft-pressed' | 'text'}`
  | `on-${SemanticTone}` | `on-${SemanticTone}-pressed`;
export const semanticTokenGroups = {
  surface: [
    'canvas',
    'canvas-ambient',
    'surface',
    'surface-raised',
    'surface-muted',
    'surface-veil',
    'surface-film',
  ],
  content: ['text', 'text-regular', 'text-muted', 'text-placeholder', 'text-faint'],
  action: [
    'primary',
    'primary-pressed',
    'primary-soft',
    'primary-soft-pressed',
    'on-primary',
    'success',
    'on-success',
    'warning',
    'on-warning',
    'alert',
    'on-alert',
    'danger',
    'on-danger',
    'info',
    'on-info',
  ],
  structure: ['line', 'line-strong', 'rule'],
  backdrop: ['backdrop-subtle', 'backdrop', 'backdrop-heavy'],
} as const satisfies Record<string, readonly SemanticToken[]>;
export function configThemeTokens(theme: ConfigProviderTheme, overrides: Record<string, string> = {}): Record<string, string> {
  const defaults = {
    ...designDimensions,
    ...designColors[theme],
    ...Object.fromEntries(
      Object.entries({ ...colors[theme], ...roles[theme] }).map(([key, value]) => [
        `--cso-ui-${key}`,
        value,
      ]),
    ),
    ...configThemeAppearance(theme),
  };
  const brand = colorChannels(resolveThemeColor('var(--cso-ui-brand)', { ...defaults, ...overrides }) ?? '');
  const palette: Record<string, string> = { ...defaults };
  if (brand) {
    for (const [key, alpha] of Object.entries(brandColorRoles)) {
      palette[key] = colorHex(brand) + alpha[theme].toString(16).padStart(2, '0');
    }
  }
  return { ...palette, ...semanticThemeTokens(theme, { ...palette, ...overrides }), ...overrides };
}
export function configThemeAppearance(theme: ConfigProviderTheme): Record<string, string> {
  return {
    '--cso-ui-navbar-title-font-size': 'var(--cso-ui-title-s-font-size)',
    '--cso-ui-navbar-title-font-weight': 'var(--cso-ui-title-s-font-weight)',
    '--cso-ui-popup-title-font-size': 'var(--cso-ui-title-s-font-size)',
    '--cso-ui-popup-title-font-weight': 'var(--cso-ui-title-s-font-weight)',
    '--cso-ui-button-pressed-opacity': '1',
    '--cso-ui-button-font-weight': 'var(--cso-ui-body-l-font-weight)',
    // Field CSS falls back to the enclosing Cell's size (medium 14/20, large 16/24).
    // Defining these defaults here would mask that size; explicit themeVars still win.
    '--cso-ui-light-display': theme === 'light' ? 'flex' : 'none',
    '--cso-ui-dark-display': theme === 'dark' ? 'flex' : 'none',
    '--cso-ui-layer-close-bg': theme === 'dark' ? '#3a3a3c' : '#e5e5ea',
    '--cso-ui-layer-close-color': 'var(--cso-ui-icon-secondary)',
    '--cso-ui-navbar-back-icon-color': 'var(--cso-ui-icon-secondary)',
    '--cso-ui-glass-background': theme === 'dark' ? 'rgba(58,58,60,.35)' : 'rgba(232,236,239,.35)',
    '--cso-ui-disabled-text': 'var(--cso-ui-font-fourth)',
    '--cso-ui-avatar-bg': theme === 'dark' ? 'var(--cso-ui-surface-muted)' : 'var(--cso-ui-line)',
    '--cso-ui-avatar-text':
      theme === 'dark'
        ? 'var(--cso-ui-text)'
        : 'var(--cso-ui-text-auxiliary,var(--cso-ui-text-muted))',
    '--cso-ui-avatar-collapse-bg': theme === 'dark' ? 'var(--cso-ui-surface-muted)' : '#ebedf0',
    '--cso-ui-avatar-collapse-color': 'var(--cso-ui-text-muted)',
    '--cso-ui-tag-default-color': 'var(--cso-ui-font-secondary)',
    ...Object.fromEntries(
      Object.entries({
        default: '#f2f3f5',
        primary: 'var(--cso-ui-primary-soft)',
        danger: 'var(--cso-ui-danger-soft)',
        warning: 'var(--cso-ui-warning-soft)',
        alert: 'var(--cso-ui-alert-soft)',
        success: 'var(--cso-ui-success-soft)',
        volcano: '#fff2e8',
        lightblue: '#e8fbff',
        cyan: '#f4fbfd',
        pink: '#fff0f5',
        purple: '#f9f5ff',
      }).map(([key, value]) => [
        `--cso-ui-tag-light-${key}-bg`,
        theme === 'dark' && !['primary', 'danger', 'warning', 'alert', 'success'].includes(key) ? 'var(--cso-ui-surface-muted)' : value,
      ]),
    ),
    '--cso-ui-picker-fade-top':
      theme === 'dark'
        ? 'linear-gradient(0deg,rgba(0,0,0,.2),rgba(0,0,0,.85))'
        : 'linear-gradient(0deg,rgba(255,255,255,.2),rgba(255,255,255,.85))',
    '--cso-ui-picker-fade-bottom':
      theme === 'dark'
        ? 'linear-gradient(180deg,rgba(0,0,0,.2),rgba(0,0,0,.85))'
        : 'linear-gradient(180deg,rgba(255,255,255,.2),rgba(255,255,255,.85))',
  };
}
