import type { ReactNode } from '@lynx-js/react';
import type { OverlayProps } from "../Overlay.jsx";
declare function useOverlayController({ show, duration: durationProp, lockScroll, backdropBlur, zIndex, rootPortal, children, className, style, onTap, ...lifecycle }: OverlayProps): {
    readonly lifecycle: {
        onBeforeEnter?: (() => void) | undefined;
        onEnter?: (() => void) | undefined;
        onAfterEnter?: (() => void) | undefined;
        onBeforeLeave?: (() => void) | undefined;
        onLeave?: (() => void) | undefined;
        onAfterLeave?: (() => void) | undefined;
    };
    readonly show: boolean;
    readonly duration: number | {
        enter: number;
        leave: number;
    };
    readonly className: string;
    readonly zIndex: number;
    readonly style: import("@lynx-js/types").CSSProperties | undefined;
    readonly onTap: (() => void) | undefined;
    readonly lockScroll: boolean;
    readonly backdropBlur: number;
    readonly children: ReactNode;
    readonly rootPortal: boolean;
};
export type OverlayRootState = NonNullable<ReturnType<typeof useOverlayController>>;
export type OverlayRootProps = OverlayProps & {
    render: (state: OverlayRootState) => ReactNode;
};
/** Unstyled state/interaction root. The render callback supplies structure and visuals. */
export declare function OverlayRoot({ render, ...props }: OverlayRootProps): import("@lynx-js/react").JSX.Element | null;
export declare const OverlayContent: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export {};
