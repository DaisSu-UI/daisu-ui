import { OverlayContent } from './primitives/Overlay.js';
import { OverlayRoot } from './primitives/Overlay.js';
import type { OverlayRootState } from './primitives/Overlay.js';

import type { ReactNode } from '@lynx-js/react';
import type { CSSProperties } from '@lynx-js/types';
import { RootPortal } from './RootPortal.js';
import { Transition } from './Transition.js';
import type { TransitionProps } from './Transition.js';

export type LayerLifecycle = Pick<
  TransitionProps,
  'onBeforeEnter' | 'onEnter' | 'onAfterEnter' | 'onBeforeLeave' | 'onLeave' | 'onAfterLeave'
>;
export type OverlayProps = LayerLifecycle & {
  show?: boolean;
  duration?: TransitionProps['duration'];
  lockScroll?: boolean;
  zIndex?: number;
  rootPortal?: boolean;
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
  onTap?: () => void;
};

export function Overlay(props: OverlayProps) {
  return <OverlayRoot {...props} render={(state) => <OverlayVisual {...state} />} />;
}
function OverlayVisual({
  lifecycle,
  show,
  duration,
  className,
  zIndex,
  style,
  onTap,
  lockScroll,
  children,
  rootPortal,
}: OverlayRootState) {
  const layer = (
    <Transition
      {...lifecycle}
      show={show}
      duration={duration}
      name="fade"
      lazyRender
      destroy={false}
      interactiveDuringLeave
      className={`ui-overlay ${className}`}
      style={{ zIndex, ...style }}
      onTap={() => {
        'background only';
        if (show) onTap?.();
      }}
    >
      <OverlayContent
        className="ui-overlay-content"
        event-through={false}
        consume-slide-event={lockScroll && show ? [[-180, 180]] : undefined}
        catchtouchmove={lockScroll && show ? () => {} : undefined}
      >
        {children}
      </OverlayContent>
    </Transition>
  );
  return rootPortal ? <RootPortal>{layer}</RootPortal> : layer;
}
