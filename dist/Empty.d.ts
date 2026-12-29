import type { ReactNode } from '@lynx-js/react';
import type { CSSProperties } from '@lynx-js/types';
export type EmptyProps = {
    icon?: string;
    iconSize?: number | string;
    iconColor?: string;
    tip?: ReactNode;
    image?: ReactNode;
    bottom?: ReactNode;
    className?: string;
    style?: CSSProperties;
};
/** Empty uses SVG glyphs; the business EmptyState remains independent. */
export declare function Empty(props: EmptyProps): import("@lynx-js/react").JSX.Element;
