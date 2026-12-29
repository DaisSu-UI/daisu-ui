import type { ReactNode } from '@lynx-js/react';
import type { CSSProperties } from '@lynx-js/types';
export type DividerAlign = 'left' | 'center' | 'right';
export type DividerProps = {
    children?: ReactNode;
    label?: string;
    align?: DividerAlign;
    contentPosition?: DividerAlign;
    color?: string;
    hairline?: boolean;
    dashed?: boolean;
    vertical?: boolean;
    className?: string;
    style?: CSSProperties;
};
export declare function Divider({ children, label, align, contentPosition, color, hairline, dashed, vertical, className, style, }: DividerProps): import("@lynx-js/react").JSX.Element;
