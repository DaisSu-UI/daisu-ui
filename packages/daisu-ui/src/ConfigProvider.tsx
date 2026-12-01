import { ConfigRoot, ConfigFrame } from './primitives/Config.js';

import type { ReactNode } from '@lynx-js/react';
import type { CSSProperties } from '@lynx-js/types';

import type { UiLocaleInput } from './locale.js';
import type { UiEnvironmentInput } from './environmentModel.js';

import type {
  ConfigButtonDefaults,
  ConfigProviderTheme,
  ConfigProviderThemeVars,
  ConfigProviderValue,
  ConfigTagDefaults,
  MotionConfig,
} from './configContext.js';

export { useConfigProvider } from './configContext.js';
export type {
  ConfigButtonDefaults,
  ConfigProviderTheme,
  ConfigProviderThemeVars,
  ConfigProviderValue,
  ConfigTagDefaults,
  MotionConfig,
} from './configContext.js';

export type ConfigProviderProps = {
  /** Host environment; omitted fields follow the enclosing provider or host. */
  environment?: UiEnvironmentInput;
  /** Override system scaling for this scope (1 keeps the design font sizes). */
  fontScale?: number;
  locale?: UiLocaleInput;
  theme?: ConfigProviderTheme;
  themeVars?: ConfigProviderThemeVars;
  button?: ConfigButtonDefaults;
  tag?: ConfigTagDefaults;
  motion?: Partial<MotionConfig>;
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
};

export function ConfigProvider(props: ConfigProviderProps) {
  return (
    <ConfigRoot
      {...props}
      render={({ config, scope, className, style, children }) => (
        <ConfigFrame
          className={`ui-config-provider theme-${config.theme} ${className}`}
          style={{ ...style, ...scope }}
        >
          {children}
        </ConfigFrame>
      )}
    />
  );
}
