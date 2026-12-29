import type { ReactNode, Ref } from '@lynx-js/react';
import type { NodesRef } from '@lynx-js/types';
import type { TabsProps, TabsRef } from "../Tabs.jsx";
declare function useTabsController({ items, value, defaultValue, onChange, onClick, onDisabled, slidable, slidableNum, mapNum, mapTitle, showScrollbar, sticky, offsetTop, swipeable, animated, duration, lineTheme, lineWidth, lineHeight, color, inactiveColor, className, style, enableHapticFeedback, hapticFeedbackType, }: TabsProps, ref: Ref<TabsRef>): {
    readonly className: string;
    readonly style: import("@lynx-js/types").CSSProperties | undefined;
    readonly setViewport: import("react").Dispatch<import("react").SetStateAction<number>>;
    readonly sticky: boolean;
    readonly offsetTop: number;
    readonly scroll: import("react").MutableRefObject<NodesRef | null>;
    readonly scrolling: boolean;
    readonly showScrollbar: boolean;
    readonly withMap: boolean;
    readonly color: string | undefined;
    readonly inactiveColor: string | undefined;
    readonly localeText: import("../locale.js").UiTranslate;
    readonly setWidths: import("react").Dispatch<import("react").SetStateAction<Record<number, number>>>;
    readonly setLabels: import("react").Dispatch<import("react").SetStateAction<Record<number, number>>>;
    readonly left: number;
    readonly activeWidth: number;
    readonly lineTheme: import("../Tabs.jsx").TabsLineTheme;
    readonly lineW: string | number;
    readonly lineH: string | number;
    readonly mapTitle: string;
    readonly hasContent: boolean;
    readonly swipeable: boolean;
    readonly animated: boolean;
    readonly heights: Record<number, number>;
    readonly selected: number;
    readonly touch: import("react").MutableRefObject<{
        x: number;
        y: number;
        axis?: "x" | "y";
    } | null>;
    readonly setDrag: import("react").Dispatch<import("react").SetStateAction<number>>;
    readonly items: readonly import("../Tabs.jsx").TabsItem[];
    readonly viewport: number;
    readonly select: (index: number, click?: boolean, userInteraction?: boolean) => void;
    readonly drag: number;
    readonly milliseconds: number;
    readonly size: (setter: import("react").Dispatch<import("react").SetStateAction<Record<number, number>>>, index: number, n: number) => void;
    readonly setHeights: import("react").Dispatch<import("react").SetStateAction<Record<number, number>>>;
    readonly loaded: readonly number[];
    readonly map: boolean;
    readonly setMap: import("react").Dispatch<import("react").SetStateAction<boolean>>;
};
export type TabsRootState = ReturnType<typeof useTabsController>;
export type TabsRootProps = TabsProps & {
    render: (state: TabsRootState) => ReactNode;
};
export declare const TabsRoot: (props: import("../haptics.js").HapticFeedbackProps & {
    items: readonly import("../Tabs.jsx").TabsItem[];
    variant?: "standard";
    value?: import("../tabsModel.js").TabsValue;
    defaultValue?: import("../tabsModel.js").TabsValue;
    onChange?: (value: import("../tabsModel.js").TabsValue, event: import("../Tabs.jsx").TabsEvent) => void;
    onClick?: (event: import("../Tabs.jsx").TabsEvent) => void;
    onDisabled?: (event: import("../Tabs.jsx").TabsEvent) => void;
    slidable?: "auto" | "always";
    slidableNum?: number;
    mapNum?: number;
    mapTitle?: string;
    showScrollbar?: boolean;
    sticky?: boolean;
    offsetTop?: number;
    swipeable?: boolean;
    animated?: boolean;
    duration?: number;
    lineTheme?: import("../Tabs.jsx").TabsLineTheme;
    lineWidth?: number | string;
    lineHeight?: number | string;
    color?: string;
    inactiveColor?: string;
    className?: string;
    style?: import("@lynx-js/types").CSSProperties;
    ref?: Ref<TabsRef>;
} & {
    render: (state: TabsRootState) => ReactNode;
} & import("react").RefAttributes<TabsRef>) => React.ReactElement | null;
export declare const TabsStandard: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const TabsStandardHeader: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const TabsNavScroll: ((props: Omit<import("@lynx-js/types").ScrollViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const TabsNavTrack: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const TabsNavItem: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const TabsNavLabel: ((props: Omit<import("@lynx-js/types").TextProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const TabsLine: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const TabsMapToggle: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const TabsMapTitle: ((props: Omit<import("@lynx-js/types").TextProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const TabsMapItems: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const TabsMapItem: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const TabsContent: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const TabsPanels: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const TabsPane: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export declare const TabsMapMask: ((props: Omit<import("@lynx-js/types").ViewProps, "style" | "children"> & {
    children?: ReactNode;
    style?: import("./parts.jsx").PartStyle;
    state?: import("./state.jsx").PartState;
} & import("react").RefAttributes<NodesRef>) => React.ReactElement | null) & {
    displayName: string;
};
export {};
