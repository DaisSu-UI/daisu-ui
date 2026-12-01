import { PartStateProvider, controllerPartState } from './state.js';
import { createImagePart, createTextPart, createViewPart } from './parts.js';

import type { ReactNode } from '@lynx-js/react';

import { avatarMetrics, avatarVisibleCount } from '../avatarModel.js';

import type { AvatarGroupProps, AvatarGroupItem } from '../Avatar.js';
function useAvatarGroupController({
  items,
  maxCount,
  cascading = 'left-up',
  size = 'normal',
  shape = 'round',
  collapseAvatar,
  vertical = false,
  className = '',
  style,
}: AvatarGroupProps) {
  const count = avatarVisibleCount(items.length, maxCount);
  const overflow = items.length - count;
  const metrics = avatarMetrics(size);
  const visible: AvatarGroupItem[] = [
    ...items.slice(0, count),
    ...(overflow
      ? [
          {
            key: '__collapse__',
            text: collapseAvatar || `+${overflow}`,
            className: 'ui-avatar-collapse',
          },
        ]
      : []),
  ];

  return { vertical, className, style, visible, count, size, shape, metrics, cascading } as const;
}
export type AvatarGroupRootState = NonNullable<ReturnType<typeof useAvatarGroupController>>;
export type AvatarGroupRootProps = AvatarGroupProps & {
  render: (state: AvatarGroupRootState) => ReactNode;
};
/** Headless controller. Render receives state/handlers; it supplies all structure and visuals. */
export function AvatarGroupRoot({ render, ...props }: AvatarGroupRootProps) {
  const state = useAvatarGroupController(props);
  return state == null ? null : (
    <PartStateProvider state={controllerPartState(state)}>{render(state)}</PartStateProvider>
  );
}

export const AvatarImagePart = createImagePart('AvatarImagePart');
export const AvatarText = createTextPart('AvatarText');
export const AvatarIcon = createViewPart('AvatarIcon');
export const AvatarFrame = createViewPart('AvatarFrame');
export const AvatarGroupFrame = createViewPart('AvatarGroupFrame');

import { useLocale } from '../useLocale.js';

import type { AvatarProps } from '../Avatar.js';
function useAvatarController({
  src = '',
  text = '',
  icon = '',
  size = 'normal',
  shape = 'round',
  bgColor,
  color,
  alt = '',
  mode = 'aspectFill',
  onTap,
  onError,
  children,
  className = '',
  style,
}: AvatarProps) {
  const { t: localeText } = useLocale();
  const metrics = avatarMetrics(size);
  const foreground = color || (bgColor ? '#fff' : undefined);
  return {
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
  } as const;
}
export type AvatarRootState = NonNullable<ReturnType<typeof useAvatarController>>;
export type AvatarRootProps = AvatarProps & { render: (state: AvatarRootState) => ReactNode };
/** Unstyled state/interaction root. The render callback supplies structure and visuals. */
export function AvatarRoot({ render, ...props }: AvatarRootProps) {
  const state = useAvatarController(props);
  return state == null ? null : (
    <PartStateProvider state={controllerPartState(state)}>{render(state)}</PartStateProvider>
  );
}
