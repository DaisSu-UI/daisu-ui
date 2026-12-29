import type { CSSProperties } from '@lynx-js/types';
import type { ProgressColor } from './progressModel.js';
export type PercentPosition = {
    type?: 'inner' | 'outer';
    align?: 'left' | 'center' | 'right';
};
export type ProgressProps = {
    percentage?: number;
    hideText?: boolean;
    color?: ProgressColor;
    status?: 'success' | 'danger' | 'warning' | 'alert';
    duration?: number;
    percentPosition?: PercentPosition;
    className?: string;
    style?: CSSProperties;
};
export declare function Progress(props: ProgressProps): import("@lynx-js/react").JSX.Element;
