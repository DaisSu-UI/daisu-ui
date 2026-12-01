import { StepRoot } from './primitives/Steps.js';
import type { StepRootState } from './primitives/Steps.js';

import {
  StepsFrame,
  StepFrame,
  StepHeader,
  StepLine,
  StepIndicator,
  StepDot,
  StepCircle,
  StepNumber,
  StepContent,
} from './primitives/Steps.js';
import { StepsRoot } from './primitives/Steps.js';

import type { ReactNode } from '@lynx-js/react';
import type { CSSProperties } from '@lynx-js/types';
import { Icon } from './Icon.js';

export type StepStatus = 'finished' | 'process' | 'wait' | 'error';
export type StepsProps = {
  active?: number;
  vertical?: boolean;
  dot?: boolean;
  space?: number | string;
  alignCenter?: boolean;
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
};
export type StepProps = {
  title?: ReactNode;
  description?: ReactNode;
  icon?: ReactNode;
  status?: StepStatus;
  className?: string;
  style?: CSSProperties;
};

export function Steps(props: StepsProps) {
  return (
    <StepsRoot
      {...props}
      render={({ vertical, className, style, items, active, dot, space, alignCenter }) => (
        <StepsFrame
          className={`ui-steps ${vertical ? 'ui-steps-vertical' : ''} ${className}`}
          style={style}
        >
          {items}
        </StepsFrame>
      )}
    />
  );
}
const titles: Record<StepStatus, import('./locale.js').UiMessageKey> = {
  finished: 'steps.finished',
  process: 'steps.process',
  wait: 'steps.wait',
  error: 'steps.error',
};
export function Step(props: StepProps) {
  return <StepRoot {...props} render={(state) => <StepVisual {...state} />} />;
}
function StepVisual({
  state,
  vertical,
  dot,
  group,
  className,
  dimension,
  style,
  index,
  title,
  localeText,
  icon,
  glyphColor,
  primary,
  description,
}: StepRootState) {
  const copy = (value: ReactNode, cls: string) => (
    <view className={cls}>
      {typeof value === 'string' || typeof value === 'number' ? (
        <text className={`${cls}-text`}>{value}</text>
      ) : (
        value
      )}
    </view>
  );
  return (
    <StepFrame
      className={`ui-step ui-step-${state} ${vertical ? 'ui-step-vertical' : ''} ${dot ? 'ui-step-dotted' : ''} ${group?.alignCenter && !vertical ? 'ui-step-center' : ''} ${className}`}
      style={{
        width: vertical ? '100%' : (dimension ?? `${100 / (group?.count || 1)}%`),
        ...(vertical && dimension ? { height: dimension } : {}),
        ...style,
      }}
      accessibility-element
      accessibility-label={`${index + 1}，${typeof title === 'string' ? title : localeText(titles[state])}，${localeText(titles[state])}`}
    >
      <StepHeader className="ui-step-header">
        {index < (group?.count ?? 1) - 1 ? <StepLine className="ui-step-line" /> : null}
        <StepIndicator className="ui-step-indicator">
          {icon !== undefined && icon !== null ? (
            typeof icon === 'string' ? (
              <Icon name={icon} size={18} color={glyphColor} />
            ) : (
              icon
            )
          ) : dot ? (
            <StepDot className="ui-step-dot" />
          ) : (
            <StepCircle className="ui-step-circle">
              {state === 'finished' || state === 'error' ? (
                <Icon
                  name={state === 'finished' ? 'check' : 'close'}
                  size={12}
                  color={state === 'finished' ? primary : '#fff'}
                />
              ) : (
                <StepNumber className="ui-step-number">{index + 1}</StepNumber>
              )}
            </StepCircle>
          )}
        </StepIndicator>
      </StepHeader>
      <StepContent className="ui-step-content">
        {copy(title ?? localeText(titles[state]), 'ui-step-title')}
        {description !== undefined && description !== null && description !== ''
          ? copy(description, 'ui-step-description')
          : null}
      </StepContent>
    </StepFrame>
  );
}
