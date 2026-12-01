import { CircleFrame, CircleSvg, CircleContent, CircleText } from './primitives/Circle.js';
import { CircleRoot } from './primitives/Circle.js';

import type { ReactNode } from '@lynx-js/react';
import type { CSSProperties } from '@lynx-js/types';

import type { CircleColor } from './circleModel.js';

export type CircleProps = {
  value?: number;
  size?: number;
  color?: CircleColor;
  layerColor?: string;
  fill?: string;
  speed?: number;
  text?: string;
  strokeWidth?: number;
  strokeLinecap?: 'round' | 'butt' | 'square';
  clockwise?: boolean;
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
};
export function Circle(props: CircleProps) {
  return (
    <CircleRoot
      {...props}
      render={({ className, diameter, style, text, localeText, target, svg, color, children }) => (
        <CircleFrame
          className={`ui-circle ${className}`}
          style={{ width: `${diameter}px`, height: `${diameter}px`, ...style }}
          accessibility-element
          accessibility-label={text || localeText('progress.label', { value: target })}
        >
          <CircleSvg className="ui-circle-svg" content={svg} />
          <CircleContent
            className="ui-circle-content"
            style={{ color: typeof color === 'string' ? color : undefined }}
          >
            {text ? <CircleText className="ui-circle-text">{text}</CircleText> : children}
          </CircleContent>
        </CircleFrame>
      )}
    />
  );
}
