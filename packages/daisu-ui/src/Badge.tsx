import { BadgeFrame, BadgeContent, BadgeLabel } from './primitives/Badge.js';
import { BadgeRoot } from './primitives/Badge.js';
import type { ReactNode } from '@lynx-js/react';
import type { CSSProperties } from '@lynx-js/types';
import { badgeOffset } from './badgeModel.js';

export type BadgeProps = {
  value?: string | number;
  max?: number;
  top?: string | number;
  right?: string | number;
  isDot?: boolean;
  hidden?: boolean;
  type?: 'primary' | 'success' | 'warning' | 'alert' | 'danger' | 'info';
  bgColor?: string;
  showZero?: boolean;
  shape?: 'circle' | 'square' | 'bubble';
  border?: boolean;
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
};

export function Badge(props: BadgeProps) {
  return (
    <BadgeRoot
      {...props}
      render={({
        className,
        style,
        children,
        hidden,
        isDot,
        label,
        type,
        shape,
        fixed,
        border,
        top,
        right,
        bgColor,
      }) => (
        <BadgeFrame className={`ui-badge ${className}`} style={style}>
          {typeof children === 'string' || typeof children === 'number' ? (
            <text>{children}</text>
          ) : (
            children
          )}
          {!hidden && (isDot || label !== null) ? (
            <BadgeContent
              className={`ui-badge-content ui-badge-${type} ui-badge-${shape} ${fixed ? 'ui-badge-fixed' : ''} ${isDot ? 'ui-badge-dot' : ''} ${border ? 'ui-badge-bordered' : ''}`}
              style={{ top: badgeOffset(top), right: badgeOffset(right), backgroundColor: bgColor }}
            >
              {isDot ? null : <BadgeLabel className="ui-badge-label">{label}</BadgeLabel>}
            </BadgeContent>
          ) : null}
        </BadgeFrame>
      )}
    />
  );
}
