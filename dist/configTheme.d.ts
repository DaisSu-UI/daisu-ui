import type { ConfigProviderTheme } from './configContext.js';
/** Legacy component aliases. Canonical roles are defined by designTokens.ts. */
declare const colors: {
    light: {
        canvas: string;
        surface: string;
        'surface-muted': string;
        text: string;
        'text-regular': string;
        'text-muted': string;
        'text-placeholder': string;
        line: string;
        'line-strong': string;
        'divider-line-color': string;
        disclosure: string;
        primary: string;
        success: string;
        info: string;
        danger: string;
        hero: string;
        'hero-text': string;
        'hero-muted': string;
    };
    dark: {
        canvas: string;
        surface: string;
        'surface-muted': string;
        text: string;
        'text-regular': string;
        'text-muted': string;
        'text-placeholder': string;
        line: string;
        'line-strong': string;
        'divider-line-color': string;
        disclosure: string;
        primary: string;
        success: string;
        info: string;
        danger: string;
        hero: string;
        'hero-text': string;
        'hero-muted': string;
    };
};
/** Semantic roles shared by all Daisu surfaces. Values are owned here, never in primitives. */
declare const roles: {
    readonly light: {
        readonly 'canvas-ambient': "#e9eef3";
        readonly 'surface-raised': "var(--cso-ui-comp-background-primary)";
        readonly 'surface-veil': "rgba(255,255,255,.72)";
        readonly 'surface-film': "rgba(255,255,255,.4)";
        readonly 'text-faint': "var(--cso-ui-font-fourth)";
        readonly 'backdrop-subtle': "rgba(0,0,0,.2)";
        readonly backdrop: "rgba(0,0,0,.5)";
        readonly 'backdrop-heavy': "rgba(0,0,0,.8)";
        readonly rule: "var(--cso-ui-comp-divider)";
    };
    readonly dark: {
        readonly 'canvas-ambient': "#090d10";
        readonly 'surface-raised': "var(--cso-ui-background-fourth)";
        readonly 'surface-veil': "rgba(28,33,38,.72)";
        readonly 'surface-film': "rgba(28,33,38,.4)";
        readonly 'text-faint': "var(--cso-ui-font-fourth)";
        readonly 'backdrop-subtle': "rgba(0,0,0,.3)";
        readonly backdrop: "rgba(0,0,0,.6)";
        readonly 'backdrop-heavy': "rgba(0,0,0,.85)";
        readonly rule: "var(--cso-ui-comp-divider)";
    };
};
type SemanticTone = 'primary' | 'success' | 'warning' | 'alert' | 'danger' | 'info';
export type SemanticToken = keyof typeof colors.light | keyof typeof roles.light | SemanticTone | `${SemanticTone}-${'pressed' | 'soft' | 'soft-pressed' | 'text'}` | `on-${SemanticTone}` | `on-${SemanticTone}-pressed`;
export declare const semanticTokenGroups: {
    readonly surface: readonly ["canvas", "canvas-ambient", "surface", "surface-raised", "surface-muted", "surface-veil", "surface-film"];
    readonly content: readonly ["text", "text-regular", "text-muted", "text-placeholder", "text-faint"];
    readonly action: readonly ["primary", "primary-pressed", "primary-soft", "primary-soft-pressed", "on-primary", "success", "on-success", "warning", "on-warning", "alert", "on-alert", "danger", "on-danger", "info", "on-info"];
    readonly structure: readonly ["line", "line-strong", "rule"];
    readonly backdrop: readonly ["backdrop-subtle", "backdrop", "backdrop-heavy"];
};
export declare function configThemeTokens(theme: ConfigProviderTheme, overrides?: Record<string, string>): Record<string, string>;
export declare function configThemeAppearance(theme: ConfigProviderTheme): Record<string, string>;
export {};
