import { CountDownFrame, CountDownText } from './primitives/CountDown.js';
import { CountDownRoot } from './primitives/CountDown.js';

import { forwardRef } from '@lynx-js/react';
import type { ReactNode } from '@lynx-js/react';
import type { CSSProperties } from '@lynx-js/types';

import { formatCountDown } from './countDownModel.js';
import type { TimeData } from './countDownModel.js';
export type CountDownRef = { start: () => void; pause: () => void; reset: () => void };
export type CountDownProps = {
  time?: number;
  millisecond?: boolean;
  autoStart?: boolean;
  format?: string;
  onChange?: (current: TimeData) => void;
  onFinish?: () => void;
  children?: ReactNode | ((current: TimeData) => ReactNode);
  className?: string;
  style?: CSSProperties;
};
export const CountDown = forwardRef<CountDownRef, CountDownProps>(function CountDown(props, ref) {
  return (
    <CountDownRoot
      {...props}
      ref={ref}
      render={({ className, style, children, timer, format }) => (
        <CountDownFrame className={`ui-count-down ${className}`} style={style}>
          {typeof children === 'function'
            ? children(timer.current)
            : (children ?? (
                <CountDownText className="ui-count-down-text">
                  {formatCountDown(format, timer.current)}
                </CountDownText>
              ))}
        </CountDownFrame>
      )}
    />
  );
});
