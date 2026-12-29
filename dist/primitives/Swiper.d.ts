import type { ReactNode } from '@lynx-js/react';
import type { MainThread } from '@lynx-js/types';
import type { SwiperRef as NativeSwiperRef } from '@lynx-js/lynx-ui';
import type { Ref } from '@lynx-js/react';
import type { SwiperProps, SwiperChangeSource, SwiperRef } from "../Swiper.jsx";
declare function useSwiperController({ list, current, defaultCurrent, onChange, onClick, autoplay, interval, duration, loop, height, displayMultipleItems, previousMargin, nextMargin, neighborHeight, indicator, indicatorPosition, valueKey, textKey, imageMode, renderItem, renderIndicator, customIndicatorClass, customItemClass, customPrevClass, customNextClass, customTextClass, customTextStyle, className, style, }: SwiperProps, ref: Ref<SwiperRef>): {
    readonly indicator: boolean | import("../Swiper.jsx").SwiperIndicator;
    readonly ready: boolean;
    readonly before: number;
    readonly viewport: number;
    readonly box: {
        width: number;
        height: number;
    };
    readonly native: import("react").RefObject<NativeSwiperRef>;
    readonly count: number;
    readonly loop: boolean;
    readonly multiple: number;
    readonly data: import("../Swiper.jsx").SwiperItem[];
    readonly itemWidth: number;
    readonly actual: number;
    readonly duration: number;
    readonly card: boolean;
    readonly cardAnimation: (value: number, index: number) => {};
    readonly cardFirstFrame: () => {};
    readonly swipeStart: () => void;
    readonly change: (next: number) => void;
    readonly renderItem: ((options: {
        item: import("../Swiper.jsx").SwiperItem;
        index: number;
    }) => ReactNode) | undefined;
    readonly valueKey: string;
    readonly imageMode: import("../imgModel.js").ImgMode;
    readonly textKey: string;
    readonly customTextClass: string;
    readonly customTextStyle: import("@lynx-js/types").CSSProperties | undefined;
    readonly customItemClass: string;
    readonly customPrevClass: string;
    readonly customNextClass: string;
    readonly draggingRef: import("react").MutableRefObject<boolean>;
    readonly onClick: (index: number, item: (typeof list)[number]) => void;
    readonly cardFrames: import("@lynx-js/react").MainThreadRef<Record<number, MainThread.Element | undefined>>;
    readonly smallHeight: number;
    readonly className: string;
    readonly height: string | number;
    readonly style: import("@lynx-js/types").CSSProperties | undefined;
    readonly pending: import("react").MutableRefObject<{
        index: number;
        source: SwiperChangeSource;
        notify: boolean;
    } | null>;
    readonly setBox: import("react").Dispatch<import("react").SetStateAction<{
        width: number;
        height: number;
    }>>;
    readonly renderIndicator: ((options: {
        current: number;
        total: number;
    }) => ReactNode) | undefined;
    readonly indicatorPosition: "left" | "right" | "top" | "bottom" | "top-left" | "top-right" | "bottom-left" | "bottom-right";
    readonly customIndicatorClass: string;
    readonly move: (target: number, source?: SwiperChangeSource) => void;
};
export type SwiperRootState = NonNullable<ReturnType<typeof useSwiperController>>;
export type SwiperRootProps = SwiperProps & {
    render: (state: SwiperRootState) => ReactNode;
};
/** Unstyled state/interaction root. The render callback supplies structure and visuals. */
export declare const SwiperRoot: (props: SwiperProps & {
    render: (state: SwiperRootState) => ReactNode;
} & import("react").RefAttributes<SwiperRef>) => React.ReactElement | null;
export declare const SwiperCardViewportPart: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const SwiperCardContent: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const SwiperClip: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const SwiperNative: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const SwiperTitle: ((props: Omit<import("@lynx-js/types").TextProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const SwiperItemPart: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const SwiperFrame: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const SwiperMeasure: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export {};
