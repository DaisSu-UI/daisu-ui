import {
  ProgressIcon,
  ProgressLabel,
  ProgressFrame,
  ProgressTrack,
  ProgressFill,
} from './primitives/Progress.js';
import { ProgressRoot } from './primitives/Progress.js';
import type { ProgressRootState } from './primitives/Progress.js';

import type { CSSProperties } from '@lynx-js/types';
import { Icon } from './Icon.js';

import type { ProgressColor } from './progressModel.js';
export type PercentPosition = { type?: 'inner' | 'outer'; align?: 'left' | 'center' | 'right' };
export type ProgressProps = {
  percentage?: number;
  hideText?: boolean;
  color?: ProgressColor;
  status?: 'success' | 'danger' | 'warning' | 'alert';
  duration?: number;
  percentPosition?: PercentPosition;
  className?: string;
  style?: CSSProperties;
};
export function Progress(props: ProgressProps) {
  return <ProgressRoot {...props} render={(state) => <ProgressVisual {...state} />} />;
}
function ProgressVisual({
  hideText,
  status,
  inner,
  icon,
  color,
  iconColors,
  setLabelWidth,
  target,
  className,
  style,
  localeText,
  align,
  bar,
  statusColor,
  labelWidth,
}: ProgressRootState) {
  const label = hideText ? (
    status ? (
      <ProgressIcon className={`ui-progress-icon ${inner ? 'ui-progress-icon-inner' : ''}`}>
        <Icon
          name={icon}
          size={18}
          color={inner ? '#fff' : typeof color === 'string' ? color : iconColors[0]}
          className="ui-progress-light-icon"
        />
        <Icon
          name={icon}
          size={18}
          color={inner ? '#fff' : typeof color === 'string' ? color : iconColors[1]}
          className="ui-progress-dark-icon"
        />
      </ProgressIcon>
    ) : null
  ) : (
    <ProgressLabel
      className="ui-progress-label"
      bindlayoutchange={(event) => {
        if (inner && Number.isFinite(event.detail.width) && event.detail.width > 0)
          setLabelWidth(event.detail.width);
      }}
    >{`${target}%`}</ProgressLabel>
  );
  return (
    <ProgressFrame
      className={`ui-progress ${inner ? 'ui-progress-inner' : ''} ${target === 0 ? 'ui-progress-zero' : ''} ${className}`}
      style={style}
      accessibility-element
      accessibility-label={`${localeText('progress.label', { value: target })}${status ? ` ${status}` : ''}`}
    >
      <ProgressTrack className="ui-progress-track">
        <ProgressFill
          className={`ui-progress-fill ui-progress-align-${align}`}
          style={{
            width: `${bar.value}%`,
            transitionDuration: `${bar.duration}ms`,
            backgroundColor: inner && target === 0 ? undefined : (bar.color ?? statusColor),
            minWidth: inner && label ? (hideText ? '34px' : `${labelWidth}px`) : undefined,
          }}
        >
          {inner ? label : null}
        </ProgressFill>
      </ProgressTrack>
      {!inner ? label : null}
    </ProgressFrame>
  );
}
