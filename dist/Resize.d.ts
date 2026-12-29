import type { ReactNode } from '@lynx-js/react';
export type ResizeRect = {
    width: number;
    height: number;
    top: number;
    right: number;
    bottom: number;
    left: number;
};
export type ResizeProps = {
    children?: ReactNode;
    className?: string;
    containerClassName?: string;
    onResize?: (rect: ResizeRect) => void;
};
/** Reports initial geometry and subsequent size changes using native layout events. */
export declare function Resize(props: ResizeProps): import("@lynx-js/react").JSX.Element;
