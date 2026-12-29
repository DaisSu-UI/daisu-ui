import type { ReactNode } from '@lynx-js/react';
import type { CSSProperties } from '@lynx-js/types';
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
export declare function Skeleton(props: SkeletonProps): import("@lynx-js/react").JSX.Element;
