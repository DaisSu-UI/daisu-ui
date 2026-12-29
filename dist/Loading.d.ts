import type { ReactNode } from '@lynx-js/react';
import type { CSSProperties } from '@lynx-js/types';
export type LoadingSize = 'small' | 'medium' | 'large' | (string & {}) | number;
export type LoadingType = 'circular' | 'spinner' | 'dots' | 'wave';
export type LoadingProps = {
    type?: LoadingType;
    color?: string;
    size?: LoadingSize;
    text?: string;
    /** Legacy label keeps its horizontal layout unless direction is specified. */
    label?: string;
    children?: ReactNode;
    direction?: 'vertical' | 'horizontal';
    className?: string;
    spinnerClassName?: string;
    style?: CSSProperties;
};
export declare function Loading(props: LoadingProps): import("@lynx-js/react").JSX.Element;
