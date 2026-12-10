import type { HapticFeedbackProps, HapticFeedbackType } from './haptics.js';
import {
  SlideVerifyFrame,
  SlideVerifyCopy,
  SlideVerifyTrack,
  SlideVerifySuccessCopy,
  SlideVerifyButton,
} from './primitives/SlideVerify.js';
import { SlideVerifyRoot } from './primitives/SlideVerify.js';
import type { SlideVerifyRootState } from './primitives/SlideVerify.js';

import { forwardRef } from '@lynx-js/react';
import type { ReactNode } from '@lynx-js/react';
import type { CSSProperties } from '@lynx-js/types';
import { Icon } from './Icon.js';

export type SlideVerifyRef = { init: () => Promise<void>; reset: () => void };
export type SlideVerifyProps = HapticFeedbackProps & {
  /** 验证成功的反馈类型；默认light，优先于通用hapticFeedbackType。 */
  successHapticFeedbackType?: HapticFeedbackType;
  /** 验证失败的反馈类型；默认medium，取消手势不触发。 */
  failureHapticFeedbackType?: HapticFeedbackType;
  width?: number | string;
  height?: number | string;
  tolerance?: number;
  text?: ReactNode;
  successText?: ReactNode;
  disabled?: boolean;
  backgroundColor?: string;
  activeBackgroundColor?: string;
  icon?: string;
  successIcon?: string;
  iconSize?: number;
  successIconSize?: number;
  renderIcon?: ReactNode;
  renderSuccessIcon?: ReactNode;
  onSuccess?: () => void;
  onFail?: () => void;
  className?: string;
  style?: CSSProperties;
};
export type Pointer = {
  x?: number;
  clientX?: number;
  touches?: { x?: number; clientX?: number; identifier?: number }[];
  changedTouches?: { x?: number; clientX?: number; identifier?: number }[];
};
export type Dimensions = { width: number; height: number };
export type Drag = { start: number; last: number; offset: number; max: number; ready: boolean };
const dimension = (value: number | string) =>
  typeof value === 'number'
    ? `${Number.isFinite(value) ? Math.max(0, value) : 0}px`
    : /^\d+(\.\d+)?$/.test(value)
      ? `${value}px`
      : value;
export const SlideVerify = forwardRef<SlideVerifyRef, SlideVerifyProps>(
  function SlideVerify(props, ref) {
    return (
      <SlideVerifyRoot {...props} ref={ref} render={(state) => <SlideVerifyVisual {...state} />} />
    );
  },
);
function SlideVerifyVisual({
  node,
  disabled,
  success,
  className,
  width,
  height,
  style,
  backgroundColor,
  record,
  text,
  offset,
  buttonSize,
  activeBackgroundColor,
  dragging,
  dimensions,
  successText,
  gestures,
  localeText,
  renderSuccessIcon,
  successIcon,
  successIconSize,
  renderIcon,
  icon,
  iconSize,
}: SlideVerifyRootState) {
  const content = (value: ReactNode) =>
    typeof value === 'string' || typeof value === 'number' ? <text>{value}</text> : value;
  return (
    <SlideVerifyFrame
      ref={node}
      flatten={false}
      className={`ui-slide-verify ${disabled ? 'ui-slide-verify-disabled' : ''} ${success ? 'ui-slide-verify-success' : ''} ${className}`}
      style={{
        width: dimension(width),
        height: dimension(height),
        ...style,
        backgroundColor: backgroundColor ?? style?.backgroundColor,
      }}
      bindlayoutchange={(event) =>
        record({ width: event.detail.width, height: event.detail.height })
      }
    >
      <SlideVerifyCopy className="ui-slide-verify-copy">{content(text)}</SlideVerifyCopy>
      <SlideVerifyTrack
        className="ui-slide-verify-track"
        style={{
          width: `${offset + buttonSize}px`,
          backgroundColor: offset ? activeBackgroundColor : 'transparent',
          transitionDuration: dragging ? '0ms' : '300ms',
        }}
      >
        <SlideVerifySuccessCopy
          className="ui-slide-verify-success-copy"
          style={{ width: `${dimensions.width}px` }}
        >
          {content(successText)}
        </SlideVerifySuccessCopy>
      </SlideVerifyTrack>
      <SlideVerifyButton
        className="ui-slide-verify-button"
        style={{
          width: `${buttonSize}px`,
          height: `${buttonSize}px`,
          transform: `translateX(${offset}px)`,
          transitionDuration: dragging ? '0ms' : '300ms',
        }}
        consume-slide-event={disabled ? undefined : [[-180, 180]]}
        {...gestures}
        accessibility-element
        accessibility-traits="adjustable"
        accessibility-label={
          success
            ? typeof successText === 'string'
              ? successText
              : localeText('slideVerify.success')
            : typeof text === 'string'
              ? text
              : localeText('slideVerify.prompt')
        }
      >
        {success
          ? (renderSuccessIcon ?? (
              <Icon name={successIcon} size={successIconSize} color="var(--cso-ui-success)" />
            ))
          : (renderIcon ?? <Icon name={icon} size={iconSize} />)}
      </SlideVerifyButton>
    </SlideVerifyFrame>
  );
}
