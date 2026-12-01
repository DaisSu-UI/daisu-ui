import { EmptyFrame, EmptyIcon, EmptyTip, EmptyTipView } from './primitives/Empty.js';
import { EmptyRoot } from './primitives/Empty.js';
import type { ReactNode } from '@lynx-js/react';
import type { CSSProperties } from '@lynx-js/types';
import { Icon } from './Icon.js';

export type EmptyProps = {
  icon?: string;
  iconSize?: number | string;
  iconColor?: string;
  tip?: ReactNode;
  image?: ReactNode;
  bottom?: ReactNode;
  className?: string;
  style?: CSSProperties;
};
/** Empty uses SVG glyphs; the business EmptyState remains independent. */
export function Empty(props: EmptyProps) {
  return (
    <EmptyRoot
      {...props}
      render={({
        className,
        style,
        customImage,
        image,
        dimension,
        iconColor,
        icon,
        tip,
        bottom,
      }) => (
        <EmptyFrame className={`ui-empty ${className}`} style={style}>
          {customImage ? (
            typeof image === 'string' || typeof image === 'number' ? (
              <text>{image}</text>
            ) : (
              image
            )
          ) : (
            <EmptyIcon className="ui-empty-icon" style={{ width: dimension, height: dimension }}>
              {iconColor ? (
                <Icon name={icon} size={1} color={iconColor} className="ui-empty-glyph" />
              ) : (
                <>
                  <Icon
                    name={icon}
                    size={1}
                    color="var(--cso-ui-disabled-text)"
                    className="ui-empty-glyph ui-empty-glyph-light"
                  />
                  <Icon
                    name={icon}
                    size={1}
                    color="var(--cso-ui-disabled-text)"
                    className="ui-empty-glyph ui-empty-glyph-dark"
                  />
                </>
              )}
            </EmptyIcon>
          )}
          {tip !== undefined && tip !== null && tip !== false && tip !== '' ? (
            typeof tip === 'string' || typeof tip === 'number' ? (
              <EmptyTip className="ui-empty-tip">{tip}</EmptyTip>
            ) : (
              <EmptyTipView className="ui-empty-tip">{tip}</EmptyTipView>
            )
          ) : null}
          {bottom !== undefined && bottom !== null && bottom !== false ? (
            typeof bottom === 'string' || typeof bottom === 'number' ? (
              <text>{bottom}</text>
            ) : (
              bottom
            )
          ) : null}
        </EmptyFrame>
      )}
    />
  );
}
