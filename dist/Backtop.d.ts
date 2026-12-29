import type { ReactNode } from '@lynx-js/react';
import type { CSSProperties } from '@lynx-js/types';
export type BacktopRequest = {
    duration: number;
};
import type { GlassEffectProps } from './buttonEffect.js';
export type BacktopProps = GlassEffectProps & {
    scrollTop: number;
    onBacktop: (request: BacktopRequest) => void;
    top?: number;
    duration?: number;
    zIndex?: number;
    bottom?: number;
    right?: number;
    shape?: 'circle' | 'square';
    text?: string;
    iconStyle?: CSSProperties;
    children?: ReactNode;
    className?: string;
    style?: CSSProperties;
};
/** Scrolling belongs to the caller's scroll-view/List/host, never the global page. */
export declare function Backtop(props: BacktopProps): import("@lynx-js/react").JSX.Element;
