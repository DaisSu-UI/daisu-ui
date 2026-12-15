import type { ImageEditorAdapter } from './imageEditorAdapter.js';
import { createContext, useContext } from '@lynx-js/react';
import type { KeyboardStore } from './keyboardStore.js';
import { zhCN } from './locale.js';
import type { UiLocale } from './locale.js';
import type { ButtonProps } from './Button.js';
import type { TagProps } from './Tag.js';
import { defaultUiEnvironment } from './environmentModel.js';
import type { UiEnvironment } from './environmentModel.js';
import type { NodesRef } from '@lynx-js/types';
import type { ImageSaveAdapter } from './imageSave.js';
import type { HapticAdapter, HapticFeedbackOptions } from './haptics.js';

/** Delegates keyboard avoidance to a containing scroll viewport; callbacks run on the background thread. */
export type InputKeyboardAvoidance = {
  onFocus?: (input: NodesRef) => void;
  onBlur?: (input: NodesRef) => void;
  onInput?: (input: NodesRef) => void;
  onKeyboardHeightChange?: (event: { height: number }) => void;
};

export type ConfigProviderTheme = 'light' | 'dark';
const motionDurationDefaults = {
  transition: 300,
  popup: 300,
  overlay: 300,
  datetimePicker: 300,
  calendar: 200,
  actionSheet: 200,
  dialog: 200,
  popover: 200,
  tooltip: 200,
  keyboard: 300,
  imagePreview: 300,
  videoPreview: 300,
  toast: 200,
  notify: 300,
  collapse: 300,
} as const;

/** Scoped animation durations, in milliseconds. Zero disables a component's transition. */
export type MotionDurations = Partial<Record<keyof typeof motionDurationDefaults, number>>;
export type MotionConfig = { enabled: boolean; reducedMotion: boolean; durations?: MotionDurations };
export type ConfigButtonDefaults = Pick<
  ButtonProps,
  'size' | 'tone' | 'round' | 'variant' | 'effect' | 'glass'
>;
export type ConfigTagDefaults = Pick<TagProps, 'size' | 'variant' | 'round'>;
export type ConfigProviderThemeVars = Partial<
  Record<
    | 'brand'
    | 'primary'
    | 'onPrimary'
    | 'success'
    | 'onSuccess'
    | 'warning'
    | 'onWarning'
    | 'alert'
    | 'onAlert'
    | 'danger'
    | 'onDanger'
    | 'info'
    | 'onInfo'
    | 'canvas'
    | 'canvasAmbient'
    | 'surface'
    | 'surfaceRaised'
    | 'surfaceMuted'
    | 'surfaceVeil'
    | 'surfaceFilm'
    | 'text'
    | 'textRegular'
    | 'textMuted'
    | 'textPlaceholder'
    | 'textFaint'
    | 'line'
    | 'lineStrong'
    | 'rule'
    | 'primaryPressed'
    | 'primarySoft'
    | 'primarySoftPressed'
    | 'backdropSubtle'
    | 'backdrop'
    | 'backdropHeavy'
    | 'buttonPrimaryBg'
    | 'buttonPrimaryColor'
    | 'buttonHeight'
    | 'buttonRadius'
    | 'buttonFontSize'
    | 'cellTitleColor',
    string | number
  >
> & { [key: `--cso-ui-${string}`]: string | number | undefined };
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
export const ConfigContext = createContext<ConfigProviderValue | undefined>(undefined);
const defaults: ConfigProviderValue = {
  environment: defaultUiEnvironment,
  locale: zhCN,
  theme: 'light',
  themeVars: {},
  button: {},
  tag: {},
  tokens: {},
  motion: { enabled: true, reducedMotion: false },
};
/** Reads the nearest scoped configuration; updates are driven by Provider props. */
export function useConfigProvider(): ConfigProviderValue {
  return useContext(ConfigContext) ?? defaults;
}
export function resolveMotionDuration(motion: MotionConfig, component: keyof MotionDurations) {
  return motion.durations?.[component] ?? motionDurationDefaults[component];
}
export function useMotionDuration(component: keyof MotionDurations) {
  return resolveMotionDuration(useConfigProvider().motion, component);
}
const aliases: Record<string, string> = {
  buttonPrimaryBg: 'button-primary-bg',
  buttonPrimaryColor: 'button-primary-color',
  buttonHeight: 'button-height',
  buttonRadius: 'button-radius',
  buttonFontSize: 'button-font-size',
  cellTitleColor: 'cell-title-color',
};
const semantics = new Set([
  'brand',
  'primary',
  'onPrimary',
  'success',
  'onSuccess',
  'warning',
  'onWarning',
  'alert',
  'onAlert',
  'danger',
  'onDanger',
  'info',
  'onInfo',
  'canvas',
  'canvasAmbient',
  'surface',
  'surfaceRaised',
  'surfaceMuted',
  'surfaceVeil',
  'surfaceFilm',
  'text',
  'textRegular',
  'textMuted',
  'textPlaceholder',
  'textFaint',
  'line',
  'lineStrong',
  'rule',
  'primaryPressed',
  'primarySoft',
  'primarySoftPressed',
  'backdropSubtle',
  'backdrop',
  'backdropHeavy',
]);
export function configThemeVars(
  input: ConfigProviderThemeVars | undefined,
): Record<string, string> {
  const output: Record<string, string> = {};
  for (const [name, value] of Object.entries(input ?? {})) {
    if (value === undefined || (typeof value === 'number' && !Number.isFinite(value))) continue;
    const key = name.startsWith('--cso-ui-')
      ? name
      : aliases[name]
        ? `--cso-ui-${aliases[name]}`
        : semantics.has(name)
          ? `--cso-ui-${name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)}`
          : undefined;
    if (!key) continue;
    output[key] =
      typeof value === 'number' && ['buttonHeight', 'buttonRadius', 'buttonFontSize'].includes(name)
        ? `${value}px`
        : String(value);
  }
  if (output['--cso-ui-brand'] !== undefined) output['--cso-ui-primary'] = 'var(--cso-ui-brand)';
  else if (output['--cso-ui-primary'] && !output['--cso-ui-primary'].startsWith('var(')) output['--cso-ui-brand'] = output['--cso-ui-primary'];
  return output;
}
