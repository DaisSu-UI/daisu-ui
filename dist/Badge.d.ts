import type { ReactNode } from '@lynx-js/react';
import type { CSSProperties } from '@lynx-js/types';
export type BadgeProps = {
    value?: string | number;
    max?: number;
    top?: string | number;
    right?: string | number;
    isDot?: boolean;
    hidden?: boolean;
    type?: 'primary' | 'success' | 'warning' | 'alert' | 'danger' | 'info';
    bgColor?: string;
    showZero?: boolean;
    shape?: 'circle' | 'square' | 'bubble';
    border?: boolean;
    children?: ReactNode;
    className?: string;
    style?: CSSProperties;
};
export declare function Badge(props: BadgeProps): import("@lynx-js/react").JSX.Element;
