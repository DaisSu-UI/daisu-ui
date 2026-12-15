import type { ImageEditorAdapter } from './imageEditorAdapter.js';
import { ConfigRoot, ConfigFrame } from './primitives/Config.js';

import type { ReactNode } from '@lynx-js/react';
import type { CSSProperties } from '@lynx-js/types';

import type { UiLocaleInput } from './locale.js';
import type { UiEnvironmentInput } from './environmentModel.js';
import type { ImageSaveAdapter } from './imageSave.js';
import type { HapticAdapter, HapticFeedbackOptions } from './haptics.js';

import type {
  ConfigButtonDefaults,
  ConfigProviderTheme,
  ConfigProviderThemeVars,
  ConfigProviderValue,
  ConfigTagDefaults,
  MotionConfig,
  InputKeyboardAvoidance,
} from './configContext.js';

export { useConfigProvider } from './configContext.js';
export type {
  ConfigButtonDefaults,
  ConfigProviderTheme,
  ConfigProviderThemeVars,
  ConfigProviderValue,
  ConfigTagDefaults,
  MotionConfig,
  MotionDurations,
  InputKeyboardAvoidance,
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
  /** 委托滚动容器处理键盘避让，阻止输入框平移整个 LynxView；null 恢复原生避让。 */
  keyboardAvoidance?: InputKeyboardAvoidance | null;
  /** 图片保存宿主适配器；undefined 继承上层，null 禁用本作用域保存。 */
  imageSaveAdapter?: ImageSaveAdapter | null;
  /** App image preparation/export; undefined inherits, null disables. */
  imageEditorAdapter?: ImageEditorAdapter | null;
  /** 可选触感适配器；undefined 继承，null 禁用。不自动为按钮添加震动。 */
  hapticAdapter?: HapticAdapter | null;
  /** 本作用域触感开关与最小间隔；未配置时继承，不影响宿主全局开关。 */
  hapticFeedback?: HapticFeedbackOptions;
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
