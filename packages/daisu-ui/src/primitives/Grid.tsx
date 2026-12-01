import { createViewPart, createTextPart } from './parts.js';
import { Children, createContext, useContext, useState } from '@lynx-js/react';
import type { ReactNode } from '@lynx-js/react';
import type { TouchEvent } from '@lynx-js/types';

import { usePressState } from '../usePressState.js';

import { PartStateProvider, controllerPartState } from './state.js';
export const GridContext = createContext<GridContextValue | undefined>(undefined);
import type { GridProps, GridContextValue, GridItemProps } from '../Grid.js';
function useGridController({
  column,
  border = false,
  gutter = 0,
  square = false,
  clickable = false,
  bgColor,
  hoverClass = '',
  center = true,
  direction = 'vertical',
  reverse = false,
  iconSize = 32,
  onNavigate,
  children,
  className = '',
  style,
}: GridProps) {
  const items = (Children.toArray(children) as unknown as ReactNode[]).filter(
      (item) => item !== null && item !== undefined && typeof item !== 'boolean',
    ),
    count = items.length;
  const columns =
      column !== undefined && Number.isFinite(column) && column > 0
        ? Math.max(1, Math.floor(column))
        : Math.max(1, count),
    spacing = Number.isFinite(gutter) ? Math.max(0, gutter) : 0,
    [width, setWidth] = useState(0);
  const shared = {
    columns,
    count,
    spacing,
    column,
    border,
    square,
    clickable,
    bgColor,
    hoverClass,
    center,
    direction,
    reverse,
    iconSize,
    onNavigate,
    cellSize: Math.max(0, width - spacing) / columns,
  };
  return {
    className,
    spacing,
    square,
    style,
    setWidth,
    items: items.map((item, index) => (
      <GridContext.Provider
        key={
          typeof item === 'object' &&
          item !== null &&
          'key' in item &&
          item.key !== null &&
          item.key !== undefined
            ? String(item.key)
            : index
        }
        value={{ ...shared, index }}
      >
        {item}
      </GridContext.Provider>
    )),
    shared,
  } as const;
}
export type GridRootState = NonNullable<ReturnType<typeof useGridController>>;
export type GridRootProps = GridProps & { render: (state: GridRootState) => ReactNode };
/** Unstyled state/interaction root. The render callback supplies structure and visuals. */
export function GridRoot({ render, ...props }: GridRootProps) {
  const state = useGridController(props);
  return state == null ? null : (
    <PartStateProvider state={controllerPartState(state)}>{render(state)}</PartStateProvider>
  );
}

function useGridItemController({
  text,
  icon,
  iconColor,
  iconSize,
  renderIcon,
  children,
  isDot,
  value,
  max,
  type,
  badgeProps,
  ellipsis = false,
  url,
  linkType = 'push',
  onNavigate,
  onItemClick,
  className = '',
  textClassName = '',
  iconClassName = '',
  style,
}: GridItemProps) {
  const grid = useContext(GridContext),
    press = usePressState(grid?.clickable ?? false),
    spacing = grid?.spacing ?? 0,
    columns = grid?.columns ?? 1,
    index = grid?.index ?? 0,
    hasIcon = renderIcon !== undefined || !!icon;
  const badge = {
    max: 99,
    ...badgeProps,
    ...(value !== undefined ? { value } : {}),
    ...(isDot !== undefined ? { isDot } : {}),
    ...(max !== undefined ? { max } : {}),
    ...(type !== undefined ? { type } : {}),
  };
  const tap = (event: TouchEvent) => {
    'background only';
    if (grid && !grid.clickable) return;
    onItemClick?.(event);
    if (url) (onNavigate ?? grid?.onNavigate)?.(url, { replace: linkType === 'replace' });
  };
  const horizontal = grid?.direction === 'horizontal',
    reverse = grid?.reverse;
  return {
    grid,
    className,
    columns,
    spacing,
    index,
    style,
    tap,
    text,
    horizontal,
    reverse,
    press,
    children,
    hasIcon,
    iconClassName,
    badge,
    renderIcon,
    icon,
    iconSize,
    iconColor,
    textClassName,
    ellipsis,
  } as const;
}
export type GridItemRootState = NonNullable<ReturnType<typeof useGridItemController>>;
export type GridItemRootProps = GridItemProps & { render: (state: GridItemRootState) => ReactNode };
/** Unstyled state/interaction root. The render callback supplies structure and visuals. */
export function GridItemRoot({ render, ...props }: GridItemRootProps) {
  const state = useGridItemController(props);
  return state == null ? null : (
    <PartStateProvider state={controllerPartState(state)}>{render(state)}</PartStateProvider>
  );
}

export const GridFrame = createViewPart('GridFrame');
export const GridItemFrame = createViewPart('GridItemFrame');
export const GridItemContent = createViewPart('GridItemContent');
export const GridItemIcon = createViewPart('GridItemIcon');
export const GridItemText = createViewPart('GridItemText');
export const GridItemLabel = createTextPart('GridItemLabel');
export const GridLineTop = createViewPart('GridLineTop');
export const GridLineRight = createViewPart('GridLineRight');
