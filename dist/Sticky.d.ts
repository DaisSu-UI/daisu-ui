import type { ReactNode } from '@lynx-js/react';
import type { CSSProperties } from '@lynx-js/types';
export type StickyRef = {
    /** 合并请求重新测量位置；可在滚动回调中调用，无需将 scrollTop 写入页面状态。 */
    refresh: () => void;
};
export type StickyProps = {
    offsetTop?: number;
    zIndex?: number;
    scrollTop?: number;
    children?: ReactNode;
    className?: string;
    style?: CSSProperties;
};
export type StickyBoxProps = {
    children?: ReactNode;
    className?: string;
    style?: CSSProperties;
};
export type Rect = {
    top: number;
    left: number;
    bottom: number;
    right: number;
    width: number;
    height: number;
};
export type Placement = {
    position: 'relative' | 'fixed' | 'absolute';
    top: number;
    left?: number;
};
/** Keeps the same child mounted through normal, pinned and container-end positions. */
export declare const Sticky: (props: StickyProps & import("react").RefAttributes<StickyRef>) => React.ReactElement | null;
export declare function StickyBox(props: StickyBoxProps): import("@lynx-js/react").JSX.Element;
