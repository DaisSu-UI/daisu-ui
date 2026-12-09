import { CountToAffix, CountToFrame, CountToValue } from './primitives/CountTo.js';
import { CountToRoot } from './primitives/CountTo.js';
import { useConfigProvider } from './configContext.js';
import { scaledFontLength, scaledLineLength } from './environmentModel.js';
import type { CountToRootState } from './primitives/CountTo.js';

import { forwardRef } from '@lynx-js/react';
import type { ReactNode } from '@lynx-js/react';
import type { CSSProperties } from '@lynx-js/types';

export type CountToRef = { start: () => void; pause: () => void; reset: () => void };
export type CountToProps = {
  startVal?: number;
  endVal?: number;
  duration?: number;
  autoStart?: boolean;
  decimals?: number;
  decimal?: string;
  separator?: string;
  prefix?: ReactNode;
  suffix?: ReactNode;
  useEasing?: boolean;
  fontSize?: number;
  color?: string;
  type?: 'default' | 'primary' | 'error' | 'warning' | 'alert' | 'success' | 'info';
  onMounted?: () => void;
  onFinish?: () => void;
  children?: ReactNode | ((value: number, formatted: string) => ReactNode);
  className?: string;
  style?: CSSProperties;
};
export const CountTo = forwardRef<CountToRef, CountToProps>(function CountTo(props, ref) {
  return <CountToRoot {...props} ref={ref} render={(state) => <CountToVisual {...state} />} />;
});
function CountToVisual({
  type,
  className,
  color,
  fontSize,
  style,
  prefix,
  children,
  value,
  formatted,
  suffix,
}: CountToRootState) {
  const { environment } = useConfigProvider();
  const slot = (node: ReactNode) =>
    typeof node === 'string' || typeof node === 'number' ? (
      <CountToAffix className="ui-count-to-affix">{node}</CountToAffix>
    ) : (
      node
    );
  return (
    <CountToFrame
      className={`ui-count-to ui-count-to-${type} ${className}`}
      style={{
        color,
        ...(fontSize !== undefined
          ? {
              '--cso-ui-count-to-font-size': scaledFontLength(Number.isFinite(fontSize) ? Math.max(0, fontSize) : 18, environment),
              '--cso-ui-count-to-line-height': scaledLineLength(Number.isFinite(fontSize) ? Math.max(0, fontSize) + 8 : 26, environment),
            }
          : {}),
        ...style,
      }}
    >
      {slot(prefix)}
      {typeof children === 'function'
        ? children(value, formatted)
        : (children ?? <CountToValue className="ui-count-to-value">{formatted}</CountToValue>)}
      {slot(suffix)}
    </CountToFrame>
  );
}
