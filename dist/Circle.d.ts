import type { ReactNode } from '@lynx-js/react';
import type { CSSProperties } from '@lynx-js/types';
import type { CircleColor } from './circleModel.js';
export type CircleProps = {
    value?: number;
    size?: number;
    color?: CircleColor;
    layerColor?: string;
    fill?: string;
    speed?: number;
    text?: string;
    strokeWidth?: number;
    strokeLinecap?: 'round' | 'butt' | 'square';
    clockwise?: boolean;
    children?: ReactNode;
    className?: string;
    style?: CSSProperties;
};
export declare function Circle(props: CircleProps): import("@lynx-js/react").JSX.Element;
