import type { ReactNode } from '@lynx-js/react';
import type { ButtonEffect, ButtonGlassOptions } from './buttonEffect.js';
export type { ButtonEffect, ButtonGlassOptions } from './buttonEffect.js';
export type ButtonTone = 'primary' | 'success' | 'info' | 'warning' | 'alert' | 'danger' | 'neutral';
export type ButtonVariant = 'solid' | 'plain' | 'dashed' | 'soft' | 'subtle' | 'text';
export type ButtonSize = 'mini' | 'small' | 'medium' | 'large';
export type ButtonProps = {
    label?: string;
    onTap?: () => void;
    tone?: ButtonTone;
    variant?: ButtonVariant;
    /** Native Liquid Glass on supported iOS 26+ hosts; translucent fallback elsewhere. */
    effect?: ButtonEffect;
    glass?: ButtonGlassOptions;
    size?: ButtonSize;
    block?: boolean;
    loading?: boolean;
    disabled?: boolean;
    icon?: ReactNode;
    round?: boolean;
    hairline?: boolean;
    className?: string;
    accessibilityLabel?: string;
};
/** A Lynx-native command button using bindtap rather than browser click events. */
export declare function Button({ label, onTap, tone: toneProp, variant: variantProp, effect: effectProp, glass, size: sizeProp, block, loading, disabled, icon, round: roundProp, hairline, className, accessibilityLabel, }: ButtonProps): import("@lynx-js/react").JSX.Element;
