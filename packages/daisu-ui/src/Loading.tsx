import {
  LoadingFrame,
  LoadingSpinner,
  LoadingCircle,
  LoadingInner,
  LoadingSpoke,
  LoadingSpokeTip,
  LoadingDot,
  LoadingWaveBar,
  LoadingWaveInner,
  LoadingLabel,
  LoadingLabelView,
} from './primitives/Loading.js';
import { LoadingRoot } from './primitives/Loading.js';

import type { ReactNode } from '@lynx-js/react';
import type { CSSProperties } from '@lynx-js/types';

export type LoadingSize = 'small' | 'medium' | 'large' | (string & {}) | number;
export type LoadingType = 'circular' | 'spinner' | 'dots' | 'wave';
export type LoadingProps = {
  type?: LoadingType;
  color?: string;
  size?: LoadingSize;
  text?: string;
  /** Legacy label keeps its horizontal layout unless direction is specified. */
  label?: string;
  children?: ReactNode;
  direction?: 'vertical' | 'horizontal';
  className?: string;
  spinnerClassName?: string;
  style?: CSSProperties;
};

export function Loading(props: LoadingProps) {
  return (
    <LoadingRoot
      {...props}
      render={({
        direction,
        label,
        className,
        color,
        style,
        content,
        localeText,
        type,
        spinnerClassName,
        dimension,
        svg,
      }) => (
        <LoadingFrame
          className={`ui-loading-root ui-loading-${direction} ${label !== undefined ? 'ui-loading-legacy-label' : ''} ${className}`}
          style={{ color, ...style }}
          accessibility-element
          accessibility-label={typeof content === 'string' ? content : localeText('common.loading')}
        >
          <LoadingSpinner
            className={`ui-loading-spinner ui-loading-spinner-${type} ${spinnerClassName}`}
            style={{ width: dimension, height: dimension }}
          >
            {type === 'circular' ? (
              <LoadingCircle className="ui-loading-circle" content={svg} />
            ) : (
              <LoadingInner className={`ui-loading-inner ui-loading-inner-${type}`}>
                {type === 'spinner'
                  ? Array.from({ length: 12 }, (_, index) => (
                      <LoadingSpoke
                        key={index}
                        className="ui-loading-spoke"
                        style={{
                          transform: `rotate(${60 - index * 30}deg)`,
                          opacity: 1 - index / 16,
                        }}
                      >
                        <LoadingSpokeTip
                          className="ui-loading-spoke-tip"
                          style={{ backgroundColor: color }}
                        />
                      </LoadingSpoke>
                    ))
                  : type === 'dots'
                    ? Array.from({ length: 3 }, (_, index) => (
                        <LoadingDot
                          key={index}
                          className="ui-loading-dot"
                          style={{
                            backgroundColor: color,
                            transform: `rotate(${60 - index * 30}deg)`,
                            animationDelay: `${(800 * index) / 3}ms`,
                          }}
                        />
                      ))
                    : Array.from({ length: 4 }, (_, index) => (
                        <LoadingWaveBar
                          key={index}
                          className={`ui-loading-wave-bar ui-loading-wave-bar-${index + 1}`}
                        >
                          <LoadingWaveInner
                            className="ui-loading-wave-inner"
                            style={{ backgroundColor: color }}
                          />
                        </LoadingWaveBar>
                      ))}
              </LoadingInner>
            )}
          </LoadingSpinner>
          {content !== undefined && content !== null && content !== '' && content !== false ? (
            typeof content === 'string' || typeof content === 'number' ? (
              <LoadingLabel className="ui-loading-label">{content}</LoadingLabel>
            ) : (
              <LoadingLabelView className="ui-loading-label ui-loading-custom-text">
                {content}
              </LoadingLabelView>
            )
          ) : null}
        </LoadingFrame>
      )}
    />
  );
}
