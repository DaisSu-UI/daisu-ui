import { useContext, useState } from '@lynx-js/react';
import type { ReactNode } from '@lynx-js/react';
import { useLocale } from './useLocale.js';
import { FormFieldContext } from './formContext.js';
import { Icon } from './Icon.js';
import { Loading } from './Loading.js';
import type { LoadingProps } from './Loading.js';
import { loadingDimension } from './loadingModel.js';
import {
  SwitchRoot,
  SwitchTrack,
  SwitchThumb,
  SwitchLabel,
  useSwitchState,
} from './primitives/Switch.js';
import type { SwitchRootProps } from './primitives/Switch.js';
export type { SwitchValue } from './primitives/Switch.js';

import type { GlassEffectProps } from './buttonEffect.js';
import { GlassBackdrop } from './GlassSurface.js';
import { useHapticFeedback } from './useHapticFeedback.js';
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

function SwitchVisual({
  activeColor,
  inactiveColor,
  activeText,
  inactiveText,
  activeIcon,
  inactiveIcon,
  activeActionIcon,
  inactiveActionIcon,
  loadingProps,
  effect,
  glass,
  onThumbLayout,
}: SwitchProps & { onThumbLayout: (width: number) => void }) {
  const { checked, loading, pending, dragOffset } = useSwitchState();
  const isGlass = effect === 'glass';
  const icon = checked ? activeIcon : inactiveIcon,
    actionIcon = checked ? activeActionIcon : inactiveActionIcon;
  return (
    <>
      <SwitchTrack
        className="ui-switch-track"
        style={{ backgroundColor: checked ? activeColor : inactiveColor }}
      />
      <SwitchLabel className="ui-switch-label">
        {icon ? (
          typeof icon === 'string' ? (
            <Icon name={icon} size={13} color="var(--cso-ui-on-primary)" />
          ) : (
            icon
          )
        ) : (
          <text>{checked ? activeText : inactiveText}</text>
        )}
      </SwitchLabel>
      <SwitchThumb
        className={`ui-switch-action ${dragOffset !== undefined ? 'ui-switch-action-dragging' : ''}`}
        style={dragOffset !== undefined ? { transform: `translate(${dragOffset}px, -50%) scale(1.08)` } : undefined}
        bindlayoutchange={isGlass ? event => {
          'background only';
          onThumbLayout(event.detail.width);
        } : undefined}
      >
        {isGlass ? <GlassBackdrop glass={glass} thick /> : null}
        {loading || pending ? (
          <Loading size={14} color={activeColor ?? 'var(--cso-ui-primary)'} {...loadingProps} />
        ) : actionIcon ? (
          typeof actionIcon === 'string' ? (
            <Icon
              name={actionIcon}
              size={16}
              color={
                checked
                  ? (activeColor ?? 'var(--cso-ui-primary)')
                  : 'var(--cso-ui-text-placeholder)'
              }
            />
          ) : (
            actionIcon
          )
        ) : null}
      </SwitchThumb>
    </>
  );
}

/** Daisu theme composition; value and async guard behavior belongs to SwitchRoot. */
export function Switch({
  size = 26,
  shape = 'round',
  disabled: disabledProp,
  className = '',
  style,
  accessibilityLabel,
  effect,
  glass,
  enableHapticFeedback = true,
  hapticFeedbackType = 'selection',
  ...props
}: SwitchProps) {
  const feedback = useHapticFeedback({ enabled: enableHapticFeedback });
  const dimension = loadingDimension(size);
  const pixels = /^\d+(?:\.\d+)?px$/.test(dimension) ? Number.parseFloat(dimension) : undefined;
  const field = useContext(FormFieldContext),
    { t } = useLocale();
  const [width, setWidth] = useState(0);
  const [thumbWidth, setThumbWidth] = useState(0);
  const minWidth = pixels === undefined ? undefined : Math.max(40, pixels * 1.8 + 4);
  const resolvedThumbWidth = thumbWidth || pixels || 0;
  const thumbTravel = effect === 'glass' && resolvedThumbWidth > 0
    ? Math.max(0, (width || minWidth || 0) - resolvedThumbWidth - 4)
    : 0;
  return (
    <SwitchRoot
      {...props}
      onChange={event => {
        'background only';
        props.onChange?.(event);
        void feedback(hapticFeedbackType);
      }}
      disabled={disabledProp ?? field?.disabled ?? false}
      accessibilityLabel={accessibilityLabel ?? t('switch.label')}
      thumbTravel={thumbTravel}
      viewProps={effect === 'glass' ? { bindlayoutchange: event => {
        'background only';
        setWidth(event.detail.width);
      } } : undefined}
      className={({ checked, disabled }) =>
        `ui-switch ui-switch-${shape} ${effect === 'glass' ? 'ui-switch-glass' : ''} ${checked ? 'ui-switch-active' : ''} ${disabled ? 'ui-switch-disabled' : ''} ${className}`
      }
      style={{ '--ui-switch-size': dimension, ...(minWidth === undefined ? {} : { minWidth: `${minWidth}px` }), ...style }}
    >
      <SwitchVisual {...props} effect={effect} glass={glass} onThumbLayout={setThumbWidth} />
    </SwitchRoot>
  );
}
