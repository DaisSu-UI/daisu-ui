import {
  BacktopPosition,
  BacktopFrame,
  BacktopContent,
  BacktopText,
} from './primitives/Backtop.js';
import { BacktopRoot } from './primitives/Backtop.js';

import type { ReactNode } from '@lynx-js/react';
import type { CSSProperties } from '@lynx-js/types';
import { Icon } from './Icon.js';
import { Transition } from './Transition.js';

export type BacktopRequest = { duration: number };
import type { GlassEffectProps } from './buttonEffect.js';
import { GlassBackdrop } from './GlassSurface.js';

export type BacktopProps = GlassEffectProps & {
  scrollTop: number;
  onBacktop: (request: BacktopRequest) => void;
  top?: number;
  duration?: number;
  zIndex?: number;
  bottom?: number;
  right?: number;
  shape?: 'circle' | 'square';
  text?: string;
  iconStyle?: CSSProperties;
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
};

/** Scrolling belongs to the caller's scroll-view/List/host, never the global page. */
export function Backtop(props: BacktopProps) {
  return (
    <BacktopRoot
      {...props}
      render={({
        bottom,
        right,
        zIndex,
        visible,
        shape,
        className,
        style,
        activate,
        text,
        localeText,
        children,
        iconStyle,
      }) => (
        <BacktopPosition
          className="ui-backtop-position"
          style={{ bottom: `${bottom}px`, right: `${right}px`, zIndex }}
        >
          <Transition show={visible} name="fade" lazyRender>
            <BacktopFrame
              className={`ui-backtop ui-backtop-${shape} ${props.effect === 'glass' ? 'ui-backtop-glass' : ''} ${className}`}
              style={style}
              bindtap={activate}
              accessibility-element
              accessibility-traits="button"
              accessibility-label={text || localeText('backtop.label')}
            >
              {props.effect === 'glass' ? <GlassBackdrop glass={props.glass} active={visible} /> : null}
              {children ?? (
                <BacktopContent className="ui-backtop-content">
                  <view style={iconStyle}>
                    <Icon
                      name="to-top"
                      size={20}
                      color={typeof iconStyle?.color === 'string' ? iconStyle.color : undefined}
                    />
                  </view>
                  {text ? (
                    <BacktopText className="ui-backtop-text" style={{ color: style?.color }}>
                      {text}
                    </BacktopText>
                  ) : null}
                </BacktopContent>
              )}
            </BacktopFrame>
          </Transition>
        </BacktopPosition>
      )}
    />
  );
}
