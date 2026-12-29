import type { ReactNode } from '@lynx-js/react';
import type { LoadingProps } from "./Loading.jsx";
import type { SwitchRootProps } from "./primitives/Switch.jsx";
export type { SwitchValue } from "./primitives/Switch.jsx";
import type { GlassEffectProps } from './buttonEffect.js';
import type { HapticFeedbackProps } from './haptics.js';
export type SwitchProps = GlassEffectProps & HapticFeedbackProps & Omit<SwitchRootProps, 'children' | 'className' | 'viewProps' | 'thumbTravel'> & {
    activeColor?: string;
    inactiveColor?: string;
    size?: number | string;
    shape?: 'round' | 'square';
    loadingProps?: Partial<LoadingProps>;
    activeText?: string;
    inactiveText?: string;
    activeIcon?: string | ReactNode;
    inactiveIcon?: string | ReactNode;
    activeActionIcon?: string | ReactNode;
    inactiveActionIcon?: string | ReactNode;
    className?: string;
};
/** Daisu theme composition; value and async guard behavior belongs to SwitchRoot. */
export declare function Switch({ size, shape, disabled: disabledProp, className, style, accessibilityLabel, effect, glass, enableHapticFeedback, hapticFeedbackType, ...props }: SwitchProps): import("@lynx-js/react").JSX.Element;
