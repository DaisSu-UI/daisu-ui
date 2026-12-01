import { PartStateProvider, controllerPartState } from './state.js';
import { createViewPart, createTextPart } from './parts.js';
import type { ReactNode } from '@lynx-js/react';

import { badgeLabel } from '../badgeModel.js';

import type { BadgeProps } from '../Badge.js';
function useBadgeController({
  value,
  max,
  top,
  right,
  isDot = false,
  hidden = false,
  type = 'danger',
  bgColor,
  showZero = false,
  shape = 'circle',
  border = false,
  children,
  className = '',
  style,
}: BadgeProps) {
  const label = badgeLabel(value, max, showZero);
  const fixed = children !== undefined && children !== null && children !== false;

  return {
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
  } as const;
}
export type BadgeRootState = NonNullable<ReturnType<typeof useBadgeController>>;
export type BadgeRootProps = BadgeProps & { render: (state: BadgeRootState) => ReactNode };
/** Headless controller. Render receives state/handlers; it supplies all structure and visuals. */
export function BadgeRoot({ render, ...props }: BadgeRootProps) {
  const state = useBadgeController(props);
  return state == null ? null : (
    <PartStateProvider state={controllerPartState(state)}>{render(state)}</PartStateProvider>
  );
}

export const BadgeFrame = createViewPart('BadgeFrame');
export const BadgeContent = createViewPart('BadgeContent');
export const BadgeLabel = createTextPart('BadgeLabel');
