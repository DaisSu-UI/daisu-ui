import { PartStateProvider, controllerPartState } from './state.js';
import { createViewPart, createSvgPart, createImagePart } from './parts.js';
import { glyphSvg } from '../icons/render.js';
import { iconPaths } from '../icons/paths.js';
import type { IconName } from '../icons/paths.js';
import { useThemeColor } from '../themeColor.js';
import type { ReactNode } from '@lynx-js/react';
import type { IconProps } from '../Icon.js';
function useIconController({
  name,
  color,
  size = 16,
  className = '',
  accessibilityLabel,
  onTap,
}: IconProps) {
  const dimension = Number.isFinite(size) ? Math.max(0, size) : 16;
  const paint = useThemeColor(color);
  const path = iconPaths[name as IconName];
  const imageSource = /^(https?:\/\/|\/|\.\/|\.\.\/|data:image\/)/.test(name);
  const markup = (color: string) => glyphSvg(path, color);

  return {
    className,
    dimension,
    accessibilityLabel,
    onTap,
    name,
    path,
    markup,
    paint,
    imageSource,
  } as const;
}
export type IconRootState = NonNullable<ReturnType<typeof useIconController>>;
export type IconRootProps = IconProps & { render: (state: IconRootState) => ReactNode };
/** Headless controller. Render receives state/handlers; it supplies all structure and visuals. */
export function IconRoot({ render, ...props }: IconRootProps) {
  const state = useIconController(props);
  return state == null ? null : (
    <PartStateProvider state={controllerPartState(state)}>{render(state)}</PartStateProvider>
  );
}

export const IconFrame = createViewPart('IconFrame');
export const IconSvg = createSvgPart('IconSvg');
export const IconSvgImage = createImagePart('IconSvgImage');
