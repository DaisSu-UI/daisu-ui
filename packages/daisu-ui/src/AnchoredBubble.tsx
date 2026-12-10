import type { ReactNode } from '@lynx-js/react';
import { useState } from '@lynx-js/react';
import type { CSSProperties } from '@lynx-js/types';
import { Icon } from './Icon.js';
import { GlassBackdrop } from './GlassSurface.js';
import type { ButtonGlassOptions } from './buttonEffect.js';
import { RootPortal } from './RootPortal.js';
import { Transition } from './Transition.js';

import type { BubbleOffset, BubblePlacement } from './bubblePosition.js';

export type BubbleRef = { open: () => void; close: () => void; updatePosition: () => void };
export type AnchoredBubbleProps = {
  show?: boolean;
  defaultShow?: boolean;
  onShowChange?: (show: boolean) => void;
  onChange?: (event: { show: boolean }) => void;
  onOpen?: () => void;
  onClose?: () => void;
  placement?: BubblePlacement;
  offset?: BubbleOffset;
  visibleArrow?: boolean;
  disabled?: boolean;
  showClose?: boolean;
  duration?: number;
  zIndex?: number;
  rootPortal?: boolean;
  className?: string;
  style?: CSSProperties;
  arrowClassName?: string;
  popClassName?: string;
  popStyle?: CSSProperties;
  children?: ReactNode;
  contentNode?: ReactNode;
  kind: 'tooltip' | 'popover';
};

import type { BubbleRootState } from './primitives/Bubble.js';
export function BubbleSurface({
  state,
  contentNode: body,
  glass = false,
  glassOptions,
}: {
  state: BubbleRootState;
  contentNode?: ReactNode;
  glass?: boolean;
  glassOptions?: ButtonGlassOptions;
}) {
  const [retainGlass, setRetainGlass] = useState(false);
  const {
    kind,
    rootPortal,
    position,
    contentSize,
    targetRect,
    zIndex,
    requested,
    duration,
    popClassName,
    popStyle,
    contentRef,
    showClose,
    onContentLayout,
    visibleArrow,
    arrowClassName,
    request,
    localeText,
    className,
    style,
    viewport,
    updateRef,
    target,
    children,
  } = state;
  const layer = (
    <view
      className={`ui-bubble-anchor ui-${kind}-anchor`}
      flatten={false}
      style={{
        position: rootPortal || !position ? 'fixed' : 'absolute',
        width: contentSize.width > 0 ? `${contentSize.width}px` : 'auto',
        height: contentSize.height > 0 ? `${contentSize.height}px` : 'auto',
        left: `${position ? position.x - (rootPortal ? 0 : (targetRect?.left ?? 0)) : 0}px`,
        top: `${position ? position.y - (rootPortal ? 0 : (targetRect?.top ?? 0)) : 0}px`,
        zIndex,
        visibility: position ? 'visible' : 'hidden',
      }}
    >
      <Transition
        show={requested}
        name="fade"
        duration={duration}
        destroy={false}
        keepLayout
        interactiveDuringLeave
        onBeforeEnter={glass ? () => setRetainGlass(true) : undefined}
        onAfterLeave={glass ? () => setRetainGlass(false) : undefined}
        className={`ui-bubble-panel ui-${kind}-panel ${glass ? 'ui-bubble-panel-glass' : ''} ${popClassName}`}
        style={{
          width: contentSize.width > 0 ? `${contentSize.width}px` : 'auto',
          height: contentSize.height > 0 ? `${contentSize.height}px` : 'auto',
          ...popStyle,
        }}
      >
        {glass && position && (requested || retainGlass) ? (
          <GlassBackdrop glass={glassOptions} active={requested} thick />
        ) : null}
        <view
          ref={contentRef}
          className={`ui-bubble-body ${showClose ? 'ui-bubble-closable' : ''}`}
          flatten={false}
          catchtap={() => {}}
          bindlayoutchange={(event) => {
            'background only';
            const { width, height } = event.detail;
            onContentLayout(width, height);
          }}
        >
          {visibleArrow && position ? (
            <view
              className={`ui-bubble-arrow ui-bubble-arrow-${position.side} ${arrowClassName}`}
              style={
                position.side === 'top' || position.side === 'bottom'
                  ? { left: `${position.arrow - 8}px` }
                  : { top: `${position.arrow - 8}px` }
              }
            />
          ) : null}
          {body}
          {showClose ? (
            <view
              className="ui-bubble-close"
              catchtap={() => request(false)}
              accessibility-element
              accessibility-traits="button"
              accessibility-label={localeText('close.bubble')}
            >
              <Icon name="close" size={12} />
            </view>
          ) : null}
        </view>
      </Transition>
    </view>
  );
  return (
    <view className={`ui-bubble ui-${kind} ${className}`} style={style}>
      <view
        ref={viewport}
        className="ui-bubble-viewport"
        user-interaction-enabled={false} native-interaction-enabled={false}
        flatten={false}
        bindlayoutchange={() => updateRef.current()}
      />
      <view
        ref={target}
        className={`ui-bubble-target ui-${kind}-target`}
        flatten={false}
        catchtap={() => request(!requested)}
        bindlayoutchange={() => updateRef.current()}
      >
        {children}
      </view>
      {rootPortal ? <RootPortal>{layer}</RootPortal> : layer}
    </view>
  );
}
