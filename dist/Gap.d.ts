import type { CSSProperties } from '@lynx-js/types';
export type GapProps = {
    height?: number | string;
    bgColor?: string;
    safeAreaBottom?: boolean;
    bottomSafeAreaHeight?: number;
    className?: string;
    style?: CSSProperties;
};
export declare function Gap({ height, bgColor, safeAreaBottom, bottomSafeAreaHeight, className, style, }: GapProps): import("@lynx-js/react").JSX.Element;
