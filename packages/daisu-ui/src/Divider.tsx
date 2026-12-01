import { DividerLine, DividerRoot, DividerContent, DividerLabel } from './primitives/structure.js';
import type { ReactNode } from '@lynx-js/react';
import type { CSSProperties } from '@lynx-js/types';

export type DividerAlign = 'left' | 'center' | 'right';
export type DividerProps = {
  children?: ReactNode;
  label?: string;
  align?: DividerAlign;
  contentPosition?: DividerAlign;
  color?: string;
  hairline?: boolean;
  dashed?: boolean;
  vertical?: boolean;
  className?: string;
  style?: CSSProperties;
};

export function Divider({
  children,
  label,
  align = 'center',
  contentPosition = align,
  color,
  hairline = true,
  dashed = false,
  vertical = false,
  className = '',
  style,
}: DividerProps) {
  const content = children ?? label;
  const hasContent =
    !vertical && content !== undefined && content !== null && content !== false && content !== '';
  const line = <DividerLine className="ui-divider-line ui-divider-line-leading" />;
  return (
    <DividerRoot
      className={`ui-divider ui-divider-${contentPosition} ${hasContent ? 'ui-divider-with-content' : ''} ${hairline ? 'ui-divider-hairline' : ''} ${dashed ? 'ui-divider-dashed' : ''} ${vertical ? 'ui-divider-vertical' : ''} ${className}`}
      style={style}
    >
      {line}
      {hasContent ? (
        <>
          <DividerContent className="ui-divider-content">
            {typeof content === 'string' || typeof content === 'number' ? (
              <DividerLabel className="ui-divider-label" style={{ color }}>
                {content}
              </DividerLabel>
            ) : (
              content
            )}
          </DividerContent>
          <DividerLine className="ui-divider-line ui-divider-line-trailing" />
        </>
      ) : null}
    </DividerRoot>
  );
}
