import { useMotionDuration } from './configContext.js';
import {
  NotifyAnchor,
  NotifyBody,
  NotifyMeasure,
  NotifyPrefix,
  NotifyContent,
  NotifyMessage,
  NotifyClose,
} from './primitives/Notify.js';
import { NotifyRoot } from './primitives/Notify.js';
import type { NotifyRootState } from './primitives/Notify.js';

import type { ReactNode } from '@lynx-js/react';
import type { CSSProperties, TouchEvent } from '@lynx-js/types';
import { Icon } from './Icon.js';
import { RootPortal } from './RootPortal.js';
import { Transition } from './Transition.js';

export type NotifyType = 'primary' | 'success' | 'warning' | 'alert' | 'danger';
export type NotifyPosition = 'top' | 'bottom';
export type NotifyVariant = 'filled' | 'floating';
export type NotifyOptions = {
  type?: NotifyType;
  message?: string | number;
  duration?: number;
  position?: NotifyPosition;
  color?: string;
  background?: string;
  zIndex?: number;
  safeHeight?: number | string;
  safeAreaBottom?: number;
  rootPortal?: boolean;
  closable?: boolean;
  variant?: NotifyVariant;
  className?: string;
  style?: CSSProperties;
  onClick?: (event: TouchEvent) => void;
  onOpened?: () => void;
  onClosed?: () => void;
};
export type NotifyProps = NotifyOptions & {
  /** 出入场动画时长，单位为毫秒。 */
  animationDuration?: number;
  visible?: boolean;
  onChange?: (visible: boolean) => void;
  requestKey?: number;
  options?: NotifyOptions;
  children?: ReactNode;
  prefix?: ReactNode;
  renderClose?: (close: () => void) => ReactNode;
};
function safeLength(value: number | string): string {
  if (typeof value === 'number') return `${Number.isFinite(value) ? Math.max(0, value) : 0}px`;
  const text = value.trim();
  if (/^-?\d+(\.\d+)?$/.test(text)) return `${Math.max(0, Number(text))}px`;
  const rpx = /^(-?\d+(\.\d+)?)rpx$/.exec(text);
  return rpx ? `${Math.max(0, Number(rpx[1])) / 7.5}vw` : text || '0px';
}
const icons = {
  primary: 'info-circle-fill',
  success: 'check-circle-fill',
  danger: 'close-circle-fill',
  alert: 'exclamation-circle-fill',
  warning: 'exclamation-circle-fill',
};

export function Notify(props: NotifyProps) {
  const { animationDuration, ...rest } = props;
  const defaultDuration = useMotionDuration('notify');
  return <NotifyRoot {...rest} render={(state) => <NotifyVisual {...state} animationDuration={animationDuration ?? defaultDuration} />} />;
}
function NotifyVisual({
  animationDuration,
  position,
  floating,
  zIndex,
  visible,
  bodyHeight,
  safeHeight,
  safeAreaBottom,
  type,
  className,
  color,
  background,
  style,
  callbacks,
  setRetained,
  closing,
  children,
  message,
  setBodyHeight,
  prefix,
  statusColor,
  closable,
  close,
  localeText,
  renderClose,
  foreground,
  rootPortal,
}: NotifyRootState & { animationDuration: number }) {
  const layer = (
    <NotifyAnchor
      className={`ui-notify-anchor ui-notify-anchor-${position} ${floating ? 'ui-notify-anchor-floating' : ''}`}
      style={{
        zIndex,
        height: visible ? (bodyHeight > 0 ? `${bodyHeight}px` : 'auto') : '0px',
        ...(position === 'top'
          ? { top: safeLength(safeHeight), bottom: 'auto' }
          : {
              top: 'auto',
              bottom: `${Number.isFinite(safeAreaBottom) ? Math.max(0, safeAreaBottom) : 0}px`,
            }),
      }}
      flatten={false}
      user-interaction-enabled={visible}
    >
      <Transition
        show={visible}
        name={position === 'top' ? 'slide-down' : 'slide-up'}
        duration={animationDuration}
        lazyRender
        destroy={false}
        className={`ui-notify ui-notify-${type} ${floating ? 'ui-notify-floating' : ''} ${className}`}
        style={{ color, backgroundColor: background, ...style }}
        onAfterEnter={() => callbacks.current.onOpened?.()}
        onAfterLeave={() => {
          setRetained(false);
          callbacks.current.onClosed?.();
        }}
      >
        <NotifyBody
          className="ui-notify-body"
          flatten={false}
          bindtap={(event) => {
            'background only';
            if (visible && !closing.current) callbacks.current.onClick?.(event);
          }}
          accessibility-element={children === undefined || typeof children === 'string'}
          accessibility-label={
            children === undefined
              ? String(message)
              : typeof children === 'string'
                ? children
                : undefined
          }
        >
          <NotifyMeasure
            className="ui-notify-measure"
            flatten={false}
            user-interaction-enabled={false} native-interaction-enabled={false}
            event-through
            bindlayoutchange={(event) => {
              'background only';
              const { height } = event.detail;
              if (Number.isFinite(height) && height > 0)
                setBodyHeight((previous) => (previous === height ? previous : height));
            }}
          />
          {prefix === null ? null : (
            <NotifyPrefix className="ui-notify-prefix">
              {prefix ?? <Icon name={icons[type]} size={18} color={color ?? statusColor} />}
            </NotifyPrefix>
          )}
          <NotifyContent className="ui-notify-content">
            {children ?? (
              <NotifyMessage
                className="ui-notify-message"
                text-maxline="1"
                text-overflow="ellipsis"
              >
                {String(message)}
              </NotifyMessage>
            )}
          </NotifyContent>
          {closable ? (
            <NotifyClose
              className="ui-notify-close"
              flatten={false}
              catchtap={close}
              accessibility-element
              accessibility-traits="button"
              accessibility-label={localeText('close.notify')}
            >
              {renderClose ? (
                renderClose(close)
              ) : (
                <Icon name="close" size={18} color={foreground} />
              )}
            </NotifyClose>
          ) : null}
        </NotifyBody>
      </Transition>
    </NotifyAnchor>
  );
  return rootPortal ? <RootPortal>{layer}</RootPortal> : layer;
}
