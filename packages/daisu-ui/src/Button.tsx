import { useConfigProvider } from './configContext.js';
import type { ReactNode } from '@lynx-js/react';
import { GlassSurface } from './GlassSurface.js';
import { ButtonRoot, ButtonLabel, ButtonIcon, ButtonLoading } from './primitives/Button.js';
import { usePressMotion } from './motion/usePressMotion.js';
import { Loading } from './Loading.js';
import { useThemeColor } from './themeColor.js';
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
export function Button({
  label,
  onTap,
  tone: toneProp,
  variant: variantProp,
  effect: effectProp,
  glass,
  size: sizeProp,
  block = false,
  loading = false,
  disabled = false,
  icon,
  round: roundProp,
  hairline = false,
  className = '',
  accessibilityLabel,
}: ButtonProps) {
  const config = useConfigProvider().button;
  const tone = toneProp ?? config.tone ?? 'primary',
    variant = variantProp ?? config.variant ?? 'solid',
    size = sizeProp ?? config.size ?? 'medium',
    round = roundProp ?? config.round ?? false;
  const effect = effectProp ?? config.effect ?? 'default';
  const inactive = disabled || loading;
  const neutral = tone === 'info' || tone === 'neutral';
  const outline = variant === 'subtle' ? 'subtle-outline' : 'outline';
  const sharedText = `var(--cso-ui-${tone}-text, var(--cso-ui-${tone}))`;
  const coloredVariant = !neutral && variant !== 'solid';
  const toneText = coloredVariant && effect !== 'glass'
    ? `var(--cso-ui-button-${tone}-variant-text, var(--cso-ui-${tone}))`
    : sharedText;
  const variantStyle = coloredVariant ? {
    '--ui-button-color': toneText,
    '--ui-button-variant-text': toneText,
    '--ui-button-variant-pressed-text': effect === 'glass'
      ? sharedText
      : `var(--cso-ui-button-${tone}-variant-pressed-text, var(--ui-button-pressed))`,
    '--ui-button-soft': `var(--cso-ui-button-${tone}-soft-bg, var(--cso-ui-${tone}-soft))`,
    '--ui-button-pressed-soft': `var(--cso-ui-button-${tone}-soft-pressed-bg, var(--cso-ui-${tone}-soft-pressed, var(--ui-button-soft)))`,
    '--ui-button-outline': `var(--cso-ui-button-${tone}-${outline}, var(--cso-ui-${tone}))`,
    '--ui-button-pressed-outline': `var(--cso-ui-button-${tone}-${outline}-pressed, var(--ui-button-pressed))`,
  } : undefined;
  const spinnerPaint = neutral
    ? 'var(--cso-ui-text)'
    : variant === 'solid' && effect !== 'glass'
      ? tone === 'primary'
        ? 'var(--cso-ui-button-primary-color, var(--cso-ui-on-primary))'
        : `var(--cso-ui-on-${tone})`
      : toneText;
  const spinnerColor = useThemeColor(spinnerPaint);
  const pressMotion = usePressMotion(!inactive);
  const visual = (<>
      {effect === 'glass' ? <GlassSurface interactive={!inactive} options={glass} /> : null}
      <view className="ui-button-border" user-interaction-enabled={false} native-interaction-enabled={false} />
      <ButtonLoading className="ui-button-spinner">
        <Loading size={20} color={spinnerColor} />
      </ButtonLoading>
      {icon ? (
        <ButtonIcon className="ui-button-icon">
          {typeof icon === 'string' ? <text>{icon}</text> : icon}
        </ButtonIcon>
      ) : null}
      {label ? <ButtonLabel className="ui-button-label">{label}</ButtonLabel> : null}
  </>);
  return (
    <ButtonRoot
      disabled={disabled}
      loading={loading}
      onTap={onTap}
      viewProps={pressMotion}
      style={variantStyle}
      className={({ pressed }) =>
        `ui-button ui-button-${tone} ui-button-${variant} ui-button-${size} ${effect === 'glass' ? 'ui-button-glass' : ''} ${block ? 'ui-button-block' : ''} ${disabled ? 'ui-button-disabled' : ''} ${inactive ? '' : 'ui-button-interactive'} ${pressed ? 'ui-button-pressed' : ''} ${round ? 'ui-button-round' : ''} ${hairline ? 'ui-button-hairline' : ''} ${!label && icon ? 'ui-button-icon-only' : ''} ${className}`
      }
      accessibilityLabel={accessibilityLabel ?? label}
    >
      {size === 'mini' || size === 'small' ? <view className="ui-button-visual">{visual}</view> : visual}
    </ButtonRoot>
  );
}
