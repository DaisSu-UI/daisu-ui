export { semanticTokenGroups } from './configTheme.js';
export type { SemanticToken } from './configTheme.js';
/** The same definitions drive static CSS, scoped providers and native portals. */
export declare const uiThemes: {
    light: Record<string, string>;
    dark: Record<string, string>;
};
export declare const uiTokens: {
    readonly color: {
        readonly canvas: string;
        readonly surface: string;
        readonly text: string;
        readonly textMuted: string;
        readonly line: string;
        readonly primary: string;
        readonly success: string;
        readonly info: string;
        readonly warning: string;
        readonly alert: string;
        readonly danger: string;
    };
    /** Container levels: image/small container, card/content, top-level panel. */
    readonly radius: {
        readonly small: 8;
        readonly medium: 16;
        readonly large: 32;
    };
    readonly spacing: {
        readonly xs: 4;
        readonly small: 8;
        readonly medium: 12;
        readonly large: 16;
        readonly xl: 24;
    };
    readonly control: {
        readonly mini: 28;
        readonly small: 32;
        readonly medium: 40;
        readonly large: 44;
    };
};
export type UiTokens = typeof uiTokens;
