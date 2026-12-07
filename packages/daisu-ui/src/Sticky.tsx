import {
  StickyFrame,
  StickySentinel,
  StickyContainer,
  StickyContent,
  StickyContentMeasure,
  StickyBoxFrame,
  StickyBoxMeasure,
} from './primitives/Sticky.js';
import { StickyRoot } from './primitives/Sticky.js';

import { StickyBoxRoot } from './primitives/Sticky.js';

import { forwardRef } from '@lynx-js/react';
import type { ReactNode } from '@lynx-js/react';
import type { CSSProperties } from '@lynx-js/types';
export type StickyRef = {
  /** 合并请求重新测量位置；可在滚动回调中调用，无需将 scrollTop 写入页面状态。 */
  refresh: () => void;
};
export type StickyProps = {
  offsetTop?: number;
  zIndex?: number;
  scrollTop?: number;
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
};
export type StickyBoxProps = { children?: ReactNode; className?: string; style?: CSSProperties };
export type Rect = {
  top: number;
  left: number;
  bottom: number;
  right: number;
  width: number;
  height: number;
};

export type Placement = { position: 'relative' | 'fixed' | 'absolute'; top: number; left?: number };

/** Keeps the same child mounted through normal, pinned and container-end positions. */
export const Sticky = forwardRef<StickyRef, StickyProps>(function Sticky(props, ref) {
  return (
    <StickyRoot
      {...props}
      ref={ref}
      render={({ id, anchor, className, placement, size, style, layer, setSize, children }) => (
        <StickyFrame
          id={id || undefined}
          ref={anchor}
          flatten={false}
          className={`ui-sticky ${className}`}
          style={{
            width: placement.position === 'relative' ? 'auto' : `${size.width}px`,
            height: placement.position === 'relative' ? 'auto' : `${size.height}px`,
            zIndex: 0,
            ...style,
          }}
        >
          <StickySentinel
            id={id ? `${id}-sentinel` : undefined}
            className="ui-sticky-sentinel"
            flatten={false}
          />
          <StickyContainer
            className="ui-sticky-container"
            flatten={false}
            style={{
              position: placement.position,
              top: `${placement.top}px`,
              left: placement.position === 'fixed' ? `${placement.left}px` : '0px',
              right: 'auto',
              bottom: 'auto',
              width: placement.position === 'relative' ? 'auto' : `${size.width}px`,
              height: placement.position === 'relative' ? 'auto' : `${size.height}px`,
              zIndex: placement.position === 'relative' ? 0 : layer,
            }}
          >
            <StickyContent className="ui-sticky-content" flatten={false}>
              <StickyContentMeasure
                className="ui-sticky-content-measure"
                flatten={false}
                user-interaction-enabled={false} native-interaction-enabled={false}
                event-through
                bindlayoutchange={(event) => {
                  'background only';
                  const { width, height } = event.detail;
                  if (
                    Number.isFinite(width) &&
                    Number.isFinite(height) &&
                    width >= 0 &&
                    height >= 0
                  )
                    setSize((previous) =>
                      Math.abs(previous.width - width) < 0.5 &&
                      Math.abs(previous.height - height) < 0.5
                        ? previous
                        : { width, height },
                    );
                }}
              />
              {typeof children === 'string' || typeof children === 'number' ? (
                <text>{children}</text>
              ) : (
                children
              )}
            </StickyContent>
          </StickyContainer>
        </StickyFrame>
      )}
    />
  );
});
export function StickyBox(props: StickyBoxProps) {
  return (
    <StickyBoxRoot
      {...props}
      render={({ id, node, revision, className, style, dimensions, setRevision, children }) => (
        <StickyBoxFrame
          id={id || undefined}
          ref={node}
          flatten={false}
          className={`ui-sticky-box ${className}`}
          style={style}
        >
          <StickyBoxMeasure
            className="ui-sticky-box-measure"
            flatten={false}
            user-interaction-enabled={false} native-interaction-enabled={false}
            event-through
            bindlayoutchange={(event) => {
              'background only';
              const { width, height } = event.detail;
              if (
                Number.isFinite(width) &&
                Number.isFinite(height) &&
                width >= 0 &&
                height >= 0 &&
                (Math.abs(dimensions.current.width - width) >= 0.5 ||
                  Math.abs(dimensions.current.height - height) >= 0.5)
              ) {
                dimensions.current = { width, height };
                setRevision((value) => value + 1);
              }
            }}
          />
          <StickySentinel
            id={id ? `${id}-sentinel` : undefined}
            className="ui-sticky-sentinel"
            flatten={false}
          />
          {typeof children === 'string' || typeof children === 'number' ? (
            <text>{children}</text>
          ) : (
            children
          )}
        </StickyBoxFrame>
      )}
    />
  );
}
