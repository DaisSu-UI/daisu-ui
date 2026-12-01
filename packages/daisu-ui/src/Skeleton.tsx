import {
  SkeletonFrame,
  SkeletonContent,
  SkeletonRowPart,
  SkeletonCol,
  SkeletonShimmer,
} from './primitives/Skeleton.js';
import { SkeletonRoot, themes } from './primitives/Skeleton.js';

import type { ReactNode } from '@lynx-js/react';
import type { CSSProperties } from '@lynx-js/types';
import { imgDimension } from './imgModel.js';
export type SkeletonTheme = 'avatar' | 'image' | 'text' | 'paragraph';
export type SkeletonCell = {
  type?: 'text' | 'rect' | 'circle';
  size?: number | string;
  width?: number | string;
  height?: number | string;
  margin?: number | string;
  marginLeft?: number | string;
  marginRight?: number | string;
  borderRadius?: number | string;
  background?: string;
  backgroundColor?: string;
};
export type SkeletonRow = number | SkeletonCell | readonly SkeletonCell[];
export type SkeletonProps = {
  theme?: SkeletonTheme;
  rowCol?: readonly SkeletonRow[];
  loading?: boolean;
  animation?: '' | 'gradient' | 'flashed';
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
};

function cellStyle(cell: SkeletonCell): CSSProperties {
  const style: CSSProperties = {};
  if (cell.size !== undefined) {
    style.width = imgDimension(cell.size, 16);
    style.height = style.width;
  }
  for (const key of [
    'width',
    'height',
    'margin',
    'marginLeft',
    'marginRight',
    'borderRadius',
  ] as const)
    if (cell[key] !== undefined)
      style[key] =
        typeof cell[key] === 'number' && key.startsWith('margin')
          ? `${Number.isFinite(cell[key]) ? cell[key] : 0}px`
          : imgDimension(cell[key], 0);
  if (cell.background !== undefined) style.background = cell.background;
  if (cell.backgroundColor !== undefined) style.backgroundColor = cell.backgroundColor;
  return style;
}
export function Skeleton(props: SkeletonProps) {
  return (
    <SkeletonRoot
      {...props}
      render={({
        className,
        style,
        loading,
        localeText,
        rows,
        animation,
        rowCol,
        theme,
        children,
      }) => (
        <SkeletonFrame
          className={`ui-skeleton ${className}`}
          style={style}
          accessibility-element={loading}
          accessibility-label={loading ? localeText('common.loading') : undefined}
        >
          {loading ? (
            <SkeletonContent className="ui-skeleton-content">
              {rows.map((row, index) => (
                <SkeletonRowPart
                  className={`ui-skeleton-row ${index === rows.length - 1 ? 'ui-skeleton-row-last' : ''}`}
                  key={index}
                >
                  {row.map((cell, col) => (
                    <SkeletonCol
                      className={`ui-skeleton-col ui-skeleton-${cell.type || 'text'} ${animation ? `ui-skeleton-animation-${animation}` : ''}`}
                      key={col}
                      style={{
                        ...(row.length > 1 &&
                        typeof (rowCol?.length ? rowCol : themes[theme])[index] === 'number'
                          ? {
                              flex: 1,
                              width: undefined,
                              marginRight: col < row.length - 1 ? '12px' : 0,
                            }
                          : {}),
                        ...cellStyle(cell),
                      }}
                    >
                      {animation === 'gradient' ? (
                        <SkeletonShimmer className="ui-skeleton-shimmer" />
                      ) : null}
                    </SkeletonCol>
                  ))}
                </SkeletonRowPart>
              ))}
            </SkeletonContent>
          ) : typeof children === 'string' || typeof children === 'number' ? (
            <text>{children}</text>
          ) : (
            children
          )}
        </SkeletonFrame>
      )}
    />
  );
}
