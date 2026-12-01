import { createViewPart } from './parts.js';
import { useLocale } from '../useLocale.js';
import type { ReactNode } from '@lynx-js/react';

import { PartStateProvider, controllerPartState } from './state.js';
export function skeletonRows(
  rowCol: readonly SkeletonRow[] | undefined,
  theme: SkeletonTheme,
): SkeletonCell[][] {
  return (rowCol?.length ? rowCol : themes[theme]).map((row) =>
    typeof row === 'number'
      ? Array.from(
          { length: Number.isFinite(row) ? Math.max(0, Math.min(100, Math.floor(row))) : 0 },
          () => ({}),
        )
      : Array.isArray(row)
        ? [...row]
        : [row as SkeletonCell],
  );
}
export const themes: Record<SkeletonTheme, readonly SkeletonRow[]> = {
  avatar: [{ type: 'circle', size: 64 }],
  image: [{ type: 'rect', size: 64 }],
  text: [
    1,
    [
      { width: '24%', height: 16, marginRight: 16 },
      { width: '76%', height: 16 },
    ],
  ],
  paragraph: [1, 1, 1, { width: '55%' }],
};
import type { SkeletonProps, SkeletonTheme, SkeletonCell, SkeletonRow } from '../Skeleton.js';
function useSkeletonController({
  theme = 'text',
  rowCol,
  loading = true,
  animation = '',
  children,
  className = '',
  style,
}: SkeletonProps) {
  const { t: localeText } = useLocale();
  const rows = skeletonRows(rowCol, theme);
  return {
    className,
    style,
    loading,
    localeText,
    rows,
    animation,
    rowCol,
    theme,
    children,
  } as const;
}
export type SkeletonRootState = NonNullable<ReturnType<typeof useSkeletonController>>;
export type SkeletonRootProps = SkeletonProps & { render: (state: SkeletonRootState) => ReactNode };
/** Unstyled state/interaction root. The render callback supplies structure and visuals. */
export function SkeletonRoot({ render, ...props }: SkeletonRootProps) {
  const state = useSkeletonController(props);
  return state == null ? null : (
    <PartStateProvider state={controllerPartState(state)}>{render(state)}</PartStateProvider>
  );
}

export const SkeletonFrame = createViewPart('SkeletonFrame');
export const SkeletonContent = createViewPart('SkeletonContent');
export const SkeletonRowPart = createViewPart('SkeletonRowPart');
export const SkeletonCol = createViewPart('SkeletonCol');
export const SkeletonShimmer = createViewPart('SkeletonShimmer');
