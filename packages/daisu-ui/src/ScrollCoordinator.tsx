import { forwardRef } from '@lynx-js/react';
import { ScrollCoordinator as LynxScrollCoordinator } from '@lynx-js/lynx-ui';
import type { ScrollCoordinatorProps, ScrollCoordinatorRef } from '@lynx-js/lynx-ui';
import './scroll-coordinator.css';

export type {
  ScrollCoordinatorOffset,
  ScrollCoordinatorProps,
  ScrollCoordinatorRef,
  ScrollCoordinatorRefreshOptions,
} from '@lynx-js/lynx-ui';

/** Coordinates native scrolling. On Web, the toolbar and header stay above the scrollable slot. */
export const ScrollCoordinator = forwardRef<ScrollCoordinatorRef, ScrollCoordinatorProps>(function ScrollCoordinator(props, ref) {
  const platform = typeof SystemInfo === 'undefined' ? '' : String(SystemInfo.platform).toLowerCase();
  if (platform !== 'web' && platform !== 'web-ssr') {
    return <LynxScrollCoordinator {...props} style={{ overflow: 'hidden', ...props.style }} ref={ref} />;
  }

  const { id, className = '', style, toolbar, headers, slot } = props;
  return <view id={id} className={`ui-scroll-coordinator-web ${className}`} style={style}>
    {toolbar != null && <view className="ui-scroll-coordinator-web-section">{toolbar}</view>}
    {headers != null && <view className="ui-scroll-coordinator-web-section">{headers}</view>}
    <view className="ui-scroll-coordinator-web-slot">{slot}</view>
  </view>;
});
