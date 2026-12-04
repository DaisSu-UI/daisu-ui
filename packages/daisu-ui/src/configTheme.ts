import type { ConfigProviderTheme } from './configContext.js';

/** Neutral colors match Flutter core/theme/design_tokens.dart and AppColors. */
const colors = {
  light: {
    canvas: '#f1f5f8',
    surface: '#fff',
    'surface-muted': '#f1f5f8',
    text: '#303133',
    'text-regular': '#606266',
    'text-muted': '#909399',
    'text-placeholder': '#a8abb2',
    line: '#e5eaee',
    'line-strong': '#dddbdb',
    'divider-line-color': 'rgba(126,134,142,0.08)',
    disclosure: '#aeaeb2',
    primary: '#f86100',
    'on-primary': '#fff',
    success: '#1f9d67',
    info: '#236fd4',
    warning: '#b86b00',
    danger: '#d63b47',
    hero: '#17212e',
    'hero-text': '#fff',
    'hero-muted': '#d5dbe4',
  },
  dark: {
    canvas: '#0f1418',
    surface: '#1c2126',
    'surface-muted': '#12171b',
    text: '#e6e8eb',
    'text-regular': '#babec5',
    'text-muted': '#8a8f99',
    'text-placeholder': '#6b7280',
    line: '#2a2f35',
    'line-strong': '#494a4a',
    'divider-line-color': 'rgba(126,134,142,0.16)',
    disclosure: '#636366',
    primary: '#ff812e',
    'on-primary': '#16110d',
    success: '#56c891',
    info: '#78aeff',
    warning: '#f0b450',
    danger: '#ff7f8a',
    hero: '#0c1117',
    'hero-text': '#f7f9fc',
    'hero-muted': '#b4c0d0',
  },
};
/** Semantic roles shared by all Daisu surfaces. Values are owned here, never in primitives. */
const roles = {
  light: {
    'canvas-ambient': '#e9eef3',
    'surface-raised': '#fff',
    'surface-veil': 'rgba(255,255,255,.72)',
    'surface-film': 'rgba(255,255,255,.4)',
    'text-faint': '#c0c4cc',
    'on-success': '#fff',
    'on-warning': '#fff',
    'on-danger': '#fff',
    'on-info': '#fff',
    'primary-pressed': '#db5500',
    'primary-soft': '#fff3eb',
    'primary-soft-pressed': '#ffe6d5',
    'success-pressed': '#198458',
    'success-soft': '#f3fbf9',
    'success-soft-pressed': '#e2f5ed',
    'warning-pressed': '#9e5c00',
    'warning-soft': '#fff6eb',
    'warning-soft-pressed': '#ffecd2',
    'danger-pressed': '#bd2d3a',
    'danger-soft': '#fff5f5',
    'danger-soft-pressed': '#ffe4e6',
    'backdrop-subtle': 'rgba(0,0,0,.2)',
    backdrop: 'rgba(0,0,0,.5)',
    'backdrop-heavy': 'rgba(0,0,0,.8)',
    rule: 'rgba(126,134,142,.16)',
  },
  dark: {
    'canvas-ambient': '#090d10',
    'surface-raised': '#282e35',
    'surface-veil': 'rgba(28,33,38,.72)',
    'surface-film': 'rgba(28,33,38,.4)',
    'text-faint': '#4b5563',
    'on-success': '#10251b',
    'on-warning': '#2b1d09',
    'on-danger': '#300f15',
    'on-info': '#0d1c31',
    'primary-pressed': '#ff9a57',
    'primary-soft': '#342319',
    'primary-soft-pressed': '#463022',
    'success-pressed': '#79d7a8',
    'success-soft': '#182d24',
    'success-soft-pressed': '#203c30',
    'warning-pressed': '#f5c879',
    'warning-soft': '#302719',
    'warning-soft-pressed': '#423521',
    'danger-pressed': '#ff9ca4',
    'danger-soft': '#321d23',
    'danger-soft-pressed': '#45262e',
    'backdrop-subtle': 'rgba(0,0,0,.3)',
    backdrop: 'rgba(0,0,0,.6)',
    'backdrop-heavy': 'rgba(0,0,0,.85)',
    rule: 'rgba(126,134,142,.24)',
  },
} as const;
export type SemanticToken = keyof typeof colors.light | keyof typeof roles.light;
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
    'danger',
    'on-danger',
    'info',
    'on-info',
  ],
  structure: ['line', 'line-strong', 'rule'],
  backdrop: ['backdrop-subtle', 'backdrop', 'backdrop-heavy'],
} as const satisfies Record<string, readonly SemanticToken[]>;
export function configThemeTokens(theme: ConfigProviderTheme): Record<string, string> {
  return {
    ...Object.fromEntries(
      Object.entries({ ...colors[theme], ...roles[theme] }).map(([key, value]) => [
        `--cso-ui-${key}`,
        value,
      ]),
    ),
    ...configThemeAppearance(theme),
  };
}
export function configThemeAppearance(theme: ConfigProviderTheme): Record<string, string> {
  return {
    '--cso-ui-light-display': theme === 'light' ? 'flex' : 'none',
    '--cso-ui-dark-display': theme === 'dark' ? 'flex' : 'none',
    '--cso-ui-layer-close-bg': theme === 'dark' ? '#3a3a3c' : '#e5e5ea',
    '--cso-ui-layer-close-color': theme === 'dark' ? '#fff' : '#8e8e93',
    '--cso-ui-glass-background': theme === 'dark' ? 'rgba(58,58,60,.35)' : 'rgba(232,236,239,.35)',
    '--cso-ui-disabled-text': theme === 'dark' ? '#4b5563' : '#c0c4cc',
    '--cso-ui-avatar-bg': theme === 'dark' ? 'var(--cso-ui-surface-muted)' : 'var(--cso-ui-line)',
    '--cso-ui-avatar-text':
      theme === 'dark'
        ? 'var(--cso-ui-text)'
        : 'var(--cso-ui-text-auxiliary,var(--cso-ui-text-muted))',
    '--cso-ui-avatar-collapse-bg': theme === 'dark' ? 'var(--cso-ui-surface-muted)' : '#ebedf0',
    '--cso-ui-avatar-collapse-color': 'var(--cso-ui-text-muted)',
    '--cso-ui-tag-default-color': theme === 'dark' ? '#babec5' : '#606266',
    ...Object.fromEntries(
      Object.entries({
        default: '#f2f3f5',
        primary: 'var(--cso-ui-primary-soft)',
        danger: '#fff5f5',
        warning: '#fff6eb',
        success: '#f3fbf9',
        volcano: '#fff2e8',
        lightblue: '#e8fbff',
        cyan: '#f4fbfd',
        pink: '#fff0f5',
        purple: '#f9f5ff',
      }).map(([key, value]) => [
        `--cso-ui-tag-light-${key}-bg`,
        theme === 'dark' ? 'var(--cso-ui-surface-muted)' : value,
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
