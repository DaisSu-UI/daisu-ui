import type { ReactNode } from '@lynx-js/react';
import type { SegmentedProps } from "../Segmented.jsx";
declare function useSegmentedController<T = unknown>({ options, value, defaultValue, onChange, onClick, disabled, theme, renderLabel, className, enableHapticFeedback, hapticFeedbackType, }: SegmentedProps<T>): {
    readonly theme: "outline" | "card";
    readonly disabled: boolean;
    readonly className: string;
    readonly selected: number;
    readonly items: import("../segmentedModel.js").SegmentedOption<T>[];
    readonly localeText: import("../locale.js").UiTranslate;
    readonly choose: (index: number) => void;
    readonly renderLabel: ((state: {
        option: import("../segmentedModel.js").SegmentedOption<T>;
        active: boolean;
        disabled: boolean;
    }) => ReactNode) | undefined;
};
export type SegmentedRootState<T = unknown> = NonNullable<ReturnType<typeof useSegmentedController<T>>>;
export type SegmentedRootProps<T = unknown> = SegmentedProps<T> & {
    render: (state: SegmentedRootState<T>) => ReactNode;
};
/** Unstyled state/interaction root. The render callback supplies structure and visuals. */
export declare function SegmentedRoot<T = unknown>({ render, ...props }: SegmentedRootProps<T>): import("@lynx-js/react").JSX.Element | null;
export declare const SegmentedFrame: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const SegmentedTrack: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const SegmentedSlider: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const SegmentedItem: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const SegmentedLabel: ((props: Omit<import("@lynx-js/types").TextProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const SegmentedOutlineBorder: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<import("@lynx-js/types").NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export {};
