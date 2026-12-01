import { AvatarRoot } from './primitives/Avatar.js';
import type { AvatarRootState } from './primitives/Avatar.js';

import {
  AvatarImagePart,
  AvatarText,
  AvatarIcon,
  AvatarFrame,
  AvatarGroupFrame,
} from './primitives/Avatar.js';
import { AvatarGroupRoot } from './primitives/Avatar.js';

import { useState } from '@lynx-js/react';
import type { ReactNode } from '@lynx-js/react';
import type { BaseEvent, CSSProperties, ImageErrorEvent } from '@lynx-js/types';
import { Icon } from './Icon.js';
import { useConfigProvider } from './configContext.js';
import { scaledFontLength, scaledLineLength } from './environmentModel.js';

import type { AvatarSize } from './avatarModel.js';

export type AvatarProps = {
  src?: string;
  text?: string;
  icon?: string;
  size?: AvatarSize;
  shape?: 'round' | 'square';
  bgColor?: string;
  color?: string;
  alt?: string;
  mode?: 'scaleToFill' | 'aspectFit' | 'aspectFill' | 'center';
  onTap?: () => void;
  onError?: (event: BaseEvent<'error', ImageErrorEvent>) => void;
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
};

function AvatarImage({
  src,
  mode,
  fallback,
  onError,
}: {
  src: string;
  mode: AvatarProps['mode'];
  fallback: ReactNode;
  onError: AvatarProps['onError'];
}) {
  const [failed, setFailed] = useState(false);
  return failed ? (
    fallback
  ) : (
    <AvatarImagePart
      className="ui-avatar-image"
      src={src}
      mode={mode}
      binderror={(event) => {
        'background only';
        setFailed(true);
        onError?.(event);
      }}
    />
  );
}

export function Avatar(props: AvatarProps) {
  return <AvatarRoot {...props} render={(state) => <AvatarVisual {...state} />} />;
}
function AvatarVisual({
  alt,
  text,
  metrics,
  foreground,
  icon,
  shape,
  className,
  bgColor,
  style,
  onTap,
  localeText,
  children,
  src,
  mode,
  onError,
}: AvatarRootState) {
  const { environment } = useConfigProvider();
  const textMetrics = { fontSize: scaledFontLength(metrics.font, environment), lineHeight: scaledLineLength(metrics.line, environment), color: foreground };
  const fallback =
    alt || text ? (
      <AvatarText
        className="ui-avatar-text"
        style={textMetrics}
        text-maxline="1"
        text-overflow="ellipsis"
      >
        {alt || text}
      </AvatarText>
    ) : icon ? (
      <AvatarIcon className="ui-avatar-icon" style={{ width: metrics.font, height: metrics.font }}>
        {foreground ? (
          <Icon name={icon} color={foreground} />
        ) : (
          <>
            <Icon name={icon} color="var(--cso-ui-text-muted)" className="ui-avatar-icon-light" />
            <Icon name={icon} color="var(--cso-ui-text-muted)" className="ui-avatar-icon-dark" />
          </>
        )}
      </AvatarIcon>
    ) : null;
  const content = text ? (
    <AvatarText
      className="ui-avatar-text"
      style={textMetrics}
      text-maxline="1"
      text-overflow="ellipsis"
    >
      {text}
    </AvatarText>
  ) : (
    fallback
  );
  return (
    <AvatarFrame
      className={`ui-avatar ui-avatar-${shape} ${className}`}
      style={{
        width: metrics.dimension,
        height: metrics.dimension,
        backgroundColor: bgColor,
        ...style,
      }}
      bindtap={onTap}
      accessibility-element={!!onTap || !!alt}
      accessibility-traits={onTap ? 'button' : 'image'}
      accessibility-label={alt || text || localeText('avatar.label')}
    >
      {children !== undefined && children !== null && children !== false ? (
        typeof children === 'string' || typeof children === 'number' ? (
          <AvatarText
            className="ui-avatar-text"
            style={textMetrics}
          >
            {children}
          </AvatarText>
        ) : (
          children
        )
      ) : src ? (
        <AvatarImage key={src} src={src} mode={mode} fallback={fallback} onError={onError} />
      ) : (
        content
      )}
    </AvatarFrame>
  );
}

export type AvatarGroupItem = AvatarProps & { key?: string | number };
export type AvatarGroupProps = {
  items: readonly AvatarGroupItem[];
  maxCount?: number;
  cascading?: 'left-up' | 'right-up';
  size?: AvatarSize;
  shape?: 'round' | 'square';
  collapseAvatar?: string;
  vertical?: boolean;
  className?: string;
  style?: CSSProperties;
};

export function AvatarGroup(props: AvatarGroupProps) {
  return (
    <AvatarGroupRoot
      {...props}
      render={({ vertical, className, style, visible, count, size, shape, metrics, cascading }) => (
        <AvatarGroupFrame
          className={`ui-avatar-group ${vertical ? 'ui-avatar-group-vertical' : ''} ${className}`}
          style={style}
        >
          {visible.map(({ key, style: itemStyle, className: itemClass = '', ...item }, index) => (
            <Avatar
              key={index === count ? 'collapse' : `avatar:${typeof key}:${key ?? index}`}
              {...item}
              size={size}
              shape={shape}
              className={`ui-avatar-group-item ${itemClass}`}
              style={{
                ...itemStyle,
                ...(index
                  ? vertical
                    ? { marginTop: metrics.overlap }
                    : { marginLeft: metrics.overlap }
                  : {}),
                zIndex: cascading === 'left-up' ? index + 1 : count - index,
              }}
            />
          ))}
        </AvatarGroupFrame>
      )}
    />
  );
}
