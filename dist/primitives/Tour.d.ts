import type { ReactNode } from '@lynx-js/react';
import type { NodesRef } from '@lynx-js/types';
import type { BubbleRect } from '../bubblePosition.js';
import type { Ref } from '@lynx-js/react';
export declare const validRect: (r: BubbleRect | null) => boolean | null;
export declare const positive: (n: number) => number;
import type { TourProps, TourRenderState, TourRef } from "../Tour.jsx";
declare function useTourController({ show, onShowChange, steps, current, defaultCurrent, onCurrentChange, onChange, mask, maskColor, offset, duration, borderRadius, padding, prevText, nextText, skipText, finishText, highlightStyle, clickMaskNext, zIndex, showTourButtons, rootPortal, missingStrategy, scrollToTarget, getTargetRect, onPrev, onNext, onFinish, onSkip, onError, renderContent, renderHighlight, renderPrev, renderNext, renderSkip, renderFinish, className, style, }: TourProps, ref: Ref<TourRef>): {
    readonly viewport: import("react").MutableRefObject<NodesRef | null>;
    readonly show: boolean;
    readonly updatePosition: () => void;
    readonly ready: boolean;
    readonly duration: number;
    readonly className: string;
    readonly zIndex: number;
    readonly style: import("@lynx-js/types").CSSProperties | undefined;
    readonly clickMaskNext: boolean;
    readonly navigate: (direction: -1 | 1) => void;
    readonly hole: {
        left: number;
        top: number;
        width: number;
        height: number;
    };
    readonly borderRadius: number;
    readonly mask: boolean;
    readonly bounds: BubbleRect;
    readonly maskColor: string;
    readonly highlightStyle: import("@lynx-js/types").CSSProperties | undefined;
    readonly renderHighlight: ((state: TourRenderState) => ReactNode) | undefined;
    readonly state: TourRenderState;
    readonly position: import("../bubblePosition.js").BubblePosition;
    readonly actionsWidth: number;
    readonly setPanelSize: import("react").Dispatch<import("react").SetStateAction<{
        width: number;
        height: number;
    }>>;
    readonly renderContent: ((state: TourRenderState) => ReactNode) | undefined;
    readonly step: import("../Tour.jsx").TourStep;
    readonly showTourButtons: boolean;
    readonly setActionsWidth: import("react").Dispatch<import("react").SetStateAction<number>>;
    readonly selected: number;
    readonly renderPrev: ((state: TourRenderState) => ReactNode) | undefined;
    readonly prevText: string;
    readonly renderSkip: ((state: TourRenderState) => ReactNode) | undefined;
    readonly skipText: string;
    readonly steps: readonly import("../Tour.jsx").TourStep[];
    readonly renderFinish: ((state: TourRenderState) => ReactNode) | undefined;
    readonly finishText: string;
    readonly renderNext: ((state: TourRenderState) => ReactNode) | undefined;
    readonly nextText: string;
    readonly rootPortal: boolean;
};
export type TourRootState = NonNullable<ReturnType<typeof useTourController>>;
export type TourRootProps = TourProps & {
    render: (state: TourRootState) => ReactNode;
};
/** Unstyled state/interaction root. The render callback supplies structure and visuals. */
export declare const TourRoot: (props: TourProps & {
    render: (state: TourRootState) => ReactNode;
} & import("react").RefAttributes<TourRef>) => React.ReactElement | null;
export declare const TourViewport: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const TourBlocker: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const TourHighlight: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const TourPopover: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const TourInfo: ((props: Omit<import("@lynx-js/types").TextProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const TourButtons: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export {};
