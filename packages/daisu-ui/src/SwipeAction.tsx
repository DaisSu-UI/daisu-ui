import type { HapticFeedbackProps } from './haptics.js';
import { SwipeActionFrame, SwipeTrack, SwipeSide, SwipeBody } from './primitives/SwipeAction.js';
import { SwipeActionRoot } from './primitives/SwipeAction.js';

import { forwardRef } from '@lynx-js/react';
import type { ReactNode } from '@lynx-js/react';
import type { CSSProperties } from '@lynx-js/types';

export type SwipeActionStatus = 'left' | 'close' | 'right';
export type SwipeActionReason = 'click' | 'swipe' | 'value';
export type SwipeActionPosition = 'left' | 'right' | 'inside';
export type SwipeActionBeforeClose = (
  reason: SwipeActionReason,
  position: SwipeActionPosition,
) => boolean | Promise<boolean>;
export type SwipeActionClickEvent = { value: SwipeActionPosition };
export type SwipeActionRef = {
  close: (reason?: SwipeActionReason, position?: SwipeActionPosition) => Promise<boolean>;
};
export type SwipeActionProps = HapticFeedbackProps & {
  value?: SwipeActionStatus;
  defaultValue?: SwipeActionStatus;
  disabled?: boolean;
  beforeClose?: SwipeActionBeforeClose;
  onChange?: (value: SwipeActionStatus) => void;
  onClick?: (event: SwipeActionClickEvent) => void;
  left?: ReactNode;
  right?: ReactNode;
  children?: ReactNode;
  duration?: number;
  className?: string;
  style?: CSSProperties;
};
export type Point = {
  x?: number;
  y?: number;
  clientX?: number;
  clientY?: number;
  pageX?: number;
  pageY?: number;
};
export type Pointer = Point & { detail?: Point; touches?: Point[]; changedTouches?: Point[] };

export const SwipeAction = forwardRef<SwipeActionRef, SwipeActionProps>(
  function SwipeAction(props, ref) {
    return (
      <SwipeActionRoot
        {...props}
        ref={ref}
        render={({
          disabled,
          pending,
          className,
          style,
          offset,
          base,
          dragging,
          duration,
          gestures,
          left,
          leftRef,
          sidesVisible,
          updateWidth,
          click,
          children,
          right,
          rightRef,
        }) => (
          <SwipeActionFrame
            className={`ui-swipe-action ${disabled ? 'ui-swipe-action-disabled' : ''} ${pending ? 'ui-swipe-action-pending' : ''} ${className}`}
            style={style}
          >
            <SwipeTrack
              className="ui-swipe-track"
              style={{
                transform: `translateX(${offset ?? base}px)`,
                transitionDuration: `${dragging ? 0 : Number.isFinite(duration) ? Math.max(0, duration) : 600}ms`,
              }}
              consume-slide-event={
                disabled
                  ? undefined
                  : [
                      [-45, 45],
                      [135, 180],
                      [-180, -135],
                    ]
              }
              {...gestures}
            >
              {left ? (
                <SwipeSide
                  ref={leftRef}
                  flatten={false}
                  className="ui-swipe-side ui-swipe-left"
                  style={{ visibility: sidesVisible ? 'visible' : 'hidden' }}
                  bindlayoutchange={(event) => updateWidth('left', event.detail.width)}
                  catchtap={() => click('left')}
                >
                  {left}
                </SwipeSide>
              ) : null}
              <SwipeBody className="ui-swipe-body" catchtap={() => click('inside')}>
                {children}
              </SwipeBody>
              {right ? (
                <SwipeSide
                  ref={rightRef}
                  flatten={false}
                  className="ui-swipe-side ui-swipe-right"
                  style={{ visibility: sidesVisible ? 'visible' : 'hidden' }}
                  bindlayoutchange={(event) => updateWidth('right', event.detail.width)}
                  catchtap={() => click('right')}
                >
                  {right}
                </SwipeSide>
              ) : null}
            </SwipeTrack>
          </SwipeActionFrame>
        )}
      />
    );
  },
);
