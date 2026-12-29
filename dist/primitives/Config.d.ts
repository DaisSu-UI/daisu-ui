import type { ConfigProviderProps } from "../ConfigProvider.jsx";
import type { ReactNode } from '@lynx-js/react';
import type { CSSProperties } from '@lynx-js/types';
import type { ConfigProviderValue } from '../configContext.js';
export { useConfigProvider } from '../configContext.js';
export type { ConfigButtonDefaults, ConfigProviderTheme, ConfigProviderThemeVars, ConfigProviderValue, ConfigTagDefaults, MotionConfig, } from '../configContext.js';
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
export declare function ConfigRoot({ environment: environmentInput, fontScale, locale, theme, themeVars, button, tag, motion, keyboardAvoidance, imageSaveAdapter, imageEditorAdapter, hapticAdapter, hapticFeedback, children, className, style, render, }: ConfigRootProps): import("@lynx-js/react").JSX.Element;
export declare const ConfigFrame: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
