import { KeyboardContext } from '../keyboardScope.js';
import { createKeyboardStore } from '../keyboardStore.js';
import type { ConfigProviderProps } from '../ConfigProvider.js';
import { useContext, useMemo, useState } from '@lynx-js/react';
import type { ReactNode } from '@lynx-js/react';
import type { CSSProperties } from '@lynx-js/types';
import { resolveLocale } from '../locale.js';

import { ConfigContext, configThemeVars } from '../configContext.js';
import type {
  ConfigButtonDefaults,
  ConfigProviderTheme,
  ConfigProviderThemeVars,
  ConfigProviderValue,
  ConfigTagDefaults,
  MotionConfig,
} from '../configContext.js';
import { configThemeTokens } from '../configTheme.js';
import { designDimensions } from '../designTokens.js';
import { useUiEnvironment } from '../useUiEnvironment.js';
import { resolveUiEnvironment, scaledFontLength, scaledLineLength, typographyTokens } from '../environmentModel.js';
export { useConfigProvider } from '../configContext.js';
export type {
  ConfigButtonDefaults,
  ConfigProviderTheme,
  ConfigProviderThemeVars,
  ConfigProviderValue,
  ConfigTagDefaults,
  MotionConfig,
} from '../configContext.js';

export type ConfigRootState = {
  config: ConfigProviderValue;
  scope: Record<string, string>;
  className: string;
  style?: CSSProperties;
  children?: ReactNode;
};
export type ConfigRootProps = ConfigProviderProps & {
  render: (state: ConfigRootState) => ReactNode;
};
export function ConfigRoot({
  environment: environmentInput,
  fontScale,
  locale,
  theme,
  themeVars,
  button,
  tag,
  motion,
  keyboardAvoidance,
  imageSaveAdapter,
  imageEditorAdapter,
  hapticAdapter,
  hapticFeedback,
  children,
  className = '',
  style,
  render,
}: ConfigRootProps) {
  const parent = useContext(ConfigContext);
  const ambientKeyboard = useContext(KeyboardContext);
  const [localKeyboard] = useState(createKeyboardStore);
  const keyboardScope = parent?.keyboardScope ?? ambientKeyboard ?? localKeyboard;
  const host = useUiEnvironment(parent?.environment, !parent);
  const environment = useMemo(() => {
    const source = resolveUiEnvironment(environmentInput, host);
    return fontScale === undefined || !Number.isFinite(fontScale) || fontScale <= 0
      ? source : resolveUiEnvironment({ fontScale, fontSizes: {} }, source);
  }, [host, environmentInput, fontScale]);
  const { config, scope } = useMemo(() => {
    const own = configThemeVars({
      ...themeVars,
      ...Object.fromEntries(
        Object.entries(style ?? {})
          .filter(([key, value]) => key.startsWith('--cso-ui-') && value !== undefined)
          .map(([key, value]) => [key, String(value)]),
      ),
    });
    const variables = { ...parent?.themeVars, ...own };
    const themeScope = configThemeTokens(theme ?? parent?.theme ?? 'light', variables);
    const scope = { ...typographyTokens(environment), '--cso-ui-safe-area-top': `${environment.statusBarHeight ?? 0}px`, ...Object.fromEntries(
      Object.entries({ ...designDimensions, ...themeScope }).map(([key, value]) => [key,
        key.endsWith('font-size') ? scaledFontLength(value, environment)!
          : /(?:line-height|button-height)$/.test(key) ? scaledLineLength(value, environment)! : value,
      ]),
    ) };
    const config: ConfigProviderValue = {
      environment,
      keyboardScope,
      locale: resolveLocale(locale, parent?.locale),
      theme: theme ?? parent?.theme ?? 'light',
      themeVars: variables,
      button: {
        ...parent?.button,
        ...Object.fromEntries(
          Object.entries(button ?? {}).filter(([, value]) => value !== undefined),
        ),
        ...(parent?.button.glass || button?.glass ? {
          glass: { ...parent?.button.glass, ...Object.fromEntries(Object.entries(button?.glass ?? {}).filter(([, value]) => value !== undefined)) },
        } : {}),
      },
      tag: {
        ...parent?.tag,
        ...Object.fromEntries(Object.entries(tag ?? {}).filter(([, value]) => value !== undefined)),
      },
      motion: {
        enabled: motion?.enabled ?? parent?.motion.enabled ?? true,
        reducedMotion: motion?.reducedMotion ?? parent?.motion.reducedMotion ?? false,
        durations: {
          ...parent?.motion.durations,
          ...Object.fromEntries(Object.entries(motion?.durations ?? {}).filter(([, value]) => typeof value === 'number' && Number.isFinite(value) && value >= 0)),
        },
      },
      tokens: { ...parent?.tokens, ...scope },
      keyboardAvoidance: keyboardAvoidance === undefined ? parent?.keyboardAvoidance : keyboardAvoidance,
      imageSaveAdapter: imageSaveAdapter === undefined ? parent?.imageSaveAdapter : imageSaveAdapter,
      imageEditorAdapter: imageEditorAdapter === undefined ? parent?.imageEditorAdapter : imageEditorAdapter,
      hapticAdapter: hapticAdapter === undefined ? parent?.hapticAdapter : hapticAdapter,
      hapticFeedback: {
        ...parent?.hapticFeedback,
        ...Object.fromEntries(Object.entries(hapticFeedback ?? {}).filter(([, value]) => value !== undefined)),
        // 子作用域不能重新打开已被祖先禁用的反馈。
        enabled: parent?.hapticFeedback?.enabled !== false && hapticFeedback?.enabled !== false,
      },
    };
    return { config, scope };
  }, [parent, keyboardScope, locale, theme, themeVars, button, tag, motion, keyboardAvoidance, imageSaveAdapter, imageEditorAdapter, hapticAdapter, hapticFeedback, style, environment]);
  return (
    <ConfigContext.Provider value={config}>
      {render({ config, scope, className, style, children })}
    </ConfigContext.Provider>
  );
}
import { createViewPart } from './parts.js';
export const ConfigFrame = createViewPart('ConfigFrame');
