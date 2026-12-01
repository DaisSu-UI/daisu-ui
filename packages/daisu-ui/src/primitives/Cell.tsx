import { PartStateProvider, controllerPartState } from './state.js';
import { createViewPart, createTextPart } from './parts.js';
import type { ReactNode } from '@lynx-js/react';
import { usePressState } from '../usePressState.js';

import type { CellProps, CellGroupProps } from '../Cell.js';
function useCellController({
  title,
  description,
  value,
  placeholder,
  icon,
  clickable = false,
  arrow = false,
  arrowDirection = 'right',
  valueAlign = 'right',
  size = 'medium',
  center = false,
  required = false,
  markerSide = 'before',
  vertical = false,
  titleWidth,
  ellipsis = false,
  border,
  last = false,
  className = '',
  children,
  onTap,
}: CellProps) {
  const interactive = clickable || arrow;
  const press = usePressState(interactive);
  const hasRight =
    value !== undefined || placeholder !== undefined || children !== undefined || arrow;
  const handleTap = () => {
    'background only';
    if (interactive) onTap?.();
  };

  return {
    size,
    interactive,
    press,
    last,
    center,
    vertical,
    className,
    handleTap,
    border,
    titleWidth,
    icon,
    required,
    markerSide,
    title,
    description,
    hasRight,
    valueAlign,
    children,
    value,
    placeholder,
    ellipsis,
    arrow,
    arrowDirection,
  } as const;
}
export type CellRootState = NonNullable<ReturnType<typeof useCellController>>;
export type CellRootProps = CellProps & { render: (state: CellRootState) => ReactNode };
/** Headless controller. Render receives state/handlers; it supplies all structure and visuals. */
export function CellRoot({ render, ...props }: CellRootProps) {
  const state = useCellController(props);
  return state == null ? null : (
    <PartStateProvider state={controllerPartState(state)}>{render(state)}</PartStateProvider>
  );
}

function useCellGroupController({
  title,
  value,
  border = false,
  insert = false,
  className = '',
  children,
}: CellGroupProps) {
  return { border, insert, className, title, value, children } as const;
}
export type CellGroupRootState = NonNullable<ReturnType<typeof useCellGroupController>>;
export type CellGroupRootProps = CellGroupProps & {
  render: (state: CellGroupRootState) => ReactNode;
};
/** Headless controller. Render receives state/handlers; it supplies all structure and visuals. */
export function CellGroupRoot({ render, ...props }: CellGroupRootProps) {
  const state = useCellGroupController(props);
  return state == null ? null : (
    <PartStateProvider state={controllerPartState(state)}>{render(state)}</PartStateProvider>
  );
}

export const CellFrame = createViewPart('CellFrame');
export const CellBorder = createViewPart('CellBorder');
export const CellWrapper = createViewPart('CellWrapper');
export const CellMain = createViewPart('CellMain');
export const CellIcon = createViewPart('CellIcon');
export const CellCopy = createViewPart('CellCopy');
export const CellTitleRow = createViewPart('CellTitleRow');
export const CellRequired = createTextPart('CellRequired');
export const CellTitle = createTextPart('CellTitle');
export const CellDescription = createTextPart('CellDescription');
export const CellRight = createViewPart('CellRight');
export const CellValueWrap = createViewPart('CellValueWrap');
export const CellValue = createTextPart('CellValue');
export const CellArrow = createViewPart('CellArrow');
export const CellArrowMark = createViewPart('CellArrowMark');
export const CellGroupFrame = createViewPart('CellGroupFrame');
export const CellGroupTitle = createViewPart('CellGroupTitle');
export const CellGroupHeading = createTextPart('CellGroupHeading');
export const CellGroupValue = createTextPart('CellGroupValue');
export const CellGroupTitleLine = createViewPart('CellGroupTitleLine');
export const CellGroupBody = createViewPart('CellGroupBody');
