import { PartStateProvider, controllerPartState } from './state.js';
import { createViewPart, createTextPart } from './parts.js';
import type { ReactNode } from '@lynx-js/react';

import { imgDimension } from '../imgModel.js';

import type { EmptyProps } from '../Empty.js';
function useEmptyController({
  icon = 'empty',
  iconSize = 98,
  iconColor,
  tip,
  image,
  bottom,
  className = '',
  style,
}: EmptyProps) {
  const dimension = imgDimension(iconSize, 98);
  const customImage = image !== undefined && image !== null;

  return { className, style, customImage, image, dimension, iconColor, icon, tip, bottom } as const;
}
export type EmptyRootState = NonNullable<ReturnType<typeof useEmptyController>>;
export type EmptyRootProps = EmptyProps & { render: (state: EmptyRootState) => ReactNode };
/** Headless controller. Render receives state/handlers; it supplies all structure and visuals. */
export function EmptyRoot({ render, ...props }: EmptyRootProps) {
  const state = useEmptyController(props);
  return state == null ? null : (
    <PartStateProvider state={controllerPartState(state)}>{render(state)}</PartStateProvider>
  );
}

export const EmptyFrame = createViewPart('EmptyFrame');
export const EmptyIcon = createViewPart('EmptyIcon');
export const EmptyTip = createTextPart('EmptyTip');
export const EmptyTipView = createViewPart('EmptyTipView');
