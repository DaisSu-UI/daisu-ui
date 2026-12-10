import type { HapticFeedbackProps } from './haptics.js';
import {
  FloatingPanelViewport,
  FloatingPanelFrame,
  FloatingPanelHeader,
  FloatingPanelBar,
  FloatingPanelScroll,
  FloatingPanelContent,
} from './primitives/FloatingPanel.js';
import { point } from './primitives/FloatingPanel.js';
export { point } from './primitives/FloatingPanel.js';
import { FloatingPanelRoot } from './primitives/FloatingPanel.js';
import type { FloatingPanelRootState } from './primitives/FloatingPanel.js';

import type { ReactNode } from '@lynx-js/react';
import type { CSSProperties } from '@lynx-js/types';
import { RootPortal } from './RootPortal.js';

export type FloatingPanelProps = HapticFeedbackProps & {
  height?: number;
  defaultHeight?: number;
  anchors?: readonly number[];
  duration?: number;
  contentDraggable?: boolean;
  safeAreaInsetBottom?: boolean;
  safeAreaBottom?: number;
  showScrollbar?: boolean;
  zIndex?: number;
  rootPortal?: boolean;
  onHeightChange?: (event: { height: number }) => void;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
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

export function FloatingPanel(props: FloatingPanelProps) {
  return <FloatingPanelRoot {...props} render={(state) => <FloatingPanelVisual {...state} />} />;
}
function FloatingPanelVisual({
  viewport,
  measured,
  className,
  style,
  max,
  shownHeight,
  dragging,
  duration,
  inset,
  zIndex,
  headerEvents,
  headerSlideAngles,
  ios,
  localeText,
  scroll,
  showScrollbar,
  contentDraggable,
  atMax,
  scrollTop,
  setScrollAtTop,
  contentSlideAngles,
  contentEvents,
  children,
  rootPortal,
}: FloatingPanelRootState) {
  const layer = (
    <>
      <FloatingPanelViewport
        ref={viewport}
        flatten={false}
        className="ui-floating-panel-viewport"
        user-interaction-enabled={false} native-interaction-enabled={false}
        bindlayoutchange={(event) => measured(event.detail.height)}
      />
      <FloatingPanelFrame
        className={`ui-floating-panel ${className}`}
        ios-enable-simultaneous-touch={ios || undefined}
        style={{
          ...style,
          height: `${max}px`,
          transform: `translateY(${max - shownHeight}px)`,
          transitionDuration: `${dragging ? 0 : Math.max(0, Number.isFinite(duration) ? duration : 300)}ms`,
          paddingBottom: `${inset}px`,
          zIndex,
        }}
      >
        <FloatingPanelHeader
          className="ui-floating-panel-header"
          consume-slide-event={headerSlideAngles}
          {...headerEvents}
          accessibility-element
          accessibility-traits="adjustable"
          accessibility-label={localeText('floatingPanel.label', {
            height: Math.round(shownHeight),
          })}
        >
          <FloatingPanelBar className="ui-floating-panel-bar" />
        </FloatingPanelHeader>
        <FloatingPanelScroll
          style={{ zIndex: 0 }}
          ref={scroll}
          className="ui-floating-panel-scroll"
          scroll-orientation="vertical"
          scroll-bar-enable={showScrollbar}
          enable-scroll={!contentDraggable || atMax}
          bounces={false}
          bindscroll={(event) => {
            'background only';
            scrollTop.current = Math.max(0, event.detail.scrollTop);
            setScrollAtTop(scrollTop.current <= 0);
          }}
        >
          <FloatingPanelContent
            className="ui-floating-panel-content"
            consume-slide-event={contentSlideAngles}
            {...contentEvents}
          >
            {children}
          </FloatingPanelContent>
        </FloatingPanelScroll>
      </FloatingPanelFrame>
    </>
  );
  return rootPortal ? <RootPortal>{layer}</RootPortal> : layer;
}
