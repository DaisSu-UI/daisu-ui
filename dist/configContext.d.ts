import type { ImageEditorAdapter } from './imageEditorAdapter.js';
import type { KeyboardStore } from './keyboardStore.js';
import type { UiLocale } from './locale.js';
import type { ButtonProps } from "./Button.jsx";
import type { TagProps } from "./Tag.jsx";
import type { UiEnvironment } from './environmentModel.js';
import type { NodesRef } from '@lynx-js/types';
import type { ImageSaveAdapter } from './imageSave.js';
import type { HapticAdapter, HapticFeedbackOptions } from './haptics.js';
/** Delegates keyboard avoidance to a containing scroll viewport; callbacks run on the background thread. */
export type InputKeyboardAvoidance = {
    onFocus?: (input: NodesRef) => void;
    onBlur?: (input: NodesRef) => void;
    onInput?: (input: NodesRef) => void;
    onKeyboardHeightChange?: (event: {
        height: number;
    }) => void;
};
export type ConfigProviderTheme = 'light' | 'dark';
declare const motionDurationDefaults: {
    readonly transition: 300;
    readonly popup: 300;
    readonly overlay: 300;
    readonly datetimePicker: 300;
    readonly calendar: 200;
    readonly actionSheet: 200;
    readonly dialog: 200;
    readonly popover: 200;
    readonly tooltip: 200;
    readonly keyboard: 300;
    readonly imagePreview: 300;
    readonly videoPreview: 300;
    readonly toast: 200;
    readonly notify: 300;
    readonly collapse: 300;
};
/** Scoped animation durations, in milliseconds. Zero disables a component's transition. */
export type MotionDurations = Partial<Record<keyof typeof motionDurationDefaults, number>>;
export type MotionConfig = {
    enabled: boolean;
    reducedMotion: boolean;
    durations?: MotionDurations;
};
export type ConfigButtonDefaults = Pick<ButtonProps, 'size' | 'tone' | 'round' | 'variant' | 'effect' | 'glass'>;
export type ConfigTagDefaults = Pick<TagProps, 'size' | 'variant' | 'round'>;
export type ConfigProviderThemeVars = Partial<Record<'brand' | 'primary' | 'onPrimary' | 'success' | 'onSuccess' | 'warning' | 'onWarning' | 'alert' | 'onAlert' | 'danger' | 'onDanger' | 'info' | 'onInfo' | 'canvas' | 'canvasAmbient' | 'surface' | 'surfaceRaised' | 'surfaceMuted' | 'surfaceVeil' | 'surfaceFilm' | 'text' | 'textRegular' | 'textMuted' | 'textPlaceholder' | 'textFaint' | 'line' | 'lineStrong' | 'rule' | 'primaryPressed' | 'primarySoft' | 'primarySoftPressed' | 'backdropSubtle' | 'backdrop' | 'backdropHeavy' | 'buttonPrimaryBg' | 'buttonPrimaryColor' | 'buttonHeight' | 'buttonRadius' | 'buttonFontSize' | 'cellTitleColor', string | number>> & {
    [key: `--cso-ui-${string}`]: string | number | undefined;
};
export type ConfigProviderValue = {
    environment: UiEnvironment;
    locale: UiLocale;
    theme: ConfigProviderTheme;
    themeVars: Record<string, string>;
    button: ConfigButtonDefaults;
    tag: ConfigTagDefaults;
    /** Effective explicit tokens captured at the source of a native portal. */
    tokens: Record<string, string>;
    motion: MotionConfig;
    keyboardAvoidance?: InputKeyboardAvoidance | null;
    /** 图片保存宿主能力；undefined 继承，null 显式禁用。 */
    imageSaveAdapter?: ImageSaveAdapter | null;
    imageEditorAdapter?: ImageEditorAdapter | null;
    hapticAdapter?: HapticAdapter | null;
    hapticFeedback?: HapticFeedbackOptions;
    /** @internal Scope captured with native portal configuration. */
    keyboardScope?: KeyboardStore;
};
export declare const ConfigContext: import("react").Context<ConfigProviderValue | undefined>;
/** Reads the nearest scoped configuration; updates are driven by Provider props. */
export declare function useConfigProvider(): ConfigProviderValue;
export declare function resolveMotionDuration(motion: MotionConfig, component: keyof MotionDurations): number;
export declare function useMotionDuration(component: keyof MotionDurations): number;
export declare function configThemeVars(input: ConfigProviderThemeVars | undefined): Record<string, string>;
export {};
