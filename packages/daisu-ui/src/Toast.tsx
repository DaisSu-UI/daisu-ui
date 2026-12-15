import { useMotionDuration } from './configContext.js';
import { ToastPositionPart, ToastIcon, ToastMsg } from './primitives/Toast.js';
import { ToastRoot } from './primitives/Toast.js';
import type { ToastRootState } from './primitives/Toast.js';

import type { ReactNode } from '@lynx-js/react';
import type { CSSProperties } from '@lynx-js/types';
import { Icon } from './Icon.js';
import { Loading } from './Loading.js';
import { Overlay } from './Overlay.js';
import { RootPortal } from './RootPortal.js';
import { Transition } from './Transition.js';

export type ToastIconType = 'success' | 'error' | 'warning' | 'alert' | 'loading' | 'info';
export type ToastDirection = 'horizontal' | 'vertical';
export type ToastPosition = 'top' | 'middle-top' | 'middle' | 'bottom';
export type ToastLoadingType = 'circular' | 'spinner' | 'dots';
import type { GlassEffectProps } from './buttonEffect.js';
import { GlassBackdrop } from './GlassSurface.js';

export type ToastOptions = GlassEffectProps & {
  msg?: string;
  duration?: number;
  direction?: ToastDirection;
  iconName?: ToastIconType;
  iconSize?: number;
  loadingType?: ToastLoadingType;
  loadingColor?: string;
  loadingSize?: number;
  iconColor?: string;
  position?: ToastPosition;
  zIndex?: number;
  cover?: boolean;
  /** A public Icon name or image URL, rather than an iconfont class. */
  iconClass?: string;
  iconNode?: ReactNode;
  opened?: () => void;
  closed?: () => void;
};
export type ToastProps = ToastOptions & {
  /** 出入场动画时长，单位为毫秒。 */
  animationDuration?: number;
  show?: boolean;
  onChange?: (show: boolean) => void;
  /** Call options override the defaults provided directly as component props. */
  options?: ToastOptions;
  requestKey?: number;
  rootPortal?: boolean;
  className?: string;
  style?: CSSProperties;
};

const icons: Record<Exclude<ToastIconType, 'loading'>, string> = {
  success: 'check-circle',
  error: 'close-circle',
  alert: 'exclamation-circle',
  warning: 'exclamation-circle',
  info: 'info-circle',
};

export function Toast(props: ToastProps) {
  const { animationDuration, ...rest } = props;
  const defaultDuration = useMotionDuration('toast');
  return <ToastRoot {...rest} render={(state) => <ToastVisual {...state} animationDuration={animationDuration ?? defaultDuration} />} />;
}
function ToastVisual({
  animationDuration,
  iconNode,
  iconClass,
  iconSize,
  iconColor,
  iconName,
  loadingSize,
  loadingType,
  loadingColor,
  cover,
  show,
  zIndex,
  position,
  direction,
  className,
  style,
  callbacks,
  msg,
  rootPortal,
  effect,
  glass,
}: ToastRootState & { animationDuration: number }) {
  const icon =
    iconNode ??
    (iconClass ? (
      <Icon name={iconClass} size={iconSize} color={iconColor} />
    ) : iconName === 'loading' ? (
      <Loading size={loadingSize} type={loadingType} color={loadingColor} />
    ) : iconName ? (
      <Icon name={icons[iconName]} size={iconSize} color={iconColor} />
    ) : null);
  const layer = (
    <>
      {cover ? (
        <Overlay
          show={show}
          duration={animationDuration}
          zIndex={zIndex}
          style={{ backgroundColor: 'transparent' }}
        />
      ) : null}
      <ToastPositionPart
        className={`ui-toast-position ui-toast-position-${position}`}
        style={{ zIndex: zIndex + 1 }}
        event-through
      >
        <Transition
          show={show}
          name="fade"
          duration={animationDuration}
          lazyRender
          destroy={false}
          className={`ui-toast ui-toast-${direction} ${effect === 'glass' ? 'ui-toast-glass' : ''} ${icon ? 'ui-toast-with-icon' : ''} ${className}`}
          style={style}
          onAfterEnter={() => callbacks.current.opened?.()}
          onAfterLeave={() => callbacks.current.closed?.()}
        >
          {effect === 'glass' ? <GlassBackdrop glass={glass} active={show} thick /> : null}
          {icon ? <ToastIcon className="ui-toast-icon">{icon}</ToastIcon> : null}
          {msg ? (
            <ToastMsg className="ui-toast-msg" accessibility-element accessibility-label={msg}>
              {msg}
            </ToastMsg>
          ) : null}
        </Transition>
      </ToastPositionPart>
    </>
  );
  return rootPortal ? <RootPortal>{layer}</RootPortal> : layer;
}
